from io import BytesIO

from django.contrib.auth.models import User
from django.core.files.storage import default_storage
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import transaction
from django.test import TestCase, override_settings
from PIL import Image
from rest_framework.test import APIClient

from .models import Document, Enterprise, Profile


def picture(name='foto.png', image_format='PNG', size=0):
    data = BytesIO()
    Image.new('RGB', (4, 4)).save(data, image_format)
    return SimpleUploadedFile(name, data.getvalue().ljust(size, b'\0'), Image.MIME[image_format])


@override_settings(STORAGES={
    'default': {'BACKEND': 'django.core.files.storage.InMemoryStorage'},
    'staticfiles': {'BACKEND': 'django.contrib.staticfiles.storage.StaticFilesStorage'},
})
class UploadTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.admin = User.objects.create_superuser('penguji')

    def setUp(self):
        self.client.force_login(self.admin)
        self.api = APIClient()
        self.api.force_authenticate(self.admin)
        self.unit = Enterprise.objects.create(name='AUM uji', image=picture())
        self.change_url = f'/admin/portal/enterprise/{self.unit.pk}/change/'

    def edit_unit(self, **fields):
        return self.client.post(self.change_url, {'name': 'Unit', 'position': 1, **fields})

    def test_replace_and_clear_after_commit(self):
        old = self.unit.image.name
        with self.captureOnCommitCallbacks(execute=True):
            self.assertRedirects(self.edit_unit(), '/admin/portal/enterprise/', fetch_redirect_response=False)
        self.assertTrue(default_storage.exists(old))
        with self.captureOnCommitCallbacks(execute=True):
            response = self.edit_unit(image=picture('foto.JPG', 'JPEG', 1_000_000))
            self.assertEqual(response.status_code, 302)
            self.assertTrue(default_storage.exists(old))
        self.unit.refresh_from_db()
        new = self.unit.image.name
        self.assertFalse(default_storage.exists(old))
        self.assertEqual(default_storage.size(new), 1_000_000)
        with self.captureOnCommitCallbacks(execute=True):
            self.assertEqual(self.edit_unit(**{'image-clear': 'on'}).status_code, 302)
        self.unit.refresh_from_db()
        self.assertFalse(self.unit.image)
        self.assertFalse(default_storage.exists(new))

    def test_rollback_keeps_file(self):
        old = self.unit.image.name
        with self.captureOnCommitCallbacks(execute=True):
            with transaction.atomic():
                self.unit.image = ''
                self.unit.save(update_fields=['image'])
                transaction.set_rollback(True)
        self.unit.refresh_from_db()
        self.assertEqual(self.unit.image.name, old)
        self.assertTrue(default_storage.exists(old))

    def test_bulk_delete_keeps_shared_file_until_last_reference_is_removed(self):
        shared = self.unit.image.name
        second = Enterprise.objects.create(name='Unit kedua', image=picture())
        profile = Profile.objects.get(pk=1)
        profile.hero_secondary = shared
        profile.save(update_fields=['hero_secondary'])
        with self.captureOnCommitCallbacks(execute=True):
            response = self.client.post('/admin/portal/enterprise/', {
                'action': 'delete_selected', 'post': 'yes', '_selected_action': [self.unit.pk, second.pk],
            })
            self.assertEqual(response.status_code, 302)
        self.assertFalse(default_storage.exists(second.image.name))
        self.assertTrue(default_storage.exists(shared))
        with self.captureOnCommitCallbacks(execute=True):
            profile.hero_secondary = ''
            profile.save(update_fields=['hero_secondary'])
        self.assertFalse(default_storage.exists(shared))

    def test_both_panels_reject_unsupported_mislabeled_and_oversize_images(self):
        old = self.unit.image.name
        for args in [('foto.gif', 'GIF'), ('foto.jpg', 'PNG'), ('foto.png', 'PNG', 1_000_001)]:
            with self.subTest(args=args), self.captureOnCommitCallbacks(execute=True):
                response = self.edit_unit(image=picture(*args))
                self.assertEqual(response.status_code, 200)
                self.assertIn('image', response.context['adminform'].form.errors)
                for path, field in [('berita', 'image'), ('struktur', 'photo'), ('majelis-lembaga', 'image')]:
                    result = self.api.post(f'/api/kelola/{path}/', {field: picture(*args)})
                    self.assertEqual(result.status_code, 400)
                    self.assertIn(field, result.data)
        self.unit.refresh_from_db()
        self.assertEqual(self.unit.image.name, old)
        self.assertTrue(default_storage.exists(old))

    def test_both_panels_reject_invalid_documents(self):
        for name, content in [('data.csv', b'1,2'), ('palsu.pdf', b'abc'), ('data.txt', b'\xff'),
                              ('besar.txt', b'a' * 1_000_001)]:
            with self.subTest(name=name):
                response = self.client.post('/admin/portal/document/add/', {
                    'title': 'Uji', 'file': SimpleUploadedFile(name, content),
                })
                self.assertEqual(response.status_code, 200)
                self.assertIn('file', response.context['adminform'].form.errors)
                result = self.api.post('/api/dokumen/', {'title': 'Uji', 'file': SimpleUploadedFile(name, content)})
                self.assertEqual(result.status_code, 400)
                self.assertIn('file', result.data)
        self.assertFalse(Document.objects.filter(title='Uji').exists())

    def test_document_name_content_and_replacement(self):
        content = b'%PDF-1.4\n%%EOF'
        response = self.client.post('/admin/portal/document/add/', {
            'title': 'Uji', 'file': SimpleUploadedFile('surat.pdf', content),
        })
        self.assertEqual(response.status_code, 302)
        doc = Document.objects.get(title='Uji')
        self.assertEqual(doc.filename, 'surat.pdf')
        self.assertEqual(doc.file.read(), content)
        old = doc.file.name
        with self.captureOnCommitCallbacks(execute=True):
            result = self.api.patch(f'/api/dokumen/{doc.pk}/', {'file': SimpleUploadedFile('baru.txt', b'a' * 1_000_000)})
            self.assertEqual(result.status_code, 200)
        self.assertFalse(default_storage.exists(old))
        doc.refresh_from_db()
        self.assertEqual(doc.filename, 'baru.txt')
        self.assertEqual(doc.file.size, 1_000_000)
