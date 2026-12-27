import json
from urllib.parse import urljoin

from django.contrib.auth.models import User
from django.core.files.storage import default_storage
from django.test import Client, override_settings
from rest_framework.test import APIClient, APITestCase

from .models import Enterprise, Profile, Program
from .test_uploads import picture


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.InMemoryStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class DashboardTests(APITestCase):
    profile = '/api/kelola/profil/'

    def setUp(self):
        self.client.force_authenticate(User.objects.create_user('editor', is_staff=True))

    def public(self):
        return APIClient().get('/api/profil/').json()

    def test_django_admin_branding_and_permissions(self):
        browser = Client()
        login = browser.get('/admin/login/')
        self.assertContains(login, 'Masuk ke administrasi')
        self.assertContains(login, 'portal/admin.css')
        self.assertContains(login, 'portal/login.js')
        self.assertContains(login, 'csrfmiddlewaretoken')
        browser.force_login(User.objects.get(username='editor'))
        limited = browser.get('/admin/')
        self.assertContains(limited, 'Pusat administrasi')
        self.assertNotContains(limited, '/admin/auth/user/')
        self.assertNotContains(limited, '/admin/portal/enterprise/')
        self.assertEqual(browser.get('/admin/auth/user/').status_code, 403)
        browser.force_login(User.objects.create_superuser('administrator'))
        home = browser.get('/admin/')
        self.assertContains(home, '/admin/auth/user/')
        self.assertContains(home, '/admin/portal/enterprise/')
        self.assertNotContains(home, '/admin/portal/profile/add/')
        self.assertNotContains(home, '/admin/portal/message/add/')

    def test_staff_only(self):
        guest, member = APIClient(), APIClient()
        member.force_authenticate(User.objects.create_user('member'))
        for path in ('profil', 'amal-usaha', 'prioritas', 'jadwal-rutin', 'tautan'):
            url = f'/api/kelola/{path}/'
            for client, status in [(guest, 401), (member, 403)]:
                self.assertEqual(client.get(url).status_code, status)
                write = client.patch if path == 'profil' else client.post
                self.assertEqual(write(url, {}).status_code, status)
            self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(self.client.post(self.profile, {}).status_code, 405)
        self.assertEqual(self.client.delete(self.profile).status_code, 405)
        self.assertEqual(self.client.patch('/api/profil/', {}).status_code, 405)

    def test_profile_partial_updates_and_validation(self):
        original = self.client.get(self.profile).data
        metrics = [{'label': f'Angka {i}', 'value': i} for i in range(3)]
        for invalid in [[], metrics[:2], [1, 2, 3], [{**item, 'value': -1} for item in metrics]]:
            result = self.client.patch(self.profile, {'metrics': invalid}, format='json')
            self.assertEqual(result.status_code, 400)
        for field, invalid in [('mission', '  '), ('email', 'salah'), ('downloadName', '../file.txt')]:
            self.assertIn(field, self.client.patch(self.profile, {field: invalid}).data)
        response = self.client.patch(self.profile, {
            'metrics': json.dumps(metrics), 'mission': 'Satu\n\n Dua', 'shortName': 'PRM Uji',
            'address': 'Alamat sekretariat', 'phone': '123', 'email': 'prm@example.org',
        })
        self.assertEqual(response.status_code, 200, response.data)
        self.assertEqual(response.data['mission'], 'Satu\nDua')
        org = self.public()['organization']
        self.assertEqual(org['mission'], ['Satu', 'Dua'])
        self.assertEqual(org['metrics'], metrics)
        self.assertEqual(org['name'], original['name'])
        self.assertEqual(org['shortName'], 'PRM Uji')
        self.assertEqual(org['address'], 'Alamat sekretariat')
        self.assertEqual(org['email'], 'prm@example.org')
        self.assertEqual(Profile.objects.count(), 1)

    def test_gallery_independent_of_news(self):
        cover = self.public()['heroNews']
        result = self.client.patch(self.profile, {
            'hero': picture(), 'heroPrimary': picture(), 'heroSecondary': picture(), 'useNewsCover': 'false',
        })
        self.assertEqual(result.status_code, 200, result.data)
        org = self.public()['organization']
        profile = Profile.objects.get()
        for field, image in [('hero', profile.hero), ('heroPrimary', profile.hero_primary),
                             ('heroSecondary', profile.hero_secondary)]:
            self.assertEqual(org[field], urljoin('http://testserver/', image.url))
        self.assertFalse(org['useNewsCover'])
        key = profile.hero_primary.name
        invalid = self.client.patch(self.profile, {'heroPrimary': picture(size=1_000_001)})
        self.assertEqual(invalid.status_code, 400)
        self.assertTrue(default_storage.exists(key))
        with self.captureOnCommitCallbacks(execute=True):
            self.assertEqual(self.client.patch(self.profile, {'heroPrimary': ''}).status_code, 200)
        self.assertFalse(default_storage.exists(key))
        self.assertIsNone(self.public()['organization']['heroPrimary'])
        if cover:
            self.assertEqual(self.public()['heroNews']['image'], cover['image'])

    def test_enterprise_and_map(self):
        path = '/api/kelola/amal-usaha/'
        originals = self.public()['enterprises']
        self.assertEqual(originals[0]['mapUrl'], originals[1]['mapUrl'])
        self.assertIn('query_place_id=', originals[0]['mapUrl'])
        result = self.client.post(path, {'name': 'Unit baru', 'address': 'A', 'image': picture(), 'position': 0})
        self.assertEqual(result.status_code, 201, result.data)
        item = self.public()['enterprises'][0]
        url = f"{path}{item['id']}/"
        key = Enterprise.objects.get(pk=item['id']).image.name
        self.assertEqual(self.client.patch(url, {'mapUrl': 'ftp://example.org'}).status_code, 400)
        self.assertEqual(self.client.patch(url, {'address': 'B', 'mapUrl': 'https://example.org/'}).status_code, 200)
        self.assertEqual(self.public()['enterprises'][0]['address'], 'B')
        with self.captureOnCommitCallbacks(execute=True):
            self.assertEqual(self.client.patch(url, {'image': ''}).status_code, 200)
        self.assertFalse(default_storage.exists(key))
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertEqual(self.public()['enterprises'], originals)

    def test_lists_and_relationships(self):
        program = Program.objects.first()
        for path, key, fields in [
            ('prioritas', 'focus', {'enterpriseFocus': 'Fokus', 'program': program.pk}),
            ('jadwal-rutin', 'recurring', {'schedule': 'Jumat pagi', 'program': program.pk}),
            ('tautan', 'links', {'url': 'https://example.org/'}),
        ]:
            with self.subTest(path=path):
                url = f'/api/kelola/{path}/'
                original = self.public()[key]
                response = self.client.post(url, {'name': 'Uji baru', 'position': 0, **fields})
                self.assertEqual(response.status_code, 201, response.data)
                detail = f"{url}{response.data['id']}/"
                self.assertEqual(self.client.get(detail).status_code, 200)
                self.assertEqual(self.client.patch(detail, {'name': 'Uji revisi'}).status_code, 200)
                row = self.public()[key][0]
                self.assertIn('Uji revisi', row.values())
                if key != 'links':
                    self.assertEqual(row['slug'], program.slug)
                    response = self.client.patch(detail, {'program': ''})
                    self.assertEqual(response.status_code, 200 if key == 'focus' else 400)
                self.assertEqual(self.client.delete(detail).status_code, 204)
                self.assertEqual(self.public()[key], original)
