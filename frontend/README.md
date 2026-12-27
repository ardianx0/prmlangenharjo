# Portal PRM Langenharjo

Frontend React, React Router, dan Tailwind CSS untuk proyek kuliah PRM Langenharjo.

Jalankan [backend Django](../backend/README.md) di port 8000. Di terminal kedua,
jalankan perintah berikut dari direktori `frontend`.

```sh
npm ci
npm run dev
```

Buka [portal lokal](http://localhost:5173). Masuk lewat `/masuk` dengan akun
staf Django untuk membuka dashboard `/kelola`.

Vite meneruskan permintaan `/api` dan `/media` ke Django. Konten berasal dari
API dan token login disimpan di `sessionStorage` selama sesi tab. Jika backend
terhubung ke Neon production, perubahan dari portal lokal juga masuk ke production.

Gunakan `npm run lint` dan `npm run build` untuk memeriksa frontend. Untuk hosting statis, arahkan URL aplikasi seperti `/profil` dan `/kelola` ke `index.html` agar tautan langsung dan penyegaran halaman berfungsi.

## Panduan pengurus

Masuk melalui `/masuk`. Di HP, ketuk **Menu pengurus** untuk berpindah bagian. Pilih nama bagian untuk melihat isinya atau tombol **+** untuk menambah entri.

| Menu | Yang bisa diubah |
|---|---|
| Profil PRM | Identitas, periode, pengantar dan tiga angka penting di beranda |
| Sejarah, visi & misi | Tentang, sejarah, visi, satu misi per baris dan keterangan unduhan profil |
| Galeri beranda | Logo dan dua foto. Foto pertama dapat mengikuti sampul berita Upgrading yang terbit jika tidak ada foto khusus |
| Kontak & alamat | Alamat untuk peta sekretariat, jam layanan, telepon dan email resmi |
| Struktur pengurus, Majelis & lembaga | Jabatan, foto, program, susunan anggota dan pilihan tampil di beranda |
| Amal usaha | Nama, foto, alamat, tautan peta, deskripsi dan urutan |
| Prioritas program | Daftar prioritas layanan serta fokus yang ditampilkan di halaman Amal Usaha |
| Jadwal rutin | Kegiatan berkala beserta waktu dan program penyelenggara |
| Publikasi | Berita, agenda, dokumen dan tautan di bagian bawah situs |
| Pesan masuk | Membaca dan menandai pesan sudah dibaca |

Setelah memilih **Ubah**, tekan **Simpan** untuk menerbitkan perubahan. Berita bisa disimpan sebagai draf. Pastikan foto mendapatkan izin publikasi dan ukurannya maksimal 1 MB per gambar. Saat mengganti atau menghapus gambar, berkas lama yang tidak dipakai lagi ikut dihapus.

Pembuatan akun dan pengaturan izin dilakukan oleh administrator di Django Admin. Berikan status staf aktif hanya kepada pengurus yang berwenang mengelola semua konten dan membaca pesan warga.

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
