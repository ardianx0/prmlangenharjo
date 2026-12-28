# Portal Django dan Neon

Dari root proyek jalankan `npm ci`, `npm --prefix frontend ci`, dan
`uv sync --project backend --locked`. Saat `DJANGO_DEBUG=1` dan kunci belum diisi,
Django membuat kunci sementara. Sesi admin bisa berakhir saat server dimulai ulang.
Untuk mempertahankan sesi saat mengembangkan tanpa Docker, buat kunci sekali.
Mode `x` menjaga agar berkas yang sudah ada tidak tertimpa.

```sh
(umask 077 && backend/.venv/bin/python -c "import secrets; open('backend/.env','x').write('DJANGO_SECRET_KEY='+secrets.token_urlsafe(48)+'\\n')")
```

Di PowerShell, gunakan perintah berikut dari root proyek untuk instalasi baru.

```powershell
uv run --project backend --locked python -c "import secrets; open('backend/.env','x').write('DJANGO_SECRET_KEY='+secrets.token_urlsafe(48)+'\n')"
```

Compose mengambil kunci dari volume `local_secrets`. Untuk deployment di Render,
atur `DJANGO_SECRET_KEY` di environment platform. Simpan nilainya di luar Git.

## Konfigurasi Neon

Jalankan dari root. Deployment ini menyiapkan layanan data. Django dan
frontend memerlukan proses hosting sendiri.

```sh
neon login
neon init -y --org-id org-broad-hall-08294392 --project-id delicate-sun-80744577 --branch production --services postgres,object-storage
neon config plan
neon deploy
```

Periksa rencana untuk branch production dan bucket privat `uploads` di
`neon.ts`. Django membaca environment proses, lalu `.env.local`, `.env`
di root dan terakhir `backend/.env`. Pastikan hanya satu berkas di root berisi
konfigurasi Neon. Jangan memasukkan rahasia ke variabel Vite.

- Django memakai psycopg 3 dengan `DATABASE_URL`. Perintah `migrate` memakai
  `DATABASE_URL_UNPOOLED` jika tersedia. Gunakan URL langsung untuk migrasi.
- django-storages memakai `AWS_ENDPOINT_URL_S3`, `AWS_REGION`,
  `AWS_ACCESS_KEY_ID`, dan `AWS_SECRET_ACCESS_KEY`. Database menyimpan nama
  objek. API membuat URL unduhan bertanda tangan yang berlaku sementara.
- Tanpa konfigurasi Neon, pengembangan lokal memakai SQLite dan `backend/media`.
  Dengan `DATABASE_URL`, debug mati secara default. Atur `DJANGO_ALLOWED_HOSTS`
  untuk domain API dan `DJANGO_CORS_ORIGINS` untuk origin frontend bila berbeda.
  Atur `VITE_API_URL` ke URL lengkap berakhiran `/api` sebelum build jika berbeda origin.

## Menjalankan aplikasi

Untuk pengembangan lokal, tambahkan `DJANGO_LOCAL_SQLITE=1` dan `DJANGO_DEBUG=1`
ke `backend/.env`. Django akan memakai `backend/db.sqlite3` dan `backend/media`
meskipun `.env.local` di root memuat koneksi Neon. Atur `VITE_API_URL=/api` di
`frontend/.env` atau biarkan kosong agar Vite memakai proxy lokal.

```sh
cd backend
uv sync --locked
uv run --locked python manage.py migrate
uv run --locked python manage.py createsuperuser
uv run --locked python manage.py runserver 127.0.0.1:8000
```

Di terminal lain dari root jalankan `npm run dev` atau
`npm --prefix frontend run preview` setelah build. Vite meneruskan permintaan
`/api` dan `/media` ke Django. Masuk lewat `/masuk` menggunakan akun staf.
Konten demo lama dari localStorage tidak diimpor.

## Verifikasi

Jalankan `uv run python manage.py test portal` dari backend dengan database
pengembangan. Tes memakai database uji dan penyimpanan dalam memori.

Untuk memeriksa layanan sebenarnya, gunakan dua sesi browser. Kirim pesan
uji tanpa data pribadi lewat `/kontak`. Buka `/kelola/pesan` sebagai staf,
muat ulang dan tandai pesan sudah dibaca. Pastikan `GET /api/kelola/pesan/`
tanpa token menghasilkan HTTP 401. Formulir publik memakai `POST /api/pesan/`.
Permintaan `GET /api/pesan/` menghasilkan HTTP 405 karena endpoint tersebut
tidak menyediakan daftar pesan. Unggah TXT uji melalui `/kelola/dokumen/baru`, lalu
unduh di `/unduhan` dari sesi lain dan bandingkan isinya. Hapus dokumen
melalui panel dan periksa URL lama sudah tidak dapat diakses.

## Konten organisasi

Migrasi `0003_initial_content` menyalin konten awal sekali, termasuk agenda
peresmian. Setelah migrasi, kelola profil, pengurus, program, prioritas,
jadwal rutin, unit amal usaha dan tautan terkait di dashboard `/kelola`.
API pengelolaan menggunakan token staf aktif. Django Admin (`/admin/`) tetap
tersedia dengan izin model masing-masing atau akun superuser.
Kolom `position` mengatur urutan. Tandai `featured` untuk menampilkan
pengurus atau program di beranda. Pada prioritas, isi `enterprise_focus`
untuk menampilkannya di halaman amal usaha dan pilih program terkait.

Migrasi `0011_enterprise_and_initial_media` menambahkan TK/BA AISYIYAH GROGOL 9
dan MASJID MAIMUNAH beserta alamat di Tegalsari RT 04/RW 05.
Foto unit dikosongkan pada instalasi baru. Migrasi dan `seed_data` tidak
mengunggah, mengganti, atau memulihkan foto AUM.

Jalankan migrasi `0012_dashboard_gallery_and_maps` sebelum memakai frontend baru.
Migrasi mempertahankan tujuan peta kedua unit bawaan dan menyediakan foto galeri
tersendiri. Sampul berita Upgrading tetap menjadi pilihan awal bila foto pertama kosong.

- `GET` dan `PATCH /api/kelola/profil/` untuk mengubah profil tunggal, termasuk galeri dan kontak.
- `/api/kelola/amal-usaha/`, `/api/kelola/prioritas/`, `/api/kelola/jadwal-rutin/`
  dan `/api/kelola/tautan/` untuk daftar dan tambah. Gunakan akhiran `<id>/` untuk detail, ubah atau hapus.
- `GET /api/profil/` tetap menyediakan data publik. Alamat AUM membuka `mapUrl`
  bila tersedia, atau dicari di Google Maps bila tautan dikosongkan.

Foto sumber dapat disimpan di `foto-aum-lokal/` pada direktori utama proyek.
Git mengabaikan folder tersebut.

Di Django Admin dan `/kelola`, batas setiap unggahan baru adalah 1 MB
(1.000.000 byte). Gunakan JPG/JPEG, PNG, atau WebP untuk gambar dan PDF atau
TXT UTF-8 untuk dokumen. Nama unduhan mengikuti nama berkas yang diunggah.
Jika berkas diganti, dilepas, atau datanya dihapus, sistem menghapus berkas
lama setelah transaksi berhasil dan tidak ada data lain yang memakainya.
Mengedit teks saja tetap mempertahankan berkas lama.

React membaca `GET /api/profil/` ketika halaman dimuat. Unduhan
`/api/profil/unduh/` menghasilkan TXT dari profil dan prioritas terkini.
Agenda peresmian merupakan arsip terpisah yang bisa diedit di panel pengurus.

Di Docker lokal, jalankan `seed_data` (alias `seed_pcm`) setelah migrasi untuk
memasukkan empat artikel dan enam gambar. Di luar Docker lokal, migrasi
`0005_seed_public_content` memasukkan empat artikel dari liputan Kabar
Muhammadiyah dan laporan PKL Kemuhammadiyahan UMS. Tiga artikel PKL memakai
tanggal arsip di Juli 2024. Tanggal kegiatan yang terkonfirmasi dicatat di
isi artikel. Judul dan artikel yang telah diedit pengurus tetap dipertahankan
saat `seed_data` dijalankan kembali.

```sh
uv run python manage.py seed_data
uv run python manage.py seed_data --bucket-media
```

Di SQLite, migrasi menyalin enam gambar dari `portal/seed_media/` ke
`media/portal/seed/`. Di Docker lokal, penyalinan dilakukan saat menjalankan
`seed_data`. Di kedua lingkungan, jalankan kembali `seed_data` untuk
memulihkan salinan lokal yang hilang. Enam berkas ini disalin dari Neon
melalui API publik proyek pada 27 Desember 2026.

Saat memakai Neon, migrasi `0011` tidak mengakses bucket. Enam gambar lama di
bucket `uploads` memakai awalan `portal/dokumentasi-langenharjo/`.
Foto PKL memakai nama `pengajaran-tpa.jpg`, `donor-darah.jpg`, dan
`edukasi-kdrt.jpg`. Galeri beranda memakai `logoprm.jpeg`,
`prm-upgading-Ikhwan.jpeg`, dan `prm-upgading-Akhwat.jpeg`. Sampul berita
Upgrading memakai foto ikhwan.
Untuk menyalin versi terbaru ke SQLite dan penyimpanan lokal, jalankan
`uv run python manage.py seed_data --media-dir /path/ke/foto --replace-media`
dengan direktori yang memuat keenam berkas dari bucket.

## Deployment backend di Render

Setelah `render.yaml` tersedia di branch `main`, pilih **New → Blueprint**
di Render dan hubungkan repository ini. Periksa bahwa hanya satu Web Service
Python di Singapore yang akan dibuat. Blueprint menggunakan direktori
`backend`, menjalankan `collectstatic` saat build dan migrasi sebelum Gunicorn
dimulai. Periksa migrasi baru sebelum deployment ke production.

Masukkan enam nilai dari `.env.local` melalui formulir rahasia Render.
Gunakan `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AWS_REGION`,
`AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, dan `AWS_SECRET_ACCESS_KEY`.
Render membuat `DJANGO_SECRET_KEY` dan menyediakan `RENDER_EXTERNAL_HOSTNAME`.
Tambahkan domain API kustom ke `DJANGO_ALLOWED_HOSTS` jika digunakan.

`DJANGO_LINK_SEED_MEDIA=1` pada Blueprint membuat migrasi konten awal
merujuk ke objek foto dan logo yang sudah diunggah. Jika migrasi sudah dijalankan
sebelum variabel itu aktif, gunakan `uv run python manage.py seed_data --bucket-media`
sekali dari lingkungan yang terhubung ke database dan bucket produksi.

Cek `/healthz/` untuk proses web, `/api/profil/` untuk koneksi database
serta `/admin/login/` dan `/api/docs/` untuk admin dan Swagger UI. Origin frontend yang diizinkan
adalah `https://prmlangenharjo.fyd.web.id`. Jika frontend tidak memiliki
proxy untuk `/api`, atur `VITE_API_URL` ke URL HTTPS aktual backend dengan
akhiran `/api` di hosting frontend, lalu build ulang frontend.
