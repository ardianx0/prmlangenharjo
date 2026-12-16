"""Source snapshot for seed data and migration 0005."""

from datetime import date

PKL_SOURCE = 'https://id.scribd.com/document/879182975/Laporan-Kemuh-Minggu-Ke-5-Dan-6'
PKL_CREDIT = 'Dokumentasi mahasiswa PKL Kemuhammadiyahan UMS, kegiatan minggu ke-7'
PKL_ARCHIVE_YEAR = 2024
PKL_ARCHIVE_DATES = {
    'donor-darah-masjid-maimunah': date(PKL_ARCHIVE_YEAR, 7, 1),
    'pengajaran-tpa-masjid-maimunah-dan-al-huda': date(PKL_ARCHIVE_YEAR, 7, 6),
    'edukasi-pencegahan-kdrt-langenharjo': date(PKL_ARCHIVE_YEAR, 7, 14),
}
MEDIA_PREFIX = 'portal/dokumentasi-langenharjo'

ARTICLES = (
    {
        'slug': 'upgrading-prm-pra-langenharjo',
        'title': 'PRM dan PRA Langenharjo Gelar Upgrading Kader',
        'date': date(2025, 7, 20),
        'summary': 'PRM dan PRA Langenharjo mengikuti penguatan kapasitas dan ideologi selama dua hari di lingkungan PCM Grogol.',
        'body': (
            'PRM Langenharjo bersama PRA Langenharjo mengadakan upgrading pada 17–18 Juli 2025 '
            'di lingkungan PCM Grogol, Kabupaten Sukoharjo. Ketua PCM Grogol membuka kegiatan tersebut.\n\n'
            'Materi hari pertama membahas Kemuhammadiyahan dan Keaisyiyahan. Pada hari kedua, peserta '
            'mendalami Perkaderan Hidup Islami Muhammadiyah (PHIM) dan Manhaj Tarjih. '
            'Kegiatan ini diikuti kader lintas generasi.'
        ),
        'source_url': 'https://kabarmuh.id/prm-langenharjo-gelar-upgrading-bangkitkan-semangat-kader-lewat-penguatan-ideologis/',
    },
    {
        'slug': 'pengajaran-tpa-masjid-maimunah-dan-al-huda',
        'title': 'Mahasiswa PKL Mendampingi Pengajaran TPA di Masjid Maimunah dan Al-Huda',
        'summary': 'Mahasiswa UMS mendampingi anak-anak membaca Iqra dan Al-Qur’an serta membiasakan mereka berdoa sebelum belajar.',
        'body': (
            'Laporan PKL Kemuhammadiyahan UMS mencatat kegiatan mengajar TPA di Masjid Maimunah dan '
            'Masjid Al-Huda. Mahasiswa mendampingi anak-anak membaca Iqra dan Al-Qur’an melalui '
            'kegiatan belajar bersama.\n\n'
            'Pendampingan juga mencakup pembiasaan berdoa dan disiplin. '
            'Laporan tidak mencantumkan tanggal pelaksanaan kegiatan ini.'
        ),
        'source_url': PKL_SOURCE,
        'image_alt': 'Buku bacaan Iqra dan pendamping dalam sesi belajar TPA',
        'image_credit': PKL_CREDIT,
        'filename': 'pengajaran-tpa.jpg',
    },
    {
        'slug': 'donor-darah-masjid-maimunah',
        'title': 'Mahasiswa PKL Berpartisipasi dalam Donor Darah di Masjid Maimunah',
        'summary': 'Mahasiswa PKL menjadi pendonor dan membantu membagikan konsumsi dalam kegiatan donor darah pada 1 Juni 2025.',
        'body': (
            'Laporan PKL Kemuhammadiyahan UMS mencatat kegiatan donor darah pada 1 Juni 2025 di '
            'Masjid Maimunah, Langenharjo. Mahasiswa berpartisipasi sebagai pendonor dan membantu '
            'membagikan konsumsi kepada peserta.\n\n'
            'Laporan menyoroti kepedulian dan gotong royong warga dalam kegiatan tersebut. '
            'Nama penyelenggara tidak disebut dalam laporan.'
        ),
        'source_url': PKL_SOURCE,
        'image_alt': 'Mahasiswa membagikan konsumsi di Masjid Maimunah',
        'image_credit': PKL_CREDIT,
        'filename': 'donor-darah.jpg',
    },
    {
        'slug': 'edukasi-pencegahan-kdrt-langenharjo',
        'title': 'Mahasiswa PKL Membagikan Pamflet Pencegahan KDRT',
        'summary': 'Mahasiswa UMS membagikan materi edukasi tentang bentuk kekerasan dan langkah pencegahannya kepada warga.',
        'body': (
            'Laporan PKL Kemuhammadiyahan UMS mencatat edukasi pencegahan kekerasan dalam rumah '
            'tangga (KDRT) melalui pamflet dan dialog dengan warga. Pamflet memuat informasi tentang '
            'bentuk kekerasan serta langkah pencegahan.\n\n'
            'Laporan mencatat keterlibatan tokoh masyarakat, kader Aisyiyah, dan pemuda setempat '
            'dalam kegiatan edukasi. Tanggal pelaksanaannya tidak dicantumkan.'
        ),
        'source_url': PKL_SOURCE,
        'image_alt': 'Pamflet edukasi pencegahan kekerasan dalam rumah tangga',
        'image_credit': PKL_CREDIT,
        'filename': 'edukasi-kdrt.jpg',
    },
)
