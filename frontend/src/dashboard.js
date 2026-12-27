export const profileSections = {
  profil: {
    title: 'Profil PRM', icon: 'building', page: '/profil',
    description: 'Identitas organisasi, perkenalan di beranda dan tiga angka penting.',
  },
  sejarah: {
    title: 'Sejarah, visi & misi', icon: 'book', page: '/profil',
    description: 'Tentang organisasi, sejarah dan arah gerak PRM.',
  },
  galeri: {
    title: 'Galeri beranda', icon: 'image', page: '/',
    description: 'Logo dan dua foto yang bergantian tampil di beranda.',
  },
  kontak: {
    title: 'Kontak & alamat', icon: 'location', page: '/kontak',
    description: 'Lokasi sekretariat, jam layanan dan kontak resmi.',
  },
}

export const modules = {
  struktur: {
    title: 'Struktur pengurus', singular: 'pengurus', icon: 'branches', column: 'Jabatan',
    create: 'Tambah pengurus', page: '/pimpinan',
  },
  'majelis-lembaga': {
    title: 'Majelis & lembaga', singular: 'majelis atau lembaga', icon: 'building', column: 'Jenis',
    create: 'Tambah majelis atau lembaga', page: '/layanan',
  },
  'amal-usaha': {
    title: 'Amal usaha', singular: 'amal usaha', icon: 'building', column: 'Alamat',
    create: 'Tambah amal usaha', page: '/amal-usaha',
  },
  prioritas: {
    title: 'Prioritas program', singular: 'prioritas', icon: 'clipboard', column: 'Fokus AUM',
    create: 'Tambah prioritas', page: '/layanan',
  },
  'jadwal-rutin': {
    title: 'Jadwal rutin', singular: 'jadwal rutin', icon: 'calendar', column: 'Waktu',
    create: 'Tambah jadwal rutin', page: '/agenda#rutin',
  },
  berita: {
    title: 'Berita & warta', singular: 'berita', icon: 'news', column: 'Status',
    create: 'Tulis berita baru', page: '/berita',
  },
  agenda: {
    title: 'Agenda kegiatan', singular: 'agenda', icon: 'calendar', column: 'Tanggal',
    create: 'Tambah agenda', page: '/agenda',
  },
  dokumen: {
    title: 'Dokumen publik', singular: 'dokumen', icon: 'download', column: 'Berkas',
    create: 'Unggah dokumen', page: '/unduhan',
  },
  tautan: {
    title: 'Tautan terkait', singular: 'tautan', icon: 'external', column: 'Alamat situs',
    create: 'Tambah tautan', page: '/',
  },
  pesan: { title: 'Pesan masuk', icon: 'mail' },
}

export const editable = Object.keys(modules).filter((key) => modules[key].create)
export const menuGroups = [
  ['Identitas organisasi', Object.keys(profileSections)],
  ['Organisasi', ['struktur', 'majelis-lembaga', 'amal-usaha', 'prioritas', 'jadwal-rutin']],
  ['Publikasi', ['berita', 'agenda', 'dokumen', 'tautan']],
]
