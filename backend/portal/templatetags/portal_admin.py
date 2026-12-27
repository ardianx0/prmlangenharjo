from django import template

register = template.Library()

LABELS = {
    'portal': 'Konten website',
    'auth': 'Akun dan izin',
    'authtoken': 'Akses API',
    'Profile': 'Profil PRM',
    'Leader': 'Struktur pengurus',
    'Enterprise': 'Amal usaha',
    'Program': 'Majelis dan lembaga',
    'Priority': 'Prioritas program',
    'Schedule': 'Jadwal rutin',
    'RelatedLink': 'Tautan terkait',
    'Event': 'Agenda kegiatan',
    'News': 'Berita dan warta',
    'Document': 'Dokumen publik',
    'Message': 'Pesan masuk',
    'Group': 'Grup pengguna',
    'User': 'Pengguna',
    'TokenProxy': 'Token API',
}


@register.filter
def admin_label(item):
    return LABELS.get(item.get('object_name') or item.get('app_label'), item['name'])


@register.filter
def admin_icon(model):
    paths = {
        'Enterprise': 'M3 9l9-6 9 6H3zm3 3v7m6-7v7m6-7v7M3 21h18',
        'Event': 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15h4',
        'Schedule': 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
        'Priority': 'M4 5l2 2 3-4m3 3h8M4 12l2 2 3-4m3 3h8M4 19l2 2 3-4m3 3h8',
        'Message': 'M3 5h18v14H3zM3 6l9 7 9-7',
        'RelatedLink': 'M14 4h6v6m0-6L10 14M9 5H4v15h15v-5',
        'Profile': 'M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h4',
        'News': 'M3 4h14v16H5a2 2 0 0 1-2-2zM17 20h2a2 2 0 0 0 2-2V8h-4M7 9h6m-6 5h6',
        'Document': 'M5 3h10l4 4v14H5zM14 3v5h5M9 13h6m-6 4h4',
        'Program': 'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 0-4-2-9 0zM12 6v14',
        'TokenProxy': 'M14 11a6 6 0 1 0-3-3L3 16v5h5v-4h3v-3z',
    }
    return paths.get(model['object_name'], 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 6 0 0 1 16 0')
