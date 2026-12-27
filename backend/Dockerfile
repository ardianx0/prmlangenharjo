# Menggunakan image resmi Python
FROM python:3.14-slim

# Mengambil uv dari image resmi Astral
COPY --from=ghcr.io/astral-sh/uv:0.13.5 /uv /usr/local/bin/uv

# Konfigurasi environment
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_PYTHON_DOWNLOADS=never \
    UV_NO_CACHE=1 \
    PATH="/app/.venv/bin:$PATH" \
    PORT=8000

# Menentukan direktori kerja
WORKDIR /app

# Membuat user non-root dan direktori media
RUN useradd --create-home --user-group --uid 10001 app \
    && mkdir -p /app/media \
    && chown -R app:app /app

# Menggunakan user non-root
USER app

# Menyalin konfigurasi dependensi
COPY --chown=app:app pyproject.toml uv.lock .python-version README.md ./

# Menginstal dependensi
RUN uv sync --locked --no-install-project

# Menyalin seluruh kode backend
COPY --chown=app:app . .

# Django berjalan langsung dari /app. Gunakan dependensi yang sudah terpasang.
ENV UV_NO_SYNC=1
RUN DJANGO_DEBUG=1 DJANGO_LOCAL_SQLITE=1 python manage.py collectstatic --noinput

# Mendokumentasikan port aplikasi
EXPOSE 8000

# Menjalankan migrasi dan Gunicorn
CMD ["sh", "-c", "python manage.py migrate --noinput && exec gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000}"]
