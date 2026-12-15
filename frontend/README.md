# Portal PRM Langenharjo

Frontend React, React Router, dan Tailwind CSS untuk proyek kuliah PRM Langenharjo.

```sh
npm ci
npm run dev
```

Buka `http://localhost:5173` untuk portal atau `/kelola` untuk dashboard. Gunakan tombol **Gunakan akun demo** atau masuk dengan pengguna `demo` dan kata sandi `prm-demo`.

Pada tahap UI, peramban menyimpan berita, agenda bertanggal, dokumen tambahan, dan pesan demo di `localStorage`. `sessionStorage` menyimpan penanda sesi demo untuk tab tersebut. Data demo tersedia pada origin peramban yang sama. Formulir kontak dapat dicoba dengan data contoh dan pesan dapat dibaca melalui panel di peramban yang sama. Autentikasi pengurus dan API dijadwalkan untuk tahap backend.

Gunakan `npm run lint` dan `npm run build` untuk memeriksa frontend. Untuk hosting statis, arahkan URL aplikasi seperti `/profil` dan `/kelola` ke `index.html` agar tautan langsung dan penyegaran halaman berfungsi.

## Sumber

| Data atau aset | Sumber |
| --- | --- |
| Profil, peresmian, alamat sekretariat, visi dan misi | `PROFIL PRM LANGENHARJO.pdf`, hlm. 1 |
| Pimpinan, majelis, dan lembaga | `PROFIL PRM LANGENHARJO.pdf`, hlm. 1–3 |
| Program kerja dan jadwal kajian rutin | `PROFIL PRM LANGENHARJO.pdf`, hlm. 3–4 |
| Tata letak portal dan panel pengurus | Folder referensi `Django-Project-PCM-Laweyan-Group-H-main`, khususnya `templates/` dan tema di `static/website/`. Implementasi UI ditulis ulang dengan React dan Tailwind. |
| Logo Muhammadiyah | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg) melalui aset referensi, CC BY-SA 4.0 |
