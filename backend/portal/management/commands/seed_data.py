from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from portal.data.hero_media import (
    HERO_LOGO_FILENAME, UPGRADING_AKHWAT_FILENAME, UPGRADING_CREDIT,
    UPGRADING_IKHWAN_ALT, UPGRADING_IKHWAN_FILENAME, UPGRADING_SLUG,
)
from portal.data.initial_news import ARTICLES, MEDIA_PREFIX, PKL_ARCHIVE_DATES
from portal.data.organization import complete_profile
from portal.data.seed_media import link_public_media, seed_enterprises
from portal.models import Enterprise, Leader, News, Profile, Program, RelatedLink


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

        created = 0
        with transaction.atomic():
            organization = Profile.objects.select_for_update().get(pk=1)
            complete_profile(
                organization, Leader.objects, Program.objects, RelatedLink.objects,
            )
            seed_enterprises(Enterprise.objects)
            for article in ARTICLES:
                values = article.copy()
                slug = values.pop('slug')
                values.pop('filename', None)
                if slug == UPGRADING_SLUG:
                    values.update(image_alt=UPGRADING_IKHWAN_ALT, image_credit=UPGRADING_CREDIT)
                values.setdefault('date', timezone.localdate())
                values['byline'] = ''
                if archive_date := PKL_ARCHIVE_DATES.get(slug):
                    values.update(date=archive_date, archive_year=archive_date.year)
                values['status'] = 'published'
                _, is_new = News.objects.get_or_create(slug=slug, defaults=values)
                created += is_new
            attached = link_public_media(
                organization, News.objects, media_dir=media_dir, bucket_media=bucket_media, replace=replace_media,
            )

        self.stdout.write(self.style.SUCCESS(f'{created} berita ditambahkan, {attached} foto ditautkan.'))
