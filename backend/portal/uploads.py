from pathlib import Path

from django.core.exceptions import ValidationError


MAX_UPLOAD_BYTES = 1_000_000
IMAGE_TYPES = {'.jpg': 'JPEG', '.jpeg': 'JPEG', '.png': 'PNG', '.webp': 'WEBP'}


def check_size(file):
    if file.size > MAX_UPLOAD_BYTES:
        raise ValidationError('Ukuran berkas maksimal 1 MB.')


def validate_image_upload(file):
    check_size(file)
    # ImageField Django dan DRF sudah memeriksa isi file dengan Pillow.
    suffix = Path(file.name).suffix.lower()
    if suffix not in IMAGE_TYPES or file.image.format != IMAGE_TYPES[suffix]:
        raise ValidationError('Gunakan JPG, PNG, atau WebP dengan ekstensi yang sesuai.')


def validate_document_upload(file):
    check_size(file)
    suffix = Path(file.name).suffix.lower()
    try:
        if suffix == '.txt':
            try:
                file.read().decode('utf-8')
            except UnicodeDecodeError as error:
                raise ValidationError('Gunakan TXT UTF-8.') from error
            file.content_type = 'text/plain'
        elif suffix == '.pdf' and file.read(5) == b'%PDF-':
            file.content_type = 'application/pdf'
        else:
            raise ValidationError('Gunakan berkas PDF atau TXT.')
    finally:
        file.seek(0)
