from django.db import migrations


ORGANIZATION = {'name': 'Pimpinan Ranting Muhammadiyah Desa Langenharjo',
 'address': 'Masjid Maimunah, Tegalsari RT 04/RW 05, Desa Langenharjo, Kecamatan Grogol, Kabupaten '
            'Sukoharjo 57552',
 'period': 'Muktamar ke-48',
 'founded': '2024-11-20',
 'decree': '04/V.0/B/2024',
 'about': 'Pimpinan Ranting Muhammadiyah Desa Langenharjo merupakan bagian dari Persyarikatan '
          'Muhammadiyah yang berfokus pada pengembangan dakwah Islam di tingkat desa dan berkomitmen '
          'membangun masyarakat Islami yang berkemajuan.',
 'history': 'PRM Langenharjo diresmikan pada 20 November 2024 melalui Surat Keputusan Nomor '
            '04/V.0/B/2024. Ranting ini dibentuk untuk menyebarkan ajaran Islam yang murni dan '
            'mengembangkan kegiatan sosial keagamaan di Desa Langenharjo.',
 'vision': 'Terwujudnya masyarakat Islam yang sebenar-benarnya, mandiri, maju dan sejahtera.',
 'mission': 'Menegakkan tauhid yang murni berdasarkan Al-Qur’an dan As-Sunah.\n'
            'Menyebarluaskan dan memajukan ajaran Islam yang bersumber pada Al-Qur’an dan As-Sunah yang '
            'sahih dan dapat diterima.\n'
            'Mewujudkan kehidupan Islami dalam kehidupan pribadi, keluarga, masyarakat, berbangsa dan '
            'bernegara.\n'
            'Memajukan dan menyejahterakan warga dan umat dengan menerapkan nilai-nilai Islam dalam '
            'berbagai bidang menuju kemandirian gerakan.',
 'short_name': 'PRM Langenharjo',
 'village': 'Langenharjo',
 'tagline': 'Bergerak Menuju Masyarakat Berkemajuan',
 'introduction': 'Mengenal lebih dekat Muhammadiyah di Desa Langenharjo. Temukan profil persyarikatan, '
                 'program kerja, dan kegiatan pengabdian untuk masyarakat.',
 'source': 'Profil PRM Langenharjo, hlm. 1 dan 3.',
 'download_name': 'profil-prm-langenharjo.txt',
 'download_description': 'Profil, sejarah, visi dan misi, serta prioritas program. Disarikan dari '
                         'Profil PRM Langenharjo.',
 'district': 'Grogol',
 'regency': 'Sukoharjo'}

LEADERSHIP = [{'role': 'Ketua', 'name': 'Drs. Giyanta, M.Pd.', 'section': 'chair', 'featured': True},
 {'role': 'Wakil Ketua 1',
  'name': 'Firgiawan Arif Fahrudin, S.Pd.',
  'section': 'deputy',
  'featured': True},
 {'role': 'Wakil Ketua 2', 'name': 'Giyanto', 'section': 'deputy', 'featured': False},
 {'role': 'Sekretaris 1', 'name': 'Ari Suhari, A.Md.R.MIK.', 'section': 'secretariat', 'featured': True},
 {'role': 'Sekretaris 2', 'name': 'Sumadi, S.Pd.', 'section': 'secretariat', 'featured': False},
 {'role': 'Bendahara 1', 'name': 'H. Bayu Prasetyawan, S.E.', 'section': 'treasury', 'featured': True},
 {'role': 'Bendahara 2', 'name': 'Tri Wahyono', 'section': 'treasury', 'featured': False},
 {'role': 'Penasihat',
  'name': 'Sunarwan, S.E.',
  'note': 'Kepala Desa Langenharjo',
  'section': 'advisor',
  'featured': False},
 {'role': 'Penasihat', 'name': 'Ustadz Mardi Kanawi', 'section': 'advisor', 'featured': False}]

SERVICES = [{'slug': 'tarjih-dan-tajdid',
  'group': 'Majelis',
  'name': 'Tarjih dan Tajdid',
  'icon': 'book',
  'summary': 'Kajian dan pengamalan Himpunan Putusan Tarjih Muhammadiyah.',
  'chair': 'Harun Satria',
  'secretary': 'Supardi, S.Pd.',
  'members': 'H. Suparno\nAris Andriyanto Utomo',
  'activities': 'Mengadakan kajian rutin Himpunan Putusan Tarjih (HPT) Muhammadiyah sebulan sekali.\n'
                'Memotivasi anggota untuk mengamalkan Putusan Tarjih Muhammadiyah dalam kehidupan '
                'sehari-hari.',
  'featured': False},
 {'slug': 'tabligh',
  'group': 'Majelis',
  'name': 'Tabligh',
  'icon': 'book',
  'summary': 'Dakwah, syiar Islam, dan kajian rutin di lingkungan masjid.',
  'chair': 'Harry Purnomo, S.E.',
  'secretary': 'Dwi Haryadi Isnaini',
  'members': 'H. Purwadi\nImam Nurjaman\nJumadi',
  'activities': 'Mengadakan kegiatan dakwah dan syiar Islam di masjid.\n'
                'Mengadakan kajian rutin sepekan sekali.',
  'featured': True},
 {'slug': 'pendidikan-pengkaderan',
  'group': 'Majelis',
  'name': 'Pendidikan Pengkaderan',
  'icon': 'people',
  'summary': 'Pengajian rutin dan pembelajaran tahsin untuk warga.',
  'chair': 'Harris Wahju Widodo, S.T.',
  'secretary': 'Giyono, S.Pt.',
  'members': 'Drs. Ruslan Sumantri\nRezekiyanto Andi Ratma, S.Pd.',
  'activities': 'Mengadakan pengajian rutin setiap Senin selepas Magrib hingga Isya.\n'
                'Mengadakan pengajian tahsin setiap pekan selepas Magrib hingga Isya.',
  'featured': True},
 {'slug': 'hukum-dan-ham',
  'group': 'Majelis',
  'name': 'Hukum dan Hak Asasi Manusia',
  'icon': 'shield',
  'summary': 'Pelatihan penyelesaian konflik dan kepemimpinan.',
  'chair': 'H. Wasalam, S.H., M.H.',
  'secretary': 'Ari Sigit Sembodo, S.H.',
  'members': 'Sarwanto\nArifin',
  'activities': 'Melatih komunikasi, negosiasi, dan penyelesaian konflik.\n'
                'Melatih kepemimpinan dan manajemen tim.',
  'featured': False},
 {'slug': 'ekonomi-dan-pemberdayaan',
  'group': 'Majelis',
  'name': 'Ekonomi, Kewirausahaan dan Pemberdayaan Masyarakat',
  'icon': 'building',
  'summary': 'Pelatihan, pendampingan usaha, dan pengembangan amal usaha.',
  'chair': 'Ir. H. Dono Sagiwiyono',
  'secretary': 'Subandi',
  'members': 'Tukiran\nSlamet Prayitno\nYayat\nFathoni Arif Suryawan',
  'activities': 'Mengadakan pelatihan dan pendampingan usaha bagi anggota organisasi.\n'
                'Mengembangkan kualitas amal usaha Muhammadiyah untuk kemandirian organisasi dan '
                'anggota, terutama di bidang pendidikan dan dakwah.',
  'featured': False},
 {'slug': 'zakat-infak-dan-sedekah',
  'group': 'Lembaga',
  'name': 'Zakat, Infak dan Sedekah',
  'icon': 'people',
  'summary': 'Pengelolaan dana persyarikatan dan penghimpunan zakat, infak, serta sedekah.',
  'chair': 'Joko Santoso',
  'secretary': 'Hari Santoso',
  'members': 'Ali Sihono\nIr. H. Basuki Haryanto\nJoko Wahyudi\nSupardi\nTriyono\nMarsono',
  'activities': 'Meningkatkan kualitas dan kuantitas pengelolaan keuangan persyarikatan untuk membiayai '
                'kegiatan.\n'
                'Mengembangkan penghimpunan dana melalui iuran anggota, infak, sedekah, zakat, dan dana '
                'abadi.',
  'featured': False},
 {'slug': 'penanganan-bencana',
  'group': 'Lembaga',
  'name': 'Penanganan Bencana',
  'icon': 'shield',
  'summary': 'Kesiapsiagaan masyarakat dan tanggap darurat.',
  'chair': 'Siswanto',
  'secretary': 'Sriyanto',
  'members': 'Muhammad Aminudin\nBaroto\nAris Apriyanto\nAgus Suparno\nAgnanta Derianto',
  'activities': 'Bekerja bersama masyarakat dan pemerintah untuk membangun masyarakat tangguh.\n'
                'Menjalankan tanggap darurat sesuai prinsip kemanusiaan.',
  'featured': False},
 {'slug': 'pelayanan-sosial',
  'group': 'Lembaga',
  'name': 'Pelayanan Sosial',
  'icon': 'people',
  'summary': 'Kerja sama antarmasjid dan pelayanan jenazah untuk warga desa.',
  'chair': 'Danang Prasetyo',
  'secretary': 'Muhammad Irfani',
  'members': 'Sukimin\nDalimin\nWaluyo\nBeman\nTriyanto\nDaryono',
  'activities': 'Memfasilitasi kerja sama antarmasjid dan musala.\n'
                'Menyediakan pelayanan jenazah bagi masyarakat Desa Langenharjo.',
  'featured': True}]

PRIORITIES = ['Memperkuat kualitas ranting dan masjid sebagai basis pemberdayaan dan perluasan gerakan Muhammadiyah.',
 'Mengembangkan kualitas kader dan anggota untuk memperluas peran Muhammadiyah di masyarakat.',
 'Mengembangkan kualitas amal usaha untuk mendukung kemandirian organisasi dan anggota, terutama di '
 'bidang pendidikan dan dakwah.']

RECURRING = [{'title': 'Pengajian rutin Senin',
  'schedule': 'Senin, selepas Magrib hingga Isya',
  'slug': 'pendidikan-pengkaderan'},
 {'title': 'Pengajian tahsin',
  'schedule': 'Setiap pekan, selepas Magrib hingga Isya',
  'slug': 'pendidikan-pengkaderan'},
 {'title': 'Kajian Himpunan Putusan Tarjih', 'schedule': 'Sebulan sekali', 'slug': 'tarjih-dan-tajdid'},
 {'title': 'Kajian rutin Majelis Tabligh', 'schedule': 'Sepekan sekali', 'slug': 'tabligh'}]


def populate(apps, schema_editor):
    def rows(model):
        return apps.get_model('portal', model).objects.using(schema_editor.connection.alias)

    profile = rows('Profile').create(**ORGANIZATION)
    for position, leader in enumerate(LEADERSHIP, 1):
        rows('Leader').create(position=position, **leader)
    programs = {}
    for position, service in enumerate(SERVICES, 1):
        programs[service['slug']] = rows('Program').create(position=position, **service)
    for position, priority in enumerate(PRIORITIES, 1):
        focus = {}
        if position == 3:
            focus = dict(enterprise_focus='Pendidikan dan dakwah', program=programs['ekonomi-dan-pemberdayaan'])
        rows('Priority').create(position=position, name=priority, **focus)
    for position, item in enumerate(RECURRING, 1):
        rows('Schedule').create(position=position, name=item['title'],
                                schedule=item['schedule'], program=programs[item['slug']])
    rows('RelatedLink').create(name='Muhammadiyah', url='https://muhammadiyah.or.id/', position=1)
    rows('Event').get_or_create(title=f'Peresmian {profile.short_name}', date=profile.founded,
                                defaults={'description': profile.history})


class Migration(migrations.Migration):
    dependencies = [('portal', '0002_organization')]
    operations = [migrations.RunPython(populate, migrations.RunPython.noop)]
