from datetime import timedelta
from io import BytesIO, StringIO
from tempfile import TemporaryDirectory
from urllib.parse import urljoin

from django.conf import settings
from django.contrib.auth.models import User
from django.core.cache import cache
from django.core.management import call_command
from django.core.files.storage import default_storage
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone
from PIL import Image
from rest_framework.authtoken.models import Token
from rest_framework.test import APIClient, APITestCase

from .data.hero_media import UPGRADING_AKHWAT_FILENAME, UPGRADING_IKHWAN_FILENAME, UPGRADING_SLUG
from .models import Document, Enterprise, Leader, News, Profile, Program


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.InMemoryStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class PortalTests(APITestCase):
    def setUp(self):
        cache.clear()
        News.objects.all().delete()
        self.guest = APIClient()
        User.objects.create_user('staff', password='test-only', is_staff=True)
        login = self.client.post('/api/auth/token/', {'username': 'staff', 'password': 'test-only'})
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + login.data['token'])

    def test_message_privacy(self):
        path = '/api/pesan/'
        message = self.guest.post(path, {
            'name': 'Tester', 'email': 'tester@example.org', 'subject': 'Test',
            'body': 'Sample message', 'read': True,
        })
        self.assertEqual(message.status_code, 201)
        self.assertFalse(message.data['read'])
        path = '/api/kelola/pesan/'
        self.assertEqual(self.guest.get(path).status_code, 401)
        self.assertEqual(self.client.post(path, {}).status_code, 405)
        self.assertEqual(self.client.get(path).data[0]['id'], message.data['id'])
        self.assertTrue(self.client.patch(path + message.data['id'] + '/').data['read'])
        self.client.post('/api/auth/logout/')
        self.assertEqual(self.client.get(path).status_code, 401)

    def test_draft_and_image(self):
        path = '/api/kelola/berita/'
        data = BytesIO()
        Image.new('RGB', (2, 2)).save(data, format='PNG')
        response = self.client.post(path, {
            'title': 'Test', 'slug': 'test', 'body': 'Content', 'status': 'draft',
            'byline': 'Nama yang dikirim klien',
            'date': timezone.localdate(), 'image': SimpleUploadedFile('test.png', data.getvalue(), 'image/png'),
        })
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data['byline'], 'Admin PRM Langenharjo')
        key = News.objects.get().image.name
        self.assertTrue(default_storage.exists(key))
        expected_url = urljoin('http://testserver/', default_storage.url(key))
        self.assertEqual(response.data['image'], expected_url)
        self.assertEqual(self.guest.get('/api/berita/').data['results'], [])
        self.assertEqual(self.client.get('/api/berita/test/').status_code, 404)
        with self.captureOnCommitCallbacks(execute=True):
            result = self.client.patch(path + response.data['id'] + '/', {'status': 'published', 'image': ''})
            self.assertEqual(result.status_code, 200, result.data)
        self.assertFalse(default_storage.exists(key))
        self.assertEqual(len(self.guest.get('/api/berita/').data['results']), 1)
        published = self.guest.get('/api/berita/test/')
        self.assertEqual(published.status_code, 200)
        self.assertEqual(published.data['byline'], 'Admin PRM Langenharjo')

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
        path = '/api/kelola/agenda/'
        response = self.client.post(path, {'title': 'Event', 'date': timezone.localdate()})
        self.assertEqual(response.status_code, 201)
        self.assertEqual(self.guest.get('/api/agenda/?waktu=akan-datang').data[0]['title'], 'Event')
        self.assertEqual(len(self.guest.get('/api/agenda/?waktu=selesai').data), 1)

    def test_event_list_reflects_staff_changes_between_requests(self):
        def titles():
            return [event['title'] for event in self.guest.get('/api/agenda/').json()]

        initial = titles()
        path = '/api/kelola/agenda/'
        event = self.client.post(path, {'title': 'Kajian baru', 'date': timezone.localdate()})
        self.assertEqual(event.status_code, 201)
        self.assertIn('Kajian baru', titles())
        detail = f"{path}{event.data['id']}/"
        self.assertEqual(self.client.patch(detail, {'title': 'Kajian revisi'}).status_code, 200)
        self.assertIn('Kajian revisi', titles())
        self.assertEqual(self.client.delete(detail).status_code, 204)
        self.assertEqual(titles(), initial)

    def test_public_news_search_pagination_and_future_detail(self):
        today = timezone.localdate()
        for number in range(7):
            News.objects.create(title=f'Kajian {number}', body='Materi bersama', date=today, status='published')
        future = News.objects.create(title='Kajian berikutnya', body='Materi bersama',
                                     date=today + timedelta(days=1), status='published')
        first = self.guest.get('/api/berita/?search=bersama').data
        self.assertEqual(first['count'], 7)
        self.assertEqual(len(first['results']), 6)
        self.assertEqual(len(self.guest.get('/api/berita/?page=2').data['results']), 1)
        self.assertEqual(self.guest.get(f'/api/berita/{future.slug}/').status_code, 404)

    def test_news_permissions_and_duplicate_title(self):
        path = '/api/kelola/berita/'
        self.assertEqual(self.guest.get(path).status_code, 401)
        member = User.objects.create_user('member')
        token = Token.objects.create(user=member)
        self.assertEqual(self.guest.get(path, HTTP_AUTHORIZATION=f'Token {token.key}').status_code, 403)
        payload = {'title': 'Judul sama', 'body': 'Isi berita', 'date': timezone.localdate(), 'status': 'published'}
        first = self.client.post(path, payload)
        second = self.client.post(path, payload)
        self.assertEqual(first.status_code, 201, first.data)
        self.assertEqual(second.status_code, 201, second.data)
        self.assertNotEqual(first.data['slug'], second.data['slug'])

    def test_contact_validation(self):
        response = self.guest.post('/api/pesan/', {'name': 'X', 'email': 'invalid', 'subject': 'Y', 'body': 'Z'})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(set(response.data), {'name', 'email', 'subject', 'body'})

    def test_manage_leader_and_photo(self):
        path = '/api/kelola/struktur/'
        self.assertEqual(self.guest.get(path).status_code, 401)
        member = User.objects.create_user('member')
        token = Token.objects.create(user=member)
        self.assertEqual(self.guest.post(path, {}, HTTP_AUTHORIZATION=f'Token {token.key}').status_code, 403)
        data = BytesIO()
        Image.new('RGB', (2, 2)).save(data, format='PNG')
        result = self.client.post(path, {
            'name': 'Pengurus uji', 'role': 'Ketua', 'section': 'chair', 'featured': True, 'position': 0,
            'photo': SimpleUploadedFile('pengurus.png', data.getvalue(), 'image/png'),
        })
        self.assertEqual(result.status_code, 201, result.data)
        leader_id = result.data['id']
        self.assertEqual(self.guest.get('/api/profil/').data['leadership'][0]['id'], leader_id)
        photo = Leader.objects.get(pk=leader_id).photo.name
        with self.captureOnCommitCallbacks(execute=True):
            result = self.client.patch(f'{path}{leader_id}/', {'role': 'Koordinator', 'photo': ''})
        self.assertEqual(result.status_code, 200, result.data)
        self.assertFalse(default_storage.exists(photo))
        self.assertEqual(self.guest.get(f'/api/pengurus/{leader_id}/').data['role'], 'Koordinator')
        self.assertEqual(self.client.delete(f'{path}{leader_id}/').status_code, 204)
        self.assertEqual(self.guest.get(f'/api/pengurus/{leader_id}/').status_code, 404)

    def test_manage_program_and_preserve_linked_schedule(self):
        path = '/api/kelola/majelis-lembaga/'
        self.assertEqual(self.guest.get(path).status_code, 401)
        result = self.client.post(path, {'name': 'Majelis uji', 'group': 'Majelis', 'summary': 'Ringkasan uji'})
        self.assertEqual(result.status_code, 201, result.data)
        slug = result.data['slug']
        detail = f"{path}{result.data['id']}/"
        result = self.client.patch(detail, {'group': 'Lembaga', 'members': 'Anggota A\nAnggota B'})
        self.assertEqual(result.status_code, 200, result.data)
        program = next(item for item in self.guest.get('/api/profil/').data['services'] if item['slug'] == slug)
        self.assertEqual(program['group'], 'Lembaga')
        self.assertEqual(program['members'], ['Anggota A', 'Anggota B'])
        self.assertEqual(self.client.delete(detail).status_code, 204)
        self.assertEqual(self.guest.get(f'/api/layanan/{slug}/').status_code, 404)
        linked = Program.objects.get(slug='tabligh')
        self.assertEqual(self.client.delete(f'{path}{linked.pk}/').status_code, 409)


class ProfileTests(APITestCase):
    def test_news_and_gallery_after_migrate(self):
        profile = self.client.get('/api/profil/').json()
        if not settings.SEED_NEWS_AND_MEDIA_ON_MIGRATE:
            self.assertFalse(News.objects.exists())
            self.assertIsNone(profile['heroNews'])
            for field in ('hero', 'heroPrimary', 'heroSecondary'):
                self.assertIsNone(profile['organization'][field])
        else:
            self.assertEqual(News.objects.count(), 4)

    def test_enterprises_share_an_address_and_start_without_photos(self):
        units = self.client.get('/api/profil/').json()['enterprises']
        self.assertEqual([unit['name'] for unit in units], ['TK/BA AISYIYAH GROGOL 9', 'MASJID MAIMUNAH'])
        self.assertEqual(units[0]['address'], units[1]['address'])
        self.assertIn('Tegalsari RT 04/RW 05', units[0]['address'])
        self.assertEqual([unit['image'] for unit in units], [None, None])

    def test_admin_enterprise_photo_survives_seed_and_can_be_cleared(self):
        unit = Enterprise.objects.first()
        path = reverse('admin:portal_enterprise_change', args=[unit.pk])
        fields = {'name': unit.name, 'position': unit.position, 'address': 'Alamat baru', 'description': ''}
        self.assertEqual(self.client.get(path).status_code, 302)
        self.client.force_login(User.objects.create_superuser('pengurus', password='test-only'))
        data = BytesIO()
        Image.new('RGB', (4, 3)).save(data, format='PNG')
        with TemporaryDirectory() as folder, self.settings(MEDIA_ROOT=folder):
            upload = SimpleUploadedFile('gedung.png', data.getvalue(), 'image/png')
            response = self.client.post(path, {**fields, 'image': upload})
            self.assertEqual(response.status_code, 302)
            unit.refresh_from_db()
            with unit.image.open('rb') as photo:
                self.assertEqual(photo.read(), data.getvalue())
            call_command('seed_data', stdout=StringIO())
            units = self.client.get('/api/profil/').json()['enterprises']
            self.assertEqual(units[0]['address'], 'Alamat baru')
            self.assertEqual(units[0]['image'], urljoin('http://testserver/', unit.image.url))
            self.assertIsNone(units[1]['image'])
            response = self.client.post(path, {**fields, 'image-clear': 'on'})
            self.assertEqual(response.status_code, 302)
            call_command('seed_data', stdout=StringIO())
            self.assertFalse(Enterprise.objects.exclude(image='').exists())

    def test_seed_restores_only_the_six_local_gallery_and_news_images(self):
        with TemporaryDirectory() as folder, self.settings(MEDIA_ROOT=folder):
            call_command('seed_pcm', stdout=StringIO())
            self.assertEqual(News.objects.count(), 4)
            call_command('seed_data', stdout=StringIO())
            profile = Profile.objects.get(pk=1)
            images = [profile.hero, profile.hero_secondary]
            images.extend(item.image for item in News.objects.all())
            self.assertEqual(len({image.name for image in images}), 6)
            self.assertFalse(Enterprise.objects.exclude(image='').exists())
            for image in images:
                with image.open('rb') as file:
                    Image.open(file).verify()

    def test_hero_uses_published_upgrading_cover(self):
        article, _ = News.objects.update_or_create(slug=UPGRADING_SLUG, defaults={
            'title': 'Upgrading', 'status': 'published', 'date': timezone.localdate(),
            'image': f'portal/dokumentasi-langenharjo/{UPGRADING_IKHWAN_FILENAME}',
        })
        Profile.objects.update(hero_secondary=f'portal/dokumentasi-langenharjo/{UPGRADING_AKHWAT_FILENAME}')
        profile = self.client.get('/api/profil/').data
        detail = self.client.get(f'/api/berita/{UPGRADING_SLUG}/').data
        self.assertEqual(profile['heroNews']['image'], detail['image'])
        self.assertTrue(profile['heroNews']['secondaryImage'].endswith(UPGRADING_AKHWAT_FILENAME))
        self.assertTrue(detail['image'].endswith(UPGRADING_IKHWAN_FILENAME))
        self.assertEqual(profile['heroNews']['slug'], UPGRADING_SLUG)
        article.status = 'draft'
        article.save(update_fields=['status'])
        self.assertIsNone(self.client.get('/api/profil/').data['heroNews'])

    def test_public_endpoints_and_seed_command(self):
        index = self.client.get('/api/')
        self.assertEqual(index.status_code, 200)
        self.assertEqual(index.json()['docs'], 'http://testserver/api/docs/')
        for path in ('profil', 'pengurus', 'layanan', 'layanan/tabligh', 'tautan', 'berita', 'agenda', 'docs', 'schema'):
            self.assertEqual(self.client.get(f'/api/{path}/').status_code, 200, path)
        self.assertEqual(self.client.get('/api/layanan/tidak-ada/').status_code, 404)
        News.objects.all().delete()
        with TemporaryDirectory() as folder, self.settings(MEDIA_ROOT=folder):
            call_command('seed_data', stdout=StringIO())
            call_command('seed_data', stdout=StringIO())
        self.assertEqual(News.objects.count(), 4)
        articles = self.client.get('/api/berita/').data['results']
        self.assertTrue(all(item['image'] for item in articles))
        self.assertTrue(all(not item['byline'] for item in articles))
        self.assertEqual(sum(item['archiveYear'] == 2024 for item in articles), 3)
        self.assertEqual({item['slug']: item['date'] for item in articles if item['archiveYear']}, {
            'donor-darah-masjid-maimunah': '2024-07-01',
            'pengajaran-tpa-masjid-maimunah-dan-al-huda': '2024-07-06',
            'edukasi-pencegahan-kdrt-langenharjo': '2024-07-14',
        })
        self.assertIsNone(next(item for item in articles if item['slug'] == UPGRADING_SLUG)['archiveYear'])
        self.assertEqual(self.client.get('/api/profil/').data['organization']['parentOrganization'], 'PCM Grogol')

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
