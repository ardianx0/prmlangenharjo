import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { profileSections } from './dashboard'
import { useProfile } from './profile'
import { ImageInput } from './OrganizationFields'
import { Action, Field, Icon, PageMeta } from './ui'

const kinds = {
  prm: 'PRM', education: 'AUM pendidikan', health: 'AUM kesehatan',
  social: 'AUM sosial', economy: 'AUM ekonomi', other: 'AUM lainnya',
}

function Group({ title, children }) {
  return (
    <section className="panel grid min-w-0 gap-4 p-4 sm:p-6">
      <h2 className="text-base text-navy">{title}</h2>
      {children}
    </section>
  )
}

function Metrics({ metrics, error }) {
  return (
    <Group title="Tiga angka penting di beranda">
      {[0, 1, 2].map((index) => (
        <div key={index} className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-3">
          <Field label={`Label ${index + 1}`} name="metricLabel" maxLength={100} required defaultValue={metrics?.[index]?.label} />
          <Field label={`Nilai ${index + 1}`} name="metricValue" type="number" min={0} max={999999999} required defaultValue={metrics?.[index]?.value} />
        </div>
      ))}
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </Group>
  )
}

function Gallery({ profile, errors }) {
  const { heroNews } = useProfile()
  return (
    <Group title="Gambar beranda">
      <p className="text-sm text-muted">Gambar baru menggantikan gambar lama setelah disimpan. Unggah foto yang sudah mendapat izin publikasi.</p>
      <div className="grid min-w-0 items-start gap-3 md:grid-cols-2">
        <ImageInput name="hero" label="Logo atau gambar utama" current={profile.hero} error={errors.hero} />
        <ImageInput name="heroPrimary" label="Foto pertama" current={profile.heroPrimary} error={errors.heroPrimary} />
        <ImageInput name="heroSecondary" label="Foto kedua" current={profile.heroSecondary} error={errors.heroSecondary} />
        <div className="grid gap-3 rounded-xl bg-tint p-4 text-xs">
          {heroNews?.image && <img className="max-h-32 w-full rounded-lg object-contain" src={heroNews.image} alt="Sampul berita Upgrading" />}
          <label className="flex items-start gap-2 font-semibold">
            <input className="mt-0.5" type="checkbox" name="useNewsCover" defaultChecked={profile.useNewsCover} />
            Gunakan sampul berita Upgrading jika foto pertama kosong
          </label>
          <p>Sampul hanya muncul saat berita terbit dan memiliki gambar. Mengubah galeri tidak mengubah isi berita.</p>
        </div>
      </div>
    </Group>
  )
}

export default function ProfileEditor({ profile, section, save }) {
  const { title, description, page } = profileSections[section]
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()

  function field(name, label, props = {}) {
    return <Field name={name} label={label} defaultValue={profile[name]} required error={errors[name]} {...props} />
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const form = new FormData(event.currentTarget)
    const issues = {}
    if (section === 'profil') {
      const numbers = form.getAll('metricValue')
      const metrics = form.getAll('metricLabel').map((label, i) => ({ label: label.trim(), value: Number(numbers[i]) }))
      form.delete('metricLabel')
      form.delete('metricValue')
      form.set('metrics', JSON.stringify(metrics))
    }
    if (section === 'galeri') {
      form.set('useNewsCover', String(form.has('useNewsCover')))
      for (const key of ['hero', 'heroPrimary', 'heroSecondary']) {
        const file = form.get(key)
        if (form.has(`remove-${key}`)) form.set(key, '')
        else if (!file?.name) form.delete(key)
        else if (file.size > 1_000_000) issues[key] = 'Ukuran berkas maksimal 1 MB.'
        else if (!file.size) issues[key] = 'Berkas kosong.'
        form.delete(`remove-${key}`)
      }
    }
    setErrors(issues)
    if (Object.keys(issues).length) return
    setSaving(true)
    try {
      await save(form)
      navigate('/kelola', { state: { notice: `${title} berhasil disimpan.` } })
    } catch (error) {
      const fields = Object.entries(error.fields || {}).map(([key, value]) => [key, Array.isArray(value) ? value.join(' ') : value])
      setErrors({ ...Object.fromEntries(fields), message: error.fields?.detail || 'Perubahan belum tersimpan. Periksa isian dan koneksi server.' })
      setSaving(false)
    }
  }

  return (
    <>
      <PageMeta title={title} description={description} />
      <Link to="/kelola" className="text-action mb-3">← Kembali ke ringkasan</Link>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl">{title}</h1>
        <Link to={page} className="text-action">Lihat halaman publik <Icon name="external" /></Link>
      </div>
      <form onSubmit={submit} className="grid min-w-0 gap-4">
        {section === 'profil' && (
          <>
            <Group title="Identitas organisasi">
              {field('name', 'Nama lengkap', { maxLength: 255 })}
              <div className="grid gap-4 sm:grid-cols-2">
                {field('shortName', 'Nama singkat', { maxLength: 100 })}
                <label className="text-xs font-bold">
                  <span className="mb-1.5 block">Jenis organisasi</span>
                  <select name="kind" className="field" defaultValue={profile.kind}>
                    {Object.entries(kinds).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                  </select>
                </label>
                {field('parentOrganization', 'Organisasi induk', { maxLength: 150, required: false })}
                {field('period', 'Periode kepengurusan', { maxLength: 100 })}
                {field('founded', 'Tanggal peresmian', { type: 'date' })}
                {field('decree', 'Nomor surat keputusan', { maxLength: 100 })}
              </div>
              {field('tagline', 'Slogan di beranda', { maxLength: 255 })}
              {field('introduction', 'Pengantar di beranda', { multiline: true })}
            </Group>
            <Metrics metrics={profile.metrics} error={errors.metrics} />
          </>
        )}
        {section === 'sejarah' && (
          <>
            <Group title="Tentang organisasi">
              {field('about', 'Tentang', { multiline: true })}
              {field('history', 'Sejarah', { multiline: true, rows: 7 })}
              {field('vision', 'Visi', { multiline: true })}
              {field('mission', 'Misi (satu misi per baris)', { multiline: true, rows: 6 })}
            </Group>
            <Group title="Ringkasan profil untuk diunduh">
              {field('source', 'Sumber data', { maxLength: 255 })}
              {field('downloadName', 'Nama berkas (.txt)', { maxLength: 150 })}
              {field('downloadDescription', 'Keterangan dokumen', { multiline: true })}
            </Group>
          </>
        )}
        {section === 'galeri' && <Gallery profile={profile} errors={errors} />}
        {section === 'kontak' && (
          <>
            <Group title="Alamat sekretariat">
              {field('village', 'Desa atau kelurahan', { maxLength: 100 })}
              <div className="grid gap-4 sm:grid-cols-2">
                {field('district', 'Kecamatan', { maxLength: 100 })}
                {field('regency', 'Kabupaten atau kota', { maxLength: 100 })}
              </div>
              {field('address', 'Alamat lengkap untuk peta', { multiline: true })}
            </Group>
            <Group title="Kontak resmi">
              <p className="text-xs text-muted">Hanya cantumkan kontak yang boleh dipublikasikan. Kosongkan jika belum tersedia.</p>
              {field('phone', 'Telepon', { type: 'tel', required: false, maxLength: 50 })}
              {field('email', 'Email', { type: 'email', required: false })}
              {field('hours', 'Jam layanan', { required: false, maxLength: 255 })}
            </Group>
          </>
        )}
        {errors.message && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errors.message}</p>}
        <div className="flex flex-wrap gap-2">
          <Action type="submit" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan perubahan'}</Action>
          <Action to="/kelola" variant="outline">Batal</Action>
        </div>
      </form>
    </>
  )
}
