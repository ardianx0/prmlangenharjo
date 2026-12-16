from hashlib import sha256
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from portal.data.hero_media import (
    HERO_LOGO_FILENAME, UPGRADING_AKHWAT_FILENAME, UPGRADING_CREDIT,
    UPGRADING_IKHWAN_ALT, UPGRADING_IKHWAN_FILENAME, UPGRADING_SLUG,
)
from portal.data.initial_news import ARTICLES, MEDIA_PREFIX, PKL_ARCHIVE_DATES
from portal.models import Leader, News, Profile, Program, RelatedLink
from portal.data.organization import complete_profile


class Command(BaseCommand):
    help = 'Tambahkan data PRM Langenharjo dan berita dokumentasi yang belum tersedia.'

    def add_arguments(self, parser):
        media = parser.add_mutually_exclusive_group()
        media.add_argument('--bucket-media', action='store_true', help='Referensikan foto yang sudah ada di storage.')
        media.add_argument('--media-dir', type=Path, help='Direktori aset awal yang disalin ke penyimpanan lokal.')
        parser.add_argument('--replace-media', action='store_true', help='Perbarui tautan gambar data awal dari sumber yang dipilih.')

    def handle(self, *args, bucket_media, media_dir, replace_media, **options):
        if not Profile.objects.exists():
            raise CommandError('Jalankan migrate untuk memasang profil awal sebelum seed_data.')
        if replace_media and not (bucket_media or media_dir):
            raise CommandError('--replace-media membutuhkan --bucket-media atau --media-dir.')

        storage = News._meta.get_field('image').storage
        original_names = [article['filename'] for article in ARTICLES if 'filename' in article]
        media_names = [*original_names, HERO_LOGO_FILENAME, UPGRADING_IKHWAN_FILENAME, UPGRADING_AKHWAT_FILENAME]
        if bucket_media:
            for filename in media_names:
                if not storage.exists(f'{MEDIA_PREFIX}/{filename}'):
                    raise CommandError(f'Foto tidak ditemukan di storage: {filename}')
        if media_dir:
            for filename in original_names:
                if not (media_dir / filename).is_file():
                    raise CommandError(f'Foto tidak ditemukan di direktori: {filename}')

        def media_key(filename):
            if bucket_media:
                return f'{MEDIA_PREFIX}/{filename}'
            if media_dir and (path := media_dir / filename).is_file():
                data = path.read_bytes()
                key = f'portal/seed/{sha256(data).hexdigest()[:12]}-{filename}'
                return key if storage.exists(key) else storage.save(key, ContentFile(data))
            return None

        created = 0
        attached = 0
        with transaction.atomic():
            organization = Profile.objects.select_for_update().get(pk=1)
            complete_profile(
                organization, Leader.objects, Program.objects, RelatedLink.objects,
            )
            if (replace_media or not organization.hero) and (hero := media_key(HERO_LOGO_FILENAME)):
                organization.hero = hero
                organization.save(update_fields=['hero'])
            if (replace_media or not organization.hero_secondary) and (secondary := media_key(UPGRADING_AKHWAT_FILENAME)):
                organization.hero_secondary = secondary
                organization.save(update_fields=['hero_secondary'])
            for article in ARTICLES:
                values = article.copy()
                slug = values.pop('slug')
                filename = values.pop('filename', None)
                if slug == UPGRADING_SLUG:
                    filename = UPGRADING_IKHWAN_FILENAME
                    values.update(image_alt=UPGRADING_IKHWAN_ALT, image_credit=UPGRADING_CREDIT)
                values.setdefault('date', timezone.localdate())
                values['byline'] = ''
                if archive_date := PKL_ARCHIVE_DATES.get(slug):
                    values.update(date=archive_date, archive_year=archive_date.year)
                values['status'] = 'published'
                news, is_new = News.objects.get_or_create(slug=slug, defaults=values)
                created += is_new
                if not filename or (news.image and not replace_media):
                    continue
                key = media_key(filename)
                if not key or news.image.name == key:
                    continue
                news.image = key
                if slug == UPGRADING_SLUG or not news.image_alt:
                    news.image_alt = values['image_alt']
                news.image_credit = news.image_credit or values['image_credit']
                news.save(update_fields=['image', 'image_alt', 'image_credit'])
                attached += 1

        self.stdout.write(self.style.SUCCESS(f'{created} berita ditambahkan, {attached} foto ditautkan.'))
