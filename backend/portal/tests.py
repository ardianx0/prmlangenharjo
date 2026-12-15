from io import BytesIO

from django.contrib.auth.models import User
from django.core.files.storage import default_storage
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework.test import APIClient, APITestCase

from .models import Document, News


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.InMemoryStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class PortalTests(APITestCase):
    def setUp(self):
        self.guest = APIClient()
        User.objects.create_user('staff', password='test-only', is_staff=True)
        login = self.client.post('/api/login/', {'username': 'staff', 'password': 'test-only'})
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + login.data['token'])

    def test_message_privacy(self):
        path = '/api/pesan/'
        message = self.guest.post(path, {
            'name': 'Tester', 'email': 'tester@example.org', 'subject': 'Test',
            'body': 'Sample message', 'read': True,
        })
        self.assertEqual(message.status_code, 201)
        self.assertFalse(message.data['read'])
        self.assertEqual(self.guest.get(path).status_code, 401)
        self.assertEqual(self.client.get(path).data[0]['id'], message.data['id'])
        self.assertTrue(self.client.patch(path + message.data['id'] + '/').data['read'])
        self.client.post('/api/logout/')
        self.assertEqual(self.client.get(path).status_code, 401)

    def test_draft_and_image(self):
        path = '/api/berita/'
        data = BytesIO()
        Image.new('RGB', (2, 2)).save(data, format='PNG')
        response = self.client.post(path, {
            'title': 'Test', 'slug': 'test', 'body': 'Content', 'status': 'draft',
            'date': timezone.localdate(), 'image': SimpleUploadedFile('test.png', data.getvalue(), 'image/png'),
        })
        self.assertEqual(response.status_code, 201, response.data)
        key = News.objects.get().image.name
        self.assertTrue(default_storage.exists(key))
        self.assertEqual(self.guest.get(path).data, [])
        with self.captureOnCommitCallbacks(execute=True):
            result = self.client.patch(path + response.data['id'] + '/', {'status': 'published', 'image': ''})
            self.assertEqual(result.status_code, 200, result.data)
        self.assertFalse(default_storage.exists(key))
        self.assertEqual(len(self.guest.get(path).data), 1)

    def test_document(self):
        path = '/api/dokumen/'
        self.assertEqual(self.guest.post(path, {}).status_code, 401)
        bad = self.client.post(path, {'title': 'Test', 'file': SimpleUploadedFile('bad.pdf', b'bad')})
        self.assertEqual(bad.status_code, 400)
        response = self.client.post(path, {'title': 'Test', 'file': SimpleUploadedFile('test.txt', b'test')})
        self.assertEqual(response.status_code, 201)
        document = Document.objects.get()
        self.assertEqual(document.file.read(), b'test')
        self.assertEqual(self.guest.get(path).data[0]['filename'], 'test.txt')
        with self.captureOnCommitCallbacks(execute=True):
            self.client.delete(path + response.data['id'] + '/')
        self.assertFalse(default_storage.exists(document.file.name))

    def test_event(self):
        path = '/api/agenda/'
        response = self.client.post(path, {'title': 'Event', 'date': timezone.localdate()})
        self.assertEqual(response.status_code, 201)
        self.assertEqual(self.guest.get(path).data[0]['title'], 'Event')


class ProfileTests(APITestCase):
    def test_seed_and_relationships(self):
        profile = self.client.get('/api/profil/').json()
        self.assertEqual(len(profile['leadership']), 9)
        self.assertEqual(len(profile['priorities']), 3)
        self.assertEqual(len(profile['recurring']), 4)
        slugs = {program['slug'] for program in profile['services']}
        self.assertEqual(len(slugs), 8)
        for entry in profile['recurring'] + profile['focus']:
            self.assertIn(entry['slug'], slugs)
        events = self.client.get('/api/agenda/').json()
        self.assertEqual(len(events), 1)
        self.assertEqual(events[0]['date'], profile['organization']['founded'])

    def test_database_changes_are_visible(self):
        from .models import Enterprise, Leader, Profile, Program

        Profile.objects.update(mission='Misi baru\nMisi kedua', hours='Senin')
        Enterprise.objects.create(name='Unit uji')
        Leader.objects.all().delete()
        Program.objects.filter(slug='tabligh').update(slug='tabligh-baru')
        profile = self.client.get('/api/profil/').json()
        self.assertEqual(profile['organization']['mission'], ['Misi baru', 'Misi kedua'])
        self.assertEqual(profile['organization']['hours'], 'Senin')
        self.assertEqual(profile['leadership'], [])
        self.assertEqual(profile['enterprises'][0]['name'], 'Unit uji')
        self.assertIn('tabligh-baru', [item['slug'] for item in profile['recurring']])
        summary = self.client.get(profile['download']['url'])
        self.assertContains(summary, '1. Misi baru\n2. Misi kedua')
        self.assertIn('attachment', summary['Content-Disposition'])
