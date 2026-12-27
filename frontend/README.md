# Portal PRM Langenharjo

Frontend React, React Router, dan Tailwind CSS untuk proyek kuliah PRM Langenharjo.

Jalankan [backend Django](../backend/README.md) di port 8000. Di terminal kedua,
jalankan perintah berikut dari direktori `frontend`.

```sh
npm ci
npm run dev
```

Buka [portal lokal](http://localhost:5173). Masuk lewat `/masuk` dengan akun
staf Django untuk mengelola berita, agenda, dokumen, dan pesan di `/kelola`.
Data organisasi dikelola lewat Django Admin di `http://127.0.0.1:8000/admin/`.

Vite meneruskan permintaan `/api` dan `/media` ke Django. Konten berasal dari
API dan token login disimpan di `sessionStorage` selama sesi tab. Jika backend
terhubung ke Neon production, perubahan dari portal lokal juga masuk ke production.

Gunakan `npm run lint` dan `npm run build` untuk memeriksa frontend. Untuk hosting statis, arahkan URL aplikasi seperti `/profil` dan `/kelola` ke `index.html` agar tautan langsung dan penyegaran halaman berfungsi.

## Sumber

| Data atau aset | Sumber |
| --- | --- |
| Profil, peresmian, alamat sekretariat, visi dan misi | `PROFIL PRM LANGENHARJO.pdf`, hlm. 1 |
| Pimpinan, majelis, dan lembaga | `PROFIL PRM LANGENHARJO.pdf`, hlm. 1–3 |
| Program kerja dan jadwal kajian rutin | `PROFIL PRM LANGENHARJO.pdf`, hlm. 3–4 |
| Tata letak portal dan panel pengurus | Folder referensi `Django-Project-PCM-Laweyan-Group-H-main`, khususnya `templates/` dan tema di `static/website/`. Implementasi UI ditulis ulang dengan React dan Tailwind. |
| Logo Muhammadiyah | K. H. Siradj Dahlan, vektor oleh Hibensis, melalui [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Logo dan foto galeri beranda | API profil, dengan salinan lokal dari Neon Object Storage `uploads` |
| Nama, alamat, dan foto unit amal usaha | Keterangan PRM Langenharjo dan foto TK/BA AISYIYAH GROGOL 9 serta MASJID MAIMUNAH, 27 Desember 2026 |
