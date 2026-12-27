from hashlib import sha256
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.files.storage import FileSystemStorage

from .hero_media import (
    HERO_LOGO_FILENAME, UPGRADING_AKHWAT_FILENAME, UPGRADING_CREDIT,
    UPGRADING_IKHWAN_ALT, UPGRADING_IKHWAN_FILENAME, UPGRADING_SLUG,
)
from .initial_news import ARTICLES, MEDIA_PREFIX


MEDIA_DIR = Path(__file__).resolve().parents[1] / 'seed_media'
AUM_ADDRESS = 'Tegalsari RT 04/RW 05, Desa Langenharjo, Kecamatan Grogol, Kabupaten Sukoharjo 57552'
ENTERPRISES = ('TK/BA AISYIYAH GROGOL 9', 'MASJID MAIMUNAH')


def copy_image(storage, path):
    data = path.read_bytes()
    # Berkas edukasi-kdrt.jpg di bucket berisi PNG. Sajikan dengan tipe yang sesuai.
    filename = path.with_suffix('.png').name if data.startswith(b'\x89PNG\r\n\x1a\n') else path.name
    key = f'portal/seed/{sha256(data).hexdigest()[:12]}-{filename}'
    return key if storage.exists(key) else storage.save(key, ContentFile(data))


def needs_image(image):
    if not image:
        return True
    # Pulihkan berkas bawaan jika hanya database lokal yang masih tersimpan.
    return (isinstance(image.storage, FileSystemStorage)
            and image.name.startswith('portal/seed/') and not image.storage.exists(image.name))


def seed_enterprises(enterprises):
    # Foto AUM diunggah pengurus melalui Django Admin setelah migrasi.
    for position, name in enumerate(ENTERPRISES, start=1):
        unit = enterprises.filter(name__iexact=name).first()
        if unit is None:
            enterprises.create(name=name, position=position, address=AUM_ADDRESS)
        elif not unit.address:
            unit.address = AUM_ADDRESS
            unit.save(update_fields=['address'])


def link_public_media(profile, news, *, media_dir=None, bucket_media=False, replace=False):
    storage = profile.hero.storage
    if not bucket_media and media_dir is None:
        if not isinstance(storage, FileSystemStorage):
            return 0
        media_dir = MEDIA_DIR

    def media_key(filename):
        if bucket_media:
            return f'{MEDIA_PREFIX}/{filename}'
        path = media_dir / filename
        return copy_image(storage, path) if path.is_file() else None

    for field, filename in [('hero', HERO_LOGO_FILENAME), ('hero_secondary', UPGRADING_AKHWAT_FILENAME)]:
        if (replace or needs_image(getattr(profile, field))) and (key := media_key(filename)):
            setattr(profile, field, key)
            profile.save(update_fields=[field])

    attached = 0
    items = {item.slug: item for item in news.filter(slug__in=[a['slug'] for a in ARTICLES])}
    for article in ARTICLES:
        slug = article['slug']
        upgrading = slug == UPGRADING_SLUG
        filename = UPGRADING_IKHWAN_FILENAME if upgrading else article.get('filename')
        item = items.get(slug)
        if not item or not filename or not (replace or needs_image(item.image)):
            continue
        key = media_key(filename)
        if not key or item.image.name == key:
            continue
        item.image = key
        if upgrading or not item.image_alt:
            item.image_alt = UPGRADING_IKHWAN_ALT if upgrading else article['image_alt']
        item.image_credit = item.image_credit or (UPGRADING_CREDIT if upgrading else article['image_credit'])
        item.save(update_fields=['image', 'image_alt', 'image_credit'])
        attached += 1
    return attached
