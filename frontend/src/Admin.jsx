import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useParams } from 'react-router'
import { useProfile } from './profile'
import { Action, Brand, Empty, Field, Icon, IconTile, PageMeta } from './ui'
import { formatDate, todayDate } from './dates'
import { menuGroups, modules, profileSections } from './dashboard'
import { ImageInput, OrganizationFields } from './OrganizationFields'

const leaderSections = [
  ['chair', 'Ketua'], ['deputy', 'Wakil Ketua'], ['secretariat', 'Kesekretariatan'],
  ['treasury', 'Kebendaharaan'], ['advisor', 'Penasihat'],
]

export function Login({ signIn }) {
  const { organization } = useProfile()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const passwordAction = showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    setShowPassword(false)
    setError('')
    setPending(true)
    try {
      await signIn(new FormData(event.currentTarget))
    } catch {
      setError('Gagal masuk. Periksa akun pengurus dan koneksi server.')
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="min-h-screen bg-tint">
      <PageMeta title="Masuk Pengurus" description={`Masuk ke panel pengurus ${organization.shortName}.`} />
      <header className="identity text-white">
        <div className="shell py-4">
          <Brand />
        </div>
      </header>
      <main id="main" tabIndex={-1} className="shell section-space focus:outline-none">
        <div className="panel mx-auto max-w-md overflow-hidden">
          <div className="identity p-5 text-white sm:p-7">
            <p className="text-[11px] font-bold tracking-widest uppercase">Panel pengurus</p>
            <h1 className="mt-1 text-2xl">Masuk Pengurus</h1>
            <p className="mt-2 text-xs text-white/90">Panel pengelolaan {organization.shortName}.</p>
          </div>
          <form onSubmit={submit} className="grid gap-4 p-5 sm:p-7">
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700">
                {error}
              </p>
            )}
            <Field
              label="Nama pengguna"
              name="username"
              autoComplete="username"
              required
            />
            <div className="relative">
              <Field
                id="login-password"
                label="Kata sandi"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="field pr-12 [&::-ms-reveal]:hidden"
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
              />
              <button
                type="button"
                aria-controls="login-password"
                aria-label={passwordAction}
                title={passwordAction}
                className="absolute right-0 bottom-0 grid size-11 place-items-center rounded-lg text-muted hover:text-navy focus-visible:-outline-offset-4"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setShowPassword((visible) => !visible)}
                disabled={pending}
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} className="size-5" />
              </button>
            </div>
            <Action type="submit" icon="arrow" className="w-full disabled:cursor-wait" disabled={pending}>
              {pending ? 'Sedang masuk…' : 'Masuk'}
            </Action>
            <Link to="/" className="text-action justify-center">
              Kembali ke portal publik
            </Link>
          </form>
        </div>
      </main>
    </div>
  )
}

function AdminMenu({ unreadCount }) {
  const [open, setOpen] = useState(false)

  function entry(key) {
    const item = key === 'ringkasan' ? { title: 'Ringkasan', icon: 'dashboard' } : modules[key] || profileSections[key]
    const to = key === 'ringkasan' ? '/kelola' : `/kelola/${key}`
    return (
      <NavLink key={key} to={to} end={to === '/kelola'} onClick={() => setOpen(false)}
        className="flex min-h-10 items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-navy hover:bg-tint aria-[current=page]:bg-chip aria-[current=page]:text-green">
        <Icon name={item.icon} /> {item.title}
        {key === 'pesan' && unreadCount > 0 && (
          <span className="ml-auto rounded-full bg-green px-2 py-0.5 text-[10px] text-white" aria-label={`${unreadCount} belum dibaca`}>
            {unreadCount}
          </span>
        )}
      </NavLink>
    )
  }

  return (
    <aside className="panel min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
      <button type="button" aria-expanded={open} aria-controls="menu-pengurus" onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between px-4 text-sm font-bold text-navy lg:hidden">
        Menu pengurus <Icon name={open ? 'close' : 'menu'} />
      </button>
      <nav id="menu-pengurus" aria-label="Menu pengurus" className={`${open ? 'block' : 'hidden'} p-2 lg:block`}>
        {entry('ringkasan')}
        {entry('pesan')}
        {menuGroups.map(([label, keys]) => (
          <div key={label} className="mt-2 border-t border-line pt-3">
            <p className="mb-1 px-2 text-[10px] font-bold tracking-wider text-muted uppercase">{label}</p>
            <div className="grid grid-cols-2 gap-1 lg:grid-cols-1">{keys.map(entry)}</div>
          </div>
        ))}
      </nav>
    </aside>
  )
}

export function AdminLayout({ signOut, unreadCount, children }) {
  const [pending, setPending] = useState(false)

  async function exit() {
    setPending(true)
    await signOut()
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="identity sticky top-0 z-30 text-white shadow-sm">
        <div className="shell flex items-center justify-between gap-2 py-3.5">
          <Brand admin />
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-semibold sm:inline">
              Pengurus
            </span>
            <Link
              to="/"
              aria-label="Lihat portal publik"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/35 bg-white/10 px-2.5 text-xs font-semibold outline-white hover:bg-white/20"
            >
              <Icon name="external" /> <span className="hidden sm:inline">Portal publik</span>
            </Link>
            <button
              type="button"
              onClick={exit}
              aria-label={pending ? 'Sedang keluar' : 'Keluar'}
              disabled={pending}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/35 bg-[#8f273f] px-2.5 text-xs font-semibold outline-white hover:bg-[#a32e49] disabled:cursor-wait"
            >
              <Icon name="logout" /> <span className="hidden sm:inline">{pending ? 'Sedang keluar…' : 'Keluar'}</span>
            </button>
          </div>
        </div>
      </header>
      <div className="shell grid items-start gap-4 py-5 sm:gap-6 sm:py-7 lg:grid-cols-[218px_minmax(0,1fr)]">
        <AdminMenu unreadCount={unreadCount} />
        <main id="main" tabIndex={-1} className="min-w-0 focus:outline-none">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  )
}

function SaveNotice() {
  const { state } = useLocation()
  return state?.notice && <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green">{state.notice}</p>
}

export function Dashboard({ data }) {
  const { organization, leadership, services, enterprises, links } = useProfile()
  const counts = {
    struktur: leadership.length, 'majelis-lembaga': services.length,
    'amal-usaha': enterprises.length, tautan: links.length,
  }
  const unread = data.pesan.filter((message) => !message.read).length
  return (
    <>
      <PageMeta title="Dashboard Pengurus" description={`Kelola konten website ${organization.shortName}.`} />
      <SaveNotice />
      <section className="identity rounded-xl p-5 text-white sm:p-7">
        <p className="text-[10px] font-bold tracking-widest uppercase">Panel pengurus</p>
        <h1 className="mt-1.5 text-2xl leading-tight sm:text-3xl">{organization.shortName}</h1>
        <div className="mt-5 flex flex-wrap gap-2">
          <Action to="/kelola/berita/baru" variant="outline" icon="plus">Tulis berita</Action>
          <Action to="/kelola/agenda/baru" variant="outline" icon="calendar">Tambah agenda</Action>
          <Action to="/kelola/pesan" variant="outline" icon="mail">
            Pesan masuk ({data.pesan.length}){unread > 0 && ` · ${unread} belum dibaca`}
          </Action>
        </div>
      </section>
      {menuGroups.map(([label, keys]) => (
        <section key={label} className="mt-6">
          <h2 className="mb-3 text-lg text-navy">{label}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {keys.map((key) => {
              const item = profileSections[key] || modules[key]
              const count = counts[key] ?? data[key]?.length
              return (
                <div key={key} className="panel flex min-w-0 items-center hover:border-green">
                  <Link to={`/kelola/${key}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-4">
                    <IconTile name={item.icon} green={Boolean(profileSections[key])} />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-navy">{item.title}</h3>
                      <p className="mt-1 text-xs text-muted">{item.description || `${count} entri`}</p>
                    </div>
                    {!item.create && <Icon />}
                  </Link>
                  {item.create && (
                    <Link to={`/kelola/${key}/baru`} title={item.create} aria-label={item.create}
                      className="mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-green hover:bg-tint">
                      <Icon name="plus" className="size-5" />
                    </Link>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </>
  )
}

export function AdminTable({ module, items, remove }) {
  const { organization } = useProfile()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [pending, setPending] = useState(null)
  const [removeError, setRemoveError] = useState('')
  const [removing, setRemoving] = useState(false)
  const info = modules[module]
  async function confirmRemove() {
    if (removing) return
    setRemoving(true)
    try {
      await remove(pending.id)
      if (window.location.pathname !== pathname) return
      // Ganti pesan simpan di riwayat halaman agar tetap benar saat profil dimuat ulang.
      navigate('.', { replace: true, state: { notice: 'Konten dihapus.' } })
      setPending(null)
    } catch (error) {
      setRemoveError(error.fields?.detail || 'Konten belum bisa dihapus. Periksa koneksi server.')
    } finally {
      setRemoving(false)
    }
  }
  return (
    <>
      <PageMeta title={info.title} description={`Kelola ${info.singular} ${organization.shortName}.`} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">{info.title}</h1>
          <Link className="text-action mt-1" to={info.page}>Lihat halaman publik <Icon name="external" /></Link>
        </div>
        <Action to={`/kelola/${module}/baru`} icon="plus">
          {info.create}
        </Action>
      </div>
      {!pending && <SaveNotice />}
      {pending && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4">
          {removeError && <p className="mb-2 text-sm text-red-700">{removeError}</p>}
          <p className="text-sm font-semibold wrap-anywhere">Hapus “{pending.name || pending.title}”?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Action onClick={confirmRemove} variant="outline" className="!border-red-200 !text-red-700" disabled={removing}>
              Ya, hapus
            </Action>
            <Action variant="outline" onClick={() => setPending(null)} disabled={removing}>
              Batal
            </Action>
          </div>
        </div>
      )}
      {items.length ? (
        <div
          className="panel overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label={`Daftar ${info.singular}`}
        >
          <table className="w-full text-left text-xs max-sm:block sm:text-sm">
            <thead className="bg-chip text-navy max-sm:sr-only">
              <tr>
                <th scope="col" className="p-3">
                  {['berita', 'agenda', 'dokumen'].includes(module) ? 'Judul' : 'Nama'}
                </th>
                <th scope="col" className="p-3">
                  {info.column}
                </th>
                <th scope="col" className="p-3 text-right">
                  Tindakan
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {items.map((item) => (
                <tr key={item.id} className="border-b border-line last:border-b-0 max-sm:grid max-sm:py-1">
                  <th scope="row" className="px-3 py-2 font-semibold wrap-anywhere sm:max-w-52">
                    {module === 'amal-usaha' && (
                      item.image
                        ? <img src={item.image} alt="" className="mb-2 h-16 w-24 rounded-lg object-cover" />
                        : <span className="mb-1 block text-xs font-normal text-muted">Belum ada foto</span>
                    )}
                    {item.name || item.title}
                  </th>
                  <td className="px-3 py-2 wrap-anywhere max-sm:pt-0 sm:max-w-44">
                    {module === 'berita' ? (
                      <span
                        className={`rounded-full px-2 py-1 text-[11px] font-bold ${item.status === 'published' ? 'bg-green-100 text-green' : 'bg-chip text-navy'}`}
                      >
                        {item.status === 'published' ? 'Terbit' : 'Draf'}
                      </span>
                    ) : module === 'agenda' ? (
                      formatDate(item.date)
                    ) : (
                      item.role || item.group || item.filename || item.address || item.url || item.schedule || item.enterpriseFocus || '—'
                    )}
                  </td>
                  <td className="p-2 text-right">
                    <div className="flex justify-end gap-1 max-sm:justify-start">
                      <Link
                        to={`/kelola/${module}/${item.id}`}
                        className="rounded px-2 py-2 font-semibold text-navy hover:bg-tint max-sm:bg-tint max-sm:px-4 max-sm:py-3"
                      >
                        Ubah
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setRemoveError('')
                          setPending(item)
                        }}
                        className="rounded px-2 py-2 font-semibold text-red-700 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title={`Belum ada ${info.singular}`} icon={info.icon}>
          Gunakan tombol di atas untuk menambahkan konten.
        </Empty>
      )}
    </>
  )
}

const maxFileSize = 1_000_000

function StructureFields({ item, isLeader, errors }) {
  const image = isLeader ? item?.photo : item?.image
  return (
    <>
      <Field label="Nama" name="name" maxLength={255} required defaultValue={item?.name} error={errors.name} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-bold">
          <span className="mb-1.5 block">{isLeader ? 'Bagian pengurus' : 'Jenis bidang'}</span>
          {isLeader ? (
            <select name="section" className="field" defaultValue={item?.section || 'chair'}>
              {leaderSections.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          ) : (
            <select name="group" className="field" defaultValue={item?.group || 'Majelis'}>
              <option>Majelis</option>
              <option>Lembaga</option>
            </select>
          )}
        </label>
        <Field label="Urutan tampil" name="position" type="number" min={0} max={32767} required defaultValue={item?.position ?? 0} error={errors.position} />
      </div>
      {isLeader ? (
        <>
          <Field label="Jabatan" name="role" maxLength={100} required defaultValue={item?.role} error={errors.role} />
          <Field label="Periode" name="period" maxLength={100} defaultValue={item?.period} error={errors.period} />
          <Field label="Catatan" name="note" maxLength={255} defaultValue={item?.note} error={errors.note} />
        </>
      ) : (
        <>
          <Field label="Ringkasan" name="summary" required multiline defaultValue={item?.summary} error={errors.summary} />
          <Field label="Deskripsi" name="description" multiline defaultValue={item?.description} error={errors.description} />
          <label className="block text-xs font-bold">
            <span className="mb-1.5 block">Ikon program</span>
            <select className="field" name="icon" defaultValue={item?.icon || 'book'}>
              <option value="book">Buku</option>
              <option value="people">Kelompok</option>
              <option value="shield">Perisai</option>
              <option value="building">Gedung</option>
              <option value="branches">Struktur</option>
              <option value="calendar">Kalender</option>
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ketua" name="chair" maxLength={150} defaultValue={item?.chair} error={errors.chair} />
            <Field label="Sekretaris" name="secretary" maxLength={150} defaultValue={item?.secretary} error={errors.secretary} />
          </div>
          <Field label="Anggota (satu nama per baris)" name="members" multiline defaultValue={item?.members.join('\n')} error={errors.members} />
          <Field label="Kegiatan (satu kegiatan per baris)" name="activities" multiline defaultValue={item?.activities.join('\n')} error={errors.activities} />
        </>
      )}
      <ImageInput current={image} error={errors.file} />
      <label className="flex items-center gap-2 text-xs">
        <input name="featured" type="checkbox" defaultChecked={item?.featured} /> Tampilkan di beranda
      </label>
    </>
  )
}

function Editor({ module, item, save }) {
  const { organization } = useProfile()
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()
  const isNews = module === 'berita'
  const isAgenda = module === 'agenda'
  const isDocument = module === 'dokumen'
  const isLeader = module === 'struktur'
  const isProgram = module === 'majelis-lembaga'
  const isStructure = isLeader || isProgram
  const isOrganization = !isNews && !isAgenda && !isDocument && !isStructure
  const heading = `${item ? 'Ubah' : 'Tambah'} ${modules[module].singular}`

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const form = event.currentTarget
    const raw = new FormData(form)
    const text = (name) => (raw.get(name) || '').trim()
    const file = raw.get('file')
    const uploading = Boolean(file?.size)
    const issues = {}
    if (!isStructure && !isOrganization && !text('title')) issues.title = 'Masukkan judul.'
    if ((isStructure || isOrganization) && !text('name')) issues.name = 'Masukkan nama.'
    if (isLeader && !text('role')) issues.role = 'Masukkan jabatan.'
    if (isProgram && !text('summary')) issues.summary = 'Masukkan ringkasan.'
    if (isNews && !text('summary')) issues.summary = 'Masukkan ringkasan berita.'
    if (isNews && !text('body')) issues.body = 'Masukkan isi berita.'
    if (isAgenda && !text('date')) issues.date = 'Pilih tanggal kegiatan.'
    if (isDocument && !item && !uploading) issues.file = 'Pilih berkas PDF atau TXT.'
    if (uploading && file.size > maxFileSize) issues.file = 'Ukuran berkas maksimal 1 MB.'
    if (uploading && !isDocument && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      issues.file = 'Gunakan gambar JPG, PNG, atau WebP.'
    if (uploading && isDocument && !['application/pdf', 'text/plain'].includes(file.type))
      issues.file = 'Gunakan berkas PDF atau TXT.'
    setErrors(issues)
    if (Object.keys(issues).length) {
      form.elements.namedItem(Object.keys(issues)[0])?.focus()
      return
    }
    setSaving(true)
    try {
      const result = { id: item?.id }
      if (isNews || isAgenda || isDocument) result.title = text('title')
      if (isOrganization) {
        for (const [key, value] of raw) {
          if (key !== 'file' && key !== 'removeImage') result[key] = value.trim()
        }
        if (uploading || raw.has('removeImage')) result.image = uploading ? file : ''
      }
      if (isStructure) {
        const imageField = isLeader ? 'photo' : 'image'
        const fields = isLeader
          ? ['section', 'role', 'period', 'note']
          : ['group', 'icon', 'summary', 'description', 'chair', 'secretary', 'members', 'activities']
        Object.assign(result, {
          name: text('name'),
          position: text('position'),
          featured: raw.has('featured'),
          ...Object.fromEntries(fields.map((field) => [field, text(field)])),
        })
        if (uploading || raw.has('removeImage')) result[imageField] = uploading ? file : ''
      }
      if (isNews)
        Object.assign(result, {
          date: text('date') || todayDate(),
          summary: text('summary'),
          body: text('body'),
          status: text('status'),
          imageAlt: text('imageAlt'),
          imageCredit: text('imageCredit'),
          sourceUrl: text('sourceUrl'),
          ...(uploading ? { image: file } : raw.get('removeImage') ? { image: '' } : {}),
        })
      if (isAgenda)
        Object.assign(result, {
          date: text('date'),
          startTime: text('startTime'),
          location: text('location'),
          description: text('description'),
        })
      if (isDocument)
        Object.assign(result, {
          description: text('description'),
          ...(uploading ? { file } : {}),
        })
      await save(result)
      navigate(`/kelola/${module}`, { state: { notice: 'Perubahan berhasil disimpan.' } })
    } catch (error) {
      const fields = Object.fromEntries(Object.entries(error.fields || {}).filter(([, value]) => Array.isArray(value)))
      setErrors({
        ...Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.join(' ')])),
        ...(fields.photo || fields.image ? { file: (fields.photo || fields.image).join(' ') } : {}),
        storage: error.fields?.detail || 'Konten belum tersimpan. Periksa isian, berkas, dan koneksi server.',
      })
      setSaving(false)
    }
  }
  return (
    <>
      <PageMeta
        title={heading}
        description={`Formulir pengelolaan ${modules[module].singular} ${organization.shortName}.`}
      />
      <Link to={`/kelola/${module}`} className="text-action mb-3">
        ← Kembali ke {modules[module].singular}
      </Link>
      <h1 className="mb-4 text-2xl sm:text-3xl">{heading}</h1>
      <form onSubmit={submit} className="panel grid gap-4 p-4 sm:p-6">
        {errors.storage && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
            {errors.storage}
          </p>
        )}
        {isOrganization ? <OrganizationFields module={module} item={item} errors={errors} />
          : isStructure ? <StructureFields item={item} isLeader={isLeader} errors={errors} /> : <Field
          label="Judul"
          name="title"
          required
          maxLength={150}
          defaultValue={item?.title}
          error={errors.title}
        />}
        {isNews && (
          <>
            <Field
              label="Ringkasan"
              name="summary"
              multiline
              required
              maxLength={320}
              defaultValue={item?.summary}
              error={errors.summary}
            />
            <Field
              label="Isi berita"
              name="body"
              multiline
              required
              maxLength={12000}
              defaultValue={item?.body}
              error={errors.body}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Tanggal berita"
                name="date"
                type="date"
                required
                defaultValue={item?.date ?? todayDate()}
              />
              <label className="block text-xs font-bold">
                <span className="mb-1.5 block">Status</span>
                <select name="status" defaultValue={item?.status ?? 'draft'} className="field">
                  <option value="draft">Draf</option>
                  <option value="published">Terbit</option>
                </select>
              </label>
            </div>
            {item?.image && (
              <div className="grid gap-2">
                <img
                  src={item.image}
                  alt={item.imageAlt || ''}
                  className="max-h-36 max-w-full justify-self-start rounded-lg object-contain"
                />
                <label className="flex items-center gap-2 text-xs">
                  <input name="removeImage" type="checkbox" /> Hapus gambar saat ini
                </label>
              </div>
            )}
            <Field
              label="Gambar berita (JPG, PNG, WebP · maksimal 1 MB)"
              name="file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              error={errors.file}
            />
            <Field
              label="Teks alternatif gambar"
              name="imageAlt"
              maxLength={160}
              defaultValue={item?.imageAlt}
            />
            <Field label="Kredit foto" name="imageCredit" maxLength={255} defaultValue={item?.imageCredit} />
            <Field label="URL sumber berita" name="sourceUrl" type="url" maxLength={500} defaultValue={item?.sourceUrl} />
          </>
        )}
        {isAgenda && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Tanggal kegiatan"
              name="date"
              type="date"
              required
              defaultValue={item?.date}
              error={errors.date}
            />
            <Field label="Jam mulai (WIB)" name="startTime" type="time" defaultValue={item?.startTime} />
            <Field label="Lokasi" name="location" maxLength={180} defaultValue={item?.location} />
          </div>
        )}
        {(isAgenda || isDocument) && (
          <Field
            label="Keterangan"
            name="description"
            multiline
            maxLength={1200}
            defaultValue={item?.description}
          />
        )}
        {isDocument && (
          <>
            {item?.filename && (
              <p className="text-xs text-muted wrap-anywhere">Berkas saat ini — {item.filename}</p>
            )}
            <Field
              label="Berkas (PDF atau TXT · maksimal 1 MB)"
              name="file"
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              error={errors.file}
            />
          </>
        )}
        <div className="flex flex-wrap gap-2">
          <Action type="submit" disabled={saving} className="disabled:opacity-60">
            {saving ? 'Menyimpan…' : 'Simpan'}
          </Action>
          <Action to={`/kelola/${module}`} variant="outline">
            Batal
          </Action>
        </div>
      </form>
    </>
  )
}

export function AdminEditor({ module, items, save }) {
  const { id } = useParams()
  const item = items.find((value) => String(value.id) === id)
  if (id && !item)
    return (
      <>
        <PageMeta title="Konten tidak ditemukan" description="Konten yang diminta tidak tersedia." />
        <Empty title="Konten tidak ditemukan" />
        <Action to={`/kelola/${module}`} variant="soft" className="mt-4">
          Kembali ke daftar
        </Action>
      </>
    )
  return <Editor key={id || module} module={module} item={item} save={save} />
}

export function Inbox({ messages, markRead }) {
  const { organization } = useProfile()
  const [notice, setNotice] = useState('')
  return (
    <>
      <PageMeta title="Pesan Masuk" description={`Baca dan tandai pesan masuk ${organization.shortName}.`} />
      <h1 className="mb-4 text-2xl sm:text-3xl">Pesan Masuk</h1>
      {notice && (
        <p className="mb-3 rounded-lg bg-tint p-3 text-xs" role="status">
          {notice}
        </p>
      )}
      {messages.length ? (
        <div className="grid gap-3">
          {messages.map((message) => (
            <details key={message.id} className="panel overflow-hidden">
              <summary
                className={`p-4 text-sm font-semibold wrap-anywhere ${message.read ? 'bg-white' : 'bg-tint'}`}
              >
                <span className="ml-1">{message.subject}</span>
                {!message.read && (
                  <span className="ml-2 inline-block rounded-full bg-chip px-2 py-0.5 text-[10px] font-bold text-navy">
                    Belum dibaca
                  </span>
                )}
              </summary>
              <div className="grid gap-3 p-4">
                <p className="text-xs text-muted wrap-anywhere">
                  {message.name} · {message.email} ·{' '}
                  <time dateTime={message.date}>{formatDate(message.date)}</time>
                </p>
                <p className="text-sm wrap-anywhere whitespace-pre-wrap">{message.body}</p>
                {!message.read && (
                  <Action
                    variant="soft"
                    className="justify-self-start"
                    onClick={async () => {
                      try {
                        await markRead({ ...message, read: true })
                        setNotice('Pesan ditandai sudah dibaca.')
                      } catch {
                        setNotice('Status pesan gagal disimpan. Periksa koneksi server.')
                      }
                    }}
                  >
                    Tandai sudah dibaca
                  </Action>
                )}
              </div>
            </details>
          ))}
        </div>
      ) : (
        <Empty icon="mail" title="Belum ada pesan masuk">
          Pesan yang disimpan melalui formulir kontak akan tampil di sini.
        </Empty>
      )}
    </>
  )
}
