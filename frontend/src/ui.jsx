import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useProfile } from './profile'

const icons = {
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  external: 'M6 18 18 6M8 6h10v10',
  people:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM16 3.13a4 4 0 0 1 0 7.75',
  branches: 'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',
  clipboard: 'M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3M9 2h6v4H9zM8 11h8m-8 5h8',
  chevronDown: 'm6 9 6 6 6-6',
  building: 'm3 8 9-5 9 5M3 21h18M5 11v7m5-7v7m4-7v7m5-7v7M3 8h18',
  news: 'M4 3h16v18H4zM8 7h8m-8 4h8m-8 4h3m-3 3h8',
  calendar: 'M3 5h18v16H3zM16 3v4M8 3v4M3 11h18m-13 4h2m4 0h2m-8 3h2',
  download: 'M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17l5-5 3 3 5-6 5 6M9 8a1 1 0 1 0-2 0 1 1 0 1 0 2 0Z',
  shield: 'm12 3 8 3v6c0 4-5 8-8 9-3-1-8-5-8-9V6zM8 12l3 3 5-6',
  person: 'M17 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM4 21v-2a8 8 0 0 1 16 0v2',
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM16 16l5 5',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff: 'M3 3l18 18M9.5 5.3A10 10 0 0 1 12 5c6.5 0 10 7 10 7a19 19 0 0 1-3 4M6 6.9A19 19 0 0 0 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.3M10 10a3 3 0 0 0 4 4',
  location: 'M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  book: 'M12 6C9 3 6 3 3 4v15c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 2Zm0 0v15',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  logout: 'M10 17l5-5-5-5m5 5H3m9-8h7v16h-7',
}

export function Icon({ name = 'arrow', className = 'size-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={icons[name]} />
    </svg>
  )
}

export function IconTile({ name, green = false }) {
  return (
    <span
      className={`inline-grid size-10 shrink-0 place-items-center rounded-lg ${green ? 'bg-green-100 text-green' : 'bg-chip text-navy'}`}
    >
      <Icon name={name} className="size-5" />
    </span>
  )
}

export function Action({ to, href, children, variant = 'primary', icon, className = '', ...props }) {
  const classes = `action action-${variant} ${variant === 'primary' ? 'identity' : ''} ${className}`
  const content = (
    <>
      {children}
      {icon && <Icon name={icon} />}
    </>
  )
  if (to)
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  if (href)
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    )
  return (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  )
}

export function PageMeta({ title, description }) {
  const { organization } = useProfile()
  return (
    <>
      <title>{`${title} · ${organization.shortName}`}</title>
      <meta name="description" content={description} />
    </>
  )
}

export function SectionTitle({ eyebrow, title, description, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-[37rem]">
        {eyebrow && <span className="eyebrow mb-2.5">{eyebrow}</span>}
        <h2 className="text-2xl leading-tight sm:text-[30px]">{title}</h2>
        {description && <p className="mt-3 text-sm text-muted">{description}</p>}
      </div>
      {children}
    </div>
  )
}

export function PageHeading({ title, description, eyebrow, parent }) {
  return (
    <section className="border-b border-line bg-white">
      <PageMeta title={title} description={description} />
      <div className="shell pt-6 pb-9 sm:pb-12">
        <nav
          aria-label="Jejak navigasi"
          className="mb-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-muted sm:mb-7"
        >
          <Link to="/" className="font-semibold text-navy hover:underline">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          {parent && (
            <>
              <Link to={parent.to} className="font-semibold text-navy hover:underline">
                {parent.label}
              </Link>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span aria-current="page">{title}</span>
        </nav>
        <p className="mb-3 inline-block rounded-full bg-chip px-3 py-1 text-[11px] font-bold tracking-wider text-navy uppercase">
          {eyebrow}
        </p>
        <h1 className="max-w-4xl text-3xl leading-tight sm:text-4xl lg:text-[42px]">{title}</h1>
        <p className="mt-3 max-w-2xl text-muted">{description}</p>
      </div>
    </section>
  )
}

export function Empty({ icon = 'news', title, children }) {
  return (
    <div className="grid min-h-40 justify-items-center content-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
      <IconTile name={icon} />
      <h3 className="mt-1 text-base">{title}</h3>
      {children && <p className="max-w-md text-xs text-muted">{children}</p>}
    </div>
  )
}

export function ContentStatus({ label, error, retry }) {
  if (!error) return <p role="status" className="panel p-4 text-muted">Memuat {label}…</p>
  return (
    <p role="alert" className="panel p-4">
      {label[0].toUpperCase()}{label.slice(1)} belum bisa dimuat.{' '}
      <button type="button" className="text-action" onClick={retry}>Coba lagi</button>
    </p>
  )
}

export function Brand({ admin = false }) {
  const { organization } = useProfile()
  return (
    <Link to={admin ? '/kelola' : '/'} className="inline-flex items-center gap-2.5 text-white">
      <img
        src="/muhammadiyah.svg"
        alt=""
        width="40"
        height="40"
        className="size-10 shrink-0 rounded-full bg-white p-1"
      />
      <span>
        <strong className="block text-base leading-tight font-extrabold sm:text-lg">
          {organization.shortName}
        </strong>
        <span className="text-[10px] font-semibold tracking-widest text-white/90 uppercase">
          {admin ? 'Panel pengelola website' : organization.location}
        </span>
      </span>
    </Link>
  )
}

const navigation = [
  ['/', 'Beranda'],
  ['/profil', 'Profil'],
  ['/pimpinan', 'Struktur'],
  ['/layanan', 'Program'],
  ['/amal-usaha', 'Amal Usaha'],
  ['/berita', 'Berita'],
  ['/agenda', 'Agenda'],
  ['/unduhan', 'Unduhan'],
]

function Header() {
  const { pathname } = useLocation()
  const [openAt, setOpenAt] = useState(null)
  const open = openAt === pathname
  return (
    <header className="identity sticky top-0 z-30 text-white shadow-sm">
      <div className="shell flex min-h-[76px] flex-wrap items-center justify-between gap-x-4 py-3 lg:min-h-20">
        <Brand />
        <button
          type="button"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpenAt(open ? null : pathname)}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/50 bg-white/10 px-3 font-semibold outline-white xl:hidden"
        >
          <Icon name={open ? 'close' : 'menu'} /> Menu
        </button>
        <nav
          id="main-nav"
          aria-label="Navigasi utama"
          className={`${open ? 'grid' : 'hidden'} w-full grid-cols-2 gap-x-3 gap-y-1 pt-3 xl:flex xl:w-auto xl:flex-wrap xl:items-center xl:gap-x-4 xl:pt-0`}
        >
          {navigation.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpenAt(null)}
              className="min-h-11 rounded px-2 py-2.5 text-xs font-semibold outline-white hover:bg-white/15 aria-[current=page]:bg-white/15 xl:min-h-0 xl:rounded-none xl:border-b-2 xl:border-transparent xl:px-0 xl:hover:bg-transparent xl:hover:text-white xl:aria-[current=page]:border-white xl:aria-[current=page]:bg-transparent"
            >
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/kontak"
            onClick={() => setOpenAt(null)}
            className="action bg-white !px-3 text-navy outline-white hover:bg-chip"
          >
            Hubungi Kami
          </NavLink>
          <Link
            to="/kelola"
            onClick={() => setOpenAt(null)}
            aria-label="Panel pengurus"
            title="Panel pengurus"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-black/15 px-3 outline-white hover:bg-black/25 xl:min-h-9 xl:rounded-full"
          >
            <Icon name="shield" />
            <span className="text-xs xl:sr-only">Panel pengurus</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  const { organization, links } = useProfile()
  return (
    <footer className="identity text-white">
      <div className="shell">
        <div className="grid gap-8 py-11 text-xs sm:grid-cols-2 lg:grid-cols-[1.15fr_.75fr_.95fr_1.15fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-56 text-white/90">
              Informasi persyarikatan, kegiatan dan pelayanan masyarakat di Desa {organization.village}.
            </p>
          </div>
          <div className="grid content-start gap-2">
            <h2 className="mb-1 text-sm">Jelajahi</h2>
            <Link className="hover:underline" to="/profil">
              Profil organisasi
            </Link>
            <Link className="hover:underline" to="/pimpinan">
              Struktur pengurus
            </Link>
            <Link className="hover:underline" to="/layanan">
              Program kerja
            </Link>
            <Link className="hover:underline" to="/unduhan">
              Pusat unduhan
            </Link>
          </div>
          <div className="grid content-start gap-2">
            <h2 className="mb-1 text-sm">Tautan Persyarikatan</h2>
            {links.map((link) => (
              <a key={link.id} href={link.url} className="hover:underline">
                {link.name} ↗
              </a>
            ))}
            <Link className="hover:underline" to="/kelola">
              Panel pengurus ↗
            </Link>
          </div>
          <div>
            <h2 className="mb-3 text-sm">Sekretariat</h2>
            <address className="max-w-64 text-white/90 not-italic">{organization.address}</address>
            {organization.phone && <a className="mt-1 block hover:underline" href={`tel:${organization.phone}`}>{organization.phone}</a>}
            {organization.email && <a className="mt-1 block hover:underline" href={`mailto:${organization.email}`}>{organization.email}</a>}
            <Link to="/kontak" className="mt-2 inline-block font-semibold hover:underline">
              Hubungi kami →
            </Link>
          </div>
        </div>
        <div className="border-t border-white/30 py-5 text-[11px] text-white/90">
          Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework dan bukanmmerupakan website resmi PRM Langenharjo.
        </div>
      </div>
    </footer>
  )
}

function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const updateVisibility = () => setVisible(window.scrollY > 320)
    window.addEventListener('scroll', updateVisibility, { passive: true })
    updateVisibility()
    return () => window.removeEventListener('scroll', updateVisibility)
  }, [])

  if (!visible) return null

  function scrollToTop() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('main')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })
  }

  return (
    <button
      type="button"
      aria-label="Kembali ke atas"
      title="Kembali ke atas"
      onClick={scrollToTop}
      className="fixed right-[calc(1rem+env(safe-area-inset-right))] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 grid size-12 place-items-center rounded-full border border-white/50 bg-navy text-white shadow-lg hover:bg-green"
    >
      <Icon className="size-5 -rotate-90" />
    </button>
  )
}

export function PublicLayout({ children }) {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="min-h-[45vh] focus:outline-none">
        {children}
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}

export function RoutePosition() {
  const { pathname, hash, key, state } = useLocation()
  const anchorNavigation = hash ? key : null
  const smoothAnchor = Boolean(state?.smoothAnchor)
  useEffect(() => {
    if (hash) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById(hash.slice(1))?.scrollIntoView({
        behavior: smoothAnchor && !reducedMotion ? 'smooth' : 'auto',
      })
    } else {
      window.scrollTo(0, 0)
      document.getElementById('main')?.focus({ preventScroll: true })
    }
  }, [pathname, hash, anchorNavigation, smoothAnchor])
  return null
}

export function Field({ label, name, error, multiline, ...props }) {
  return (
    <label className="block text-xs font-bold text-ink">
      <span className="mb-1.5 block">{label}</span>
      {multiline ? (
        <textarea
          className="field min-h-32 resize-y"
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
        />
      ) : (
        <input
          className="field"
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
        />
      )}
      {error && (
        <span id={`${name}-error`} className="mt-1.5 block text-red-700">
          {error}
        </span>
      )}
    </label>
  )
}
