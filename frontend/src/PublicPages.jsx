import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useProfile } from './profile'
import logoPrm from './assets/logoprm.jpeg'
import { Action, Empty, Field, Icon, IconTile, PageHeading, PageMeta, SectionTitle } from './ui'
import { formatDate, todayDate } from './dates'

const grid = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
const pageBody = 'section-space bg-paper'

function LeaderCard({ leader, primary = false }) {
  const { organization } = useProfile()
  return (
    <article
      className={`flex min-w-0 items-start gap-4 rounded-xl border border-line p-5 sm:p-6 ${primary ? 'bg-chip' : 'bg-white'}`}
    >
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-full text-white ${primary ? 'bg-green' : 'bg-navy'}`}
      >
        <Icon name="person" className="size-5" />
      </span>
      <div>
        <p className="eyebrow mb-1">{leader.role}</p>
        <h3 className="text-base">{leader.name}</h3>
        <p className="mt-1 text-xs text-muted">{leader.note || `Periode ${organization.period}`}</p>
      </div>
    </article>
  )
}

function ProgramCard({ service }) {
  return (
    <article className="panel flex flex-col items-start p-6">
      <IconTile name={service.icon} green={service.group === 'Lembaga'} />
      <span className="eyebrow mt-4 mb-1">{service.group}</span>
      <h3 className="text-lg leading-snug">
        <Link to={`/layanan/${service.slug}`} className="hover:text-green">
          {service.name}
        </Link>
      </h3>
      <p className="mt-2 mb-4 text-sm text-muted">{service.summary}</p>
      <Link className="text-action mt-auto" to={`/layanan/${service.slug}`}>
        Lihat program <Icon />
      </Link>
    </article>
  )
}

function NewsCard({ article, compact = false }) {
  return (
    <article
      className={`panel min-w-0 overflow-hidden ${compact ? 'grid grid-cols-[92px_1fr] gap-3 p-3 sm:grid-cols-[138px_1fr]' : ''}`}
    >
      <div
        className={`relative grid min-h-24 place-items-center overflow-hidden bg-chip text-navy ${compact ? 'rounded-lg' : 'aspect-[16/9]'}`}
      >
        {article.image ? (
          <img
            src={article.image}
            alt={article.imageAlt || ''}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <Icon name="news" className="size-8" />
        )}
      </div>
      <div className={compact ? 'min-w-0 py-1 pr-1' : 'p-5'}>
        <time dateTime={article.date} className="text-xs font-semibold text-muted">
          {formatDate(article.date)}
        </time>
        <h3 className="mt-1 text-base leading-snug wrap-anywhere">
          <Link className="hover:text-green" to={`/berita/${article.slug}`}>
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-xs text-muted wrap-anywhere">{article.summary}</p>
        <Link className="text-action mt-3" to={`/berita/${article.slug}`}>
          Baca berita <Icon />
        </Link>
      </div>
    </article>
  )
}

function EventCard({ event }) {
  return (
    <article className="panel flex min-w-0 items-start gap-4 p-4 sm:p-5">
      <time
        dateTime={event.date}
        className="grid min-w-14 shrink-0 gap-1 rounded-lg bg-chip px-2.5 py-2 text-center text-navy"
      >
        <strong className="text-xl leading-none">{formatDate(event.date, { day: 'numeric' })}</strong>
        <span className="text-[10px] font-bold uppercase">
          {formatDate(event.date, { month: 'short', year: 'numeric' })}
        </span>
      </time>
      <div className="min-w-0 wrap-anywhere">
        <h3 className="text-base">{event.title}</h3>
        {event.location && (
          <p className="mt-1 flex items-start gap-1.5 text-xs text-muted">
            <Icon name="location" />
            {event.location}
          </p>
        )}
        {event.description && <p className="mt-2 text-xs text-muted">{event.description}</p>}
      </div>
    </article>
  )
}

function exploreLinks(organization, services, focus) {
  return [
    {
      to: '/profil',
      icon: 'building',
      label: 'Profil organisasi',
      title: 'Mengenal Persyarikatan',
      description: `Tentang, sejarah, serta visi dan misi ${organization.shortName}.`,
      link: 'Baca profil',
    },
    {
      to: '/pimpinan',
      icon: 'people',
      label: 'Struktur organisasi',
      title: 'Amanah Kepemimpinan',
      description: `Susunan pengurus, majelis, dan lembaga pada periode ${organization.period}.`,
      link: 'Lihat struktur',
    },
    {
      to: '/layanan',
      icon: 'branches',
      label: 'Program kerja',
      title: 'Dekat dengan Warga',
      description: `Jelajahi ${services.length} program kerja ${organization.shortName}.`,
      link: 'Jelajahi program',
    },
    {
      to: '/amal-usaha',
      icon: 'building',
      label: 'Amal usaha',
      title: 'Pengabdian untuk Umat',
      description: focus.map((item) => item.title).join(', ') || 'Informasi unit amal usaha.',
      link: 'Lihat amal usaha',
    },
  ]
}

export function Home({ news, events, documents }) {
  const { organization, leadership, services, focus } = useProfile()
  const metrics = [
    [services.filter(({ group }) => group === 'Majelis').length, 'Majelis', 'Bidang kerja persyarikatan'],
    [services.filter(({ group }) => group === 'Lembaga').length, 'Lembaga', 'Pelayanan dan pemberdayaan'],
    [organization.founded.slice(0, 4), 'Tahun peresmian', formatDate(organization.founded)],
    [news.length, 'Berita terbit', 'Kabar kegiatan persyarikatan'],
  ]
  const nextEvents = events
    .filter((event) => event.date >= todayDate())
    .toSorted((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3)
  return (
    <>
      <PageMeta
        title="Beranda"
        description={`Profil, program kerja, berita, dan agenda ${organization.name}, ${organization.location}.`}
      />
      <section className="bg-paper">
        <div className="shell section-space grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14 xl:gap-[72px]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#e1e8fd] px-3 py-1.5 text-[10px] font-bold tracking-wider text-navy uppercase sm:mb-6">
              <span className="size-2 shrink-0 rounded-full bg-green" /> Portal persyarikatan · {organization.regency}
            </div>
            <h1 className="max-w-xl text-[2rem] leading-[1.13] font-extrabold tracking-[-0.045em] sm:text-[2.75rem] xl:text-[3.15rem]">
              Dari {organization.village},{' '}
              <em className="identity-text not-italic">{organization.tagline}</em>
            </h1>
            <p className="mt-5 max-w-[35rem] text-sm leading-[1.85] text-muted">
              {organization.introduction}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5 sm:gap-3">
              <Action to="/profil" icon="arrow">
                Jelajahi Profil
              </Action>
              <Action to="/pimpinan" variant="outline" icon="branches">
                Struktur Organisasi
              </Action>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted sm:mt-7">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="location" className="size-4 text-green" />
                {organization.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="people" className="size-4 text-green" />
                {organization.period}
              </span>
            </div>
          </div>
          <div className="grid gap-4">
            <figure className="grid content-center gap-3 overflow-hidden rounded-2xl border border-line bg-linear-to-b from-white from-35% to-[#eaf1fc] py-6 text-center shadow-card sm:gap-4 sm:py-8">
              <img
                src={logoPrm}
                alt={`Logo ${organization.shortName}`}
                width="1254"
                height="1254"
                fetchPriority="high"
                className="block aspect-[3] w-full object-cover object-[50%_51%] mix-blend-multiply"
              />
              <figcaption className="px-3">
                <span className="flex items-center justify-center gap-3 text-xs font-extrabold tracking-[0.16em] text-green uppercase before:h-px before:w-8 before:bg-green/40 after:h-px after:w-8 after:bg-green/40 sm:text-sm">
                  {organization.shortName}
                </span>
              </figcaption>
            </figure>
            <dl className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
              {metrics.map(([count, label, hint], i) => (
                <div key={label} className="panel grid content-start gap-1 px-3 py-3.5 sm:px-4 sm:py-4">
                  <dt className="row-start-2 text-[10px] font-extrabold tracking-wider uppercase sm:text-[11px]">
                    {label}
                  </dt>
                  <dd
                    className={`row-start-1 text-2xl leading-none font-extrabold tracking-tight sm:text-[32px] ${i % 2 ? 'text-green' : 'text-navy'}`}
                  >
                    {count}
                  </dd>
                  <dd className="row-start-3 text-[11px] text-muted">{hint}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
      <section className="section-space bg-tint">
        <div className="shell">
          <SectionTitle
            eyebrow="Sekilas profil persyarikatan"
            title={`Mengenal gerak Muhammadiyah ${organization.village}.`}
            description={`Kenali organisasi dan bidang pengabdiannya di Desa ${organization.village}.`}
          >
            <Action to="/profil" variant="soft" icon="arrow">
              Profil organisasi
            </Action>
          </SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {exploreLinks(organization, services, focus).map((item, i) => (
              <Link
                to={item.to}
                key={item.to}
                className="panel flex flex-col items-start gap-2.5 p-5 transition hover:-translate-y-0.5 hover:border-navy/35 sm:p-6"
              >
                <IconTile name={item.icon} green={i % 2 === 1} />
                <span className="mt-1 text-[10px] font-semibold tracking-wide text-muted uppercase">
                  {item.label}
                </span>
                <h3 className="text-base">{item.title}</h3>
                <p className="text-xs leading-relaxed text-muted">{item.description}</p>
                <span className="text-action mt-auto pt-2">
                  {item.link}
                  <Icon />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="shell section-space">
        <SectionTitle eyebrow="Penggerak persyarikatan" title="Kepemimpinan dan kepengurusan">
          <Action to="/pimpinan" variant="soft" icon="arrow">
            Lihat struktur
          </Action>
        </SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          {leadership.filter((leader) => leader.featured).map((leader) => (
            <LeaderCard key={leader.id} leader={leader} primary={leader.section === 'chair'} />
          ))}
        </div>
      </section>
      <section className="section-space bg-tint">
        <div className="shell">
          <SectionTitle eyebrow="Pengabdian di tengah masyarakat" title={`Program kerja ${organization.shortName}`}>
            <Action to="/layanan" variant="soft" icon="arrow">
              Semua program
            </Action>
          </SectionTitle>
          <div className={grid}>
            {services.filter((service) => service.featured).map((service) => (
              <ProgramCard key={service.slug} service={service} />
            ))}
          </div>
        </div>
      </section>
      <section className="section-space bg-paper">
        <div className="shell">
          <SectionTitle eyebrow="Warta persyarikatan" title={`Warta ${organization.shortName} dan agenda kegiatan`}>
            <Action to="/berita" variant="soft" icon="arrow">
              Semua berita
            </Action>
          </SectionTitle>
          <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm">
                <Icon name="news" className="size-5 text-navy" />
                Kabar persyarikatan terbaru
              </h3>
              <div className="grid gap-3">
                {news.length ? (
                  news.slice(0, 3).map((article) => <NewsCard key={article.id} article={article} compact />)
                ) : (
                  <Empty title="Belum ada berita terbit">
                    Kabar kegiatan akan muncul setelah diterbitkan.
                  </Empty>
                )}
              </div>
            </div>
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm">
                <Icon name="calendar" className="size-5 text-navy" />
                Agenda mendatang
              </h3>
              <div className="grid gap-3">
                {nextEvents.length ? (
                  nextEvents.map((event) => <EventCard key={event.id} event={event} />)
                ) : (
                  <Empty icon="calendar" title="Belum ada agenda bertanggal">
                    Jadwal pengajian rutin dan arsip dapat dilihat di halaman agenda.
                  </Empty>
                )}
              </div>
              <Action to="/agenda" icon="arrow" className="mt-3 w-full justify-between">
                Lihat agenda dan arsip
              </Action>
            </div>
          </div>
        </div>
      </section>
      <section className="shell section-space">
        <div className="grid items-center gap-6 rounded-xl border-t-4 border-green bg-tint p-5 sm:p-8 lg:grid-cols-[1.5fr_1fr] lg:p-10">
          <div>
            <p className="eyebrow mb-2">Pusat dokumen dan informasi</p>
            <h2 className="text-2xl leading-tight sm:text-3xl">Dokumen publik dan layanan kontak</h2>
            <p className="mt-3 text-sm text-muted">
              Unduh ringkasan profil atau lihat informasi sekretariat {organization.shortName}.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Action to="/unduhan" icon="download">
                Pusat unduhan
              </Action>
              <Action to="/kontak" variant="outline" icon="mail">
                Hubungi kami
              </Action>
            </div>
          </div>
          <div className="panel flex items-center gap-4 p-5">
            <IconTile name="download" />
            <div>
              <strong className="block text-3xl text-navy">{documents.length}</strong>
              <p className="text-xs font-semibold text-muted">Dokumen tersedia</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export function Profile() {
  const { organization, leadership } = useProfile()
  return (
    <>
      <PageHeading
        title="Profil Organisasi"
        eyebrow="Mengenal persyarikatan"
        description={`Sejarah, visi dan misi, serta kepengurusan Muhammadiyah di Desa ${organization.village}.`}
      />
      <section className="shell section-space grid items-start gap-7 lg:grid-cols-[230px_1fr] lg:gap-12">
        <nav
          aria-label="Bagian profil"
          className="grid gap-1 rounded-xl border border-line bg-tint p-4 lg:sticky lg:top-24"
        >
          <span className="eyebrow px-2 pb-1">Dalam halaman ini</span>
          {['Tentang', 'Sejarah', 'Visi', 'Misi', 'Pengurus'].map((label) => (
            <a
              key={label}
              href={`#${label.toLowerCase()}`}
              className="rounded-lg px-2 py-2 text-xs font-semibold text-navy hover:bg-chip"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="prose-local min-w-0">
          <section id="tentang">
            <h2>{organization.name}</h2>
            <p>{organization.about}</p>
          </section>
          <section id="sejarah">
            <h2>Sejarah</h2>
            <p>{organization.history}</p>
          </section>
          <section id="visi">
            <h2>Visi</h2>
            <p>{organization.vision}</p>
          </section>
          <section id="misi">
            <h2>Misi</h2>
            <ol>
              {organization.mission.map((mission) => (
                <li key={mission}>{mission}</li>
              ))}
            </ol>
          </section>
          <section id="pengurus">
            <h2>Susunan pengurus</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {leadership.map((leader) => (
                <LeaderCard key={leader.id} leader={leader} primary={leader.section === 'chair'} />
              ))}
            </div>
            <Action to="/pimpinan" variant="soft" icon="branches" className="mt-4">
              Lihat struktur lengkap
            </Action>
          </section>
        </div>
      </section>
    </>
  )
}

export function Leaders() {
  const { organization, leadership, services } = useProfile()
  return (
    <>
      <PageHeading
        title="Struktur Organisasi"
        eyebrow="Kepengurusan"
        description={`Susunan pimpinan, majelis, dan lembaga ${organization.shortName} pada periode ${organization.period}.`}
      />
      <section className={pageBody}>
        <div className="shell">
          <div className="panel grid justify-items-center p-4 sm:p-8">
            <div className="w-full max-w-lg">
              {leadership.filter((leader) => leader.section === 'chair').map((leader) => (
                <LeaderCard key={leader.id} leader={leader} primary />
              ))}
            </div>
            <div className="h-6 w-px bg-slate-300" aria-hidden="true" />
            <div className="grid w-full max-w-4xl gap-3 sm:grid-cols-2">
              {leadership.filter((leader) => leader.section === 'deputy').map((leader) => (
                <LeaderCard key={leader.id} leader={leader} />
              ))}
            </div>
            <div className="h-6 w-px bg-slate-300" aria-hidden="true" />
            <div className="grid w-full max-w-4xl gap-3 sm:grid-cols-2">
              {[
                ['Kesekretariatan', 'secretariat'],
                ['Kebendaharaan', 'treasury'],
              ].map(([label, section]) => (
                <section key={label} className="grid content-start gap-2 rounded-lg bg-tint p-3">
                  <h2 className="mb-1 text-center text-sm text-navy">{label}</h2>
                  {leadership.filter((leader) => leader.section === section).map((leader) => (
                    <LeaderCard key={leader.id} leader={leader} />
                  ))}
                </section>
              ))}
            </div>
          </div>
          <h2 className="mt-10 mb-4 text-2xl">Penasihat</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {leadership.filter((leader) => leader.section === 'advisor').map((leader) => (
              <LeaderCard key={leader.id} leader={leader} />
            ))}
          </div>
          <h2 className="mt-10 mb-4 text-2xl">Majelis dan lembaga</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {services.map((service) => (
              <details key={service.slug} className="panel p-4">
                <summary className="font-bold text-navy">
                  {service.group} {service.name}
                </summary>
                <dl className="mt-4 grid gap-3 text-sm">
                  <div>
                    <dt className="eyebrow">Ketua</dt>
                    <dd>{service.chair}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow">Sekretaris</dt>
                    <dd>{service.secretary}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow">Anggota</dt>
                    <dd>{service.members.join(', ')}</dd>
                  </div>
                </dl>
                <Link className="text-action mt-3" to={`/layanan/${service.slug}`}>
                  Lihat program <Icon />
                </Link>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function Branch() {
  const { organization } = useProfile()
  return (
    <>
      <PageHeading
        title="Ranting Muhammadiyah"
        eyebrow="Basis persyarikatan"
        description={`Informasi ranting dan sekretariat Muhammadiyah di Desa ${organization.village}.`}
      />
      <section className={pageBody}>
        <div className="shell">
          <article className="panel max-w-3xl p-5 sm:p-8">
            <IconTile name="branches" />
            <h2 className="mt-4 text-2xl">{organization.name}</h2>
            <p className="mt-3 text-muted">{organization.about}</p>
            <dl className="mt-5 grid gap-4 rounded-lg bg-tint p-4 sm:grid-cols-2">
              <div>
                <dt className="eyebrow">Sekretariat</dt>
                <dd>{organization.address}</dd>
              </div>
              <div>
                <dt className="eyebrow">Surat keputusan peresmian</dt>
                <dd>
                  {organization.decree}
                  <br />
                  {formatDate(organization.founded)}
                </dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <Action to="/pimpinan" icon="branches">
                Lihat pengurus
              </Action>
              <Action to="/kontak" variant="outline" icon="location">
                Informasi kontak
              </Action>
            </div>
          </article>
        </div>
      </section>
    </>
  )
}

export function Programs() {
  const { organization, services, priorities } = useProfile()
  const [params, setParams] = useSearchParams()
  const group = params.get('bidang')
  const filtered = services.filter(
    (service) => !['Majelis', 'Lembaga'].includes(group) || service.group === group,
  )
  return (
    <>
      <PageHeading
        title="Program Kerja"
        eyebrow="Layanan dan pengabdian"
        description={`Program kerja majelis dan lembaga ${organization.shortName}.`}
      />
      <section className={pageBody}>
        <div className="shell">
          <div className="panel mb-7 p-5 sm:p-6">
            <h2 className="text-xl">Prioritas ranting</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-muted">
              {priorities.map((priority) => (
                <li key={priority}>{priority}</li>
              ))}
            </ol>
          </div>
          <div
            role="group"
            aria-label="Filter program"
            className="mb-5 flex flex-wrap gap-2 rounded-xl border border-line bg-tint p-3"
          >
            {['Semua', 'Majelis', 'Lembaga'].map((filter) => {
              const selected = filter === 'Semua' ? filtered.length === services.length : group === filter
              return (
                <Action
                  key={filter}
                  variant={selected ? 'primary' : 'outline'}
                  aria-pressed={selected}
                  onClick={() => setParams(filter === 'Semua' ? {} : { bidang: filter })}
                >
                  {filter}
                </Action>
              )
            })}
          </div>
          <div className={grid}>
            {filtered.map((service) => (
              <ProgramCard key={service.slug} service={service} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function ProgramDetail() {
  const { services } = useProfile()
  const { slug } = useParams()
  const service = services.find((item) => item.slug === slug)
  if (!service) return <NotFound />
  return (
    <>
      <PageHeading
        title={service.name}
        eyebrow={service.group}
        description={service.summary}
        parent={{ to: '/layanan', label: 'Program kerja' }}
      />
      <section className={pageBody}>
        <div className="shell grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
          <article className="panel p-5 sm:p-8">
            <IconTile name={service.icon} />
            <h2 className="mt-4 text-2xl">Rencana kegiatan</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-muted">
              {service.activities.map((activity) => (
                <li key={activity}>{activity}</li>
              ))}
            </ol>
            <Action to="/layanan" variant="soft" icon="arrow" className="mt-6">
              Semua program
            </Action>
          </article>
          <aside className="panel p-5 sm:p-6">
            <h2 className="text-xl">Pengurus {service.group.toLowerCase()}</h2>
            <dl className="mt-4 grid gap-3">
              <div>
                <dt className="eyebrow">Ketua</dt>
                <dd>{service.chair}</dd>
              </div>
              <div>
                <dt className="eyebrow">Sekretaris</dt>
                <dd>{service.secretary}</dd>
              </div>
              <div>
                <dt className="eyebrow">Anggota</dt>
                <dd>{service.members.join(', ')}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </>
  )
}

export function Enterprises() {
  const { organization, focus, enterprises } = useProfile()
  return (
    <>
      <PageHeading
        title="Amal Usaha"
        eyebrow="Pengabdian di tengah masyarakat"
        description={`Pengembangan amal usaha Muhammadiyah di lingkungan ${organization.shortName}.`}
      />
      <section className={pageBody}>
        <div className="shell grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
          {focus.map((item) => (
            <article key={item.title} className="panel p-5 sm:p-7">
              <IconTile name="building" green />
              <h2 className="mt-4 text-xl">{item.title}</h2>
              <p className="mt-2 text-muted">{item.description}</p>
              {item.slug && (
                <Action to={`/layanan/${item.slug}`} variant="soft" icon="arrow" className="mt-5">
                  Lihat program pengembangan
                </Action>
              )}
            </article>
          ))}
          {enterprises.length ? enterprises.map((unit) => (
            <article key={unit.id} className="panel p-5 sm:p-7">
              <h2 className="text-xl">{unit.name}</h2>
              <p className="mt-2 text-muted">{unit.description}</p>
            </article>
          )) : (
            <Empty icon="building" title="Daftar unit amal usaha belum tersedia">
              Informasi unit akan ditampilkan setelah terdata.
            </Empty>
          )}
        </div>
      </section>
    </>
  )
}

const pageSize = 6

export function News({ news }) {
  const { organization } = useProfile()
  const [params, setParams] = useSearchParams()
  const term = params.get('q') || ''
  const newsFiltered = news.filter((item) =>
    `${item.title} ${item.summary} ${item.body}`
      .toLocaleLowerCase('id')
      .includes(term.toLocaleLowerCase('id')),
  )
  const pageCount = Math.max(1, Math.ceil(newsFiltered.length / pageSize))
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(params.get('page'), 10) || 1))
  const pageItems = newsFiltered.slice((page - 1) * pageSize, page * pageSize)

  function pageLink(number) {
    const next = new URLSearchParams()
    if (term) next.set('q', term)
    next.set('page', number)
    return `?${next}`
  }

  return (
    <>
      <PageHeading
        title="Berita"
        eyebrow="Warta persyarikatan"
        description={`Kabar kegiatan dan pengabdian ${organization.shortName}.`}
      />
      <section className={pageBody}>
        <div className="shell">
          <form
            className="mb-5 grid items-end gap-2.5 rounded-xl border border-line bg-tint p-4 min-[480px]:grid-cols-[1fr_auto_auto] sm:p-5"
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              const query = new FormData(event.currentTarget).get('q').trim()
              setParams(query ? { q: query } : {})
            }}
          >
            <Field
              key={term}
              label="Cari berita"
              name="q"
              type="search"
              defaultValue={term}
              placeholder="Masukkan kata kunci"
            />
            <Action type="submit" icon="search">
              Cari
            </Action>
            {term && (
              <Action to="/berita" variant="outline">
                Reset
              </Action>
            )}
          </form>
          <p className="mb-4 text-xs font-semibold text-muted" aria-live="polite">
            {newsFiltered.length} berita{term && <> untuk “{term}”</>}
          </p>
          {pageItems.length ? (
            <div className={grid}>
              {pageItems.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <Empty
              title={term ? 'Berita tidak ditemukan' : 'Belum ada berita terbit'}
              icon={term ? 'search' : 'news'}
            >
              {term ? 'Coba kata kunci lain.' : 'Kabar kegiatan akan muncul setelah diterbitkan.'}
            </Empty>
          )}
          {pageCount > 1 && (
            <nav
              aria-label="Halaman berita"
              className="mt-6 flex flex-wrap items-center justify-center gap-3"
            >
              {page > 1 && (
                <Action variant="soft" to={pageLink(page - 1)}>
                  Sebelumnya
                </Action>
              )}
              <span className="text-xs font-semibold" aria-live="polite">
                Halaman {page} dari {pageCount}
              </span>
              {page < pageCount && (
                <Action variant="soft" to={pageLink(page + 1)}>
                  Berikutnya
                </Action>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  )
}

export function NewsDetail({ news }) {
  const { slug } = useParams()
  const article = news.find((item) => item.slug === slug)
  if (!article) return <NotFound />
  const related = news.filter((item) => item.slug !== slug).slice(0, 3)
  return (
    <>
      <PageHeading
        title={article.title}
        eyebrow="Warta persyarikatan"
        description={article.summary}
        parent={{ to: '/berita', label: 'Berita' }}
      />
      <section className={pageBody}>
        <div className="shell">
          <article className="panel mx-auto max-w-[50rem] p-5 sm:p-8">
            <time dateTime={article.date} className="text-xs font-semibold text-muted">
              {formatDate(article.date)}
            </time>
            {article.image && (
              <img
                src={article.image}
                alt={article.imageAlt || ''}
                className="mt-4 max-h-[28rem] w-full rounded-lg object-contain"
              />
            )}
            <div className="mt-4 text-sm leading-7 wrap-anywhere whitespace-pre-wrap">{article.body}</div>
          </article>
          {related.length > 0 && (
            <div className="mt-10">
              <SectionTitle title="Berita lainnya" />
              <div className={grid}>
                {related.map((item) => (
                  <NewsCard key={item.id} article={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export function Agenda({ events }) {
  const { organization, recurring } = useProfile()
  const today = todayDate()
  const upcoming = events
    .filter((event) => event.date >= today)
    .toSorted((a, b) => a.date.localeCompare(b.date))
  const past = events.filter((event) => event.date < today).sort((a, b) =>
    b.date.localeCompare(a.date),
  )
  return (
    <>
      <PageHeading
        title="Agenda Kegiatan"
        eyebrow="Kegiatan persyarikatan"
        description={`Lihat agenda mendatang, jadwal rutin, dan kegiatan ${organization.shortName} yang telah terlaksana.`}
      />
      <section className={pageBody}>
        <div className="shell grid gap-10">
          <section id="mendatang">
            <SectionTitle title="Agenda mendatang" />
            <div className="grid gap-3">
              {upcoming.length ? (
                upcoming.map((event) => <EventCard key={event.id} event={event} />)
              ) : (
                <Empty icon="calendar" title="Belum ada agenda bertanggal">
                  Jadwal baru akan ditampilkan setelah dikonfirmasi.
                </Empty>
              )}
            </div>
          </section>
          <section id="rutin">
            <SectionTitle title="Jadwal rutin" />
            <div className="grid gap-3 sm:grid-cols-2">
              {recurring.map((item) => (
                <article className="panel flex items-start gap-3 p-4 sm:p-5" key={item.id}>
                  <IconTile name="calendar" green />
                  <div>
                    <h3 className="text-base">{item.title}</h3>
                    <p className="mt-1 text-xs text-muted">{item.schedule}</p>
                    <Link to={`/layanan/${item.slug}`} className="text-action mt-2">
                      Lihat program <Icon />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section id="arsip">
            <SectionTitle title="Sudah terlaksana" />
            <div className="grid gap-3">
              {past.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </section>
        </div>
      </section>
    </>
  )
}

export function Documents({ documents }) {
  return (
    <>
      <PageHeading
        title="Pusat Unduhan"
        eyebrow="Dokumen publik"
        description="Ringkasan profil dan dokumen publik yang tersedia untuk warga."
      />
      <section className={pageBody}>
        <div className="shell grid gap-3">
          {documents.map((doc) => (
            <article
              className="panel flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6"
              key={doc.id}
            >
              <div className="flex min-w-0 items-start gap-3 sm:items-center">
                <IconTile name="download" />
                <div className="min-w-0 wrap-anywhere">
                  <h2 className="text-base">{doc.title}</h2>
                  <p className="mt-1 text-xs text-muted">{doc.description}</p>
                </div>
              </div>
              <Action href={doc.url} download={doc.filename} variant="soft" icon="download">
                Unduh berkas
              </Action>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

export function Contact({ addMessage }) {
  const { organization } = useProfile()
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState('')
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]))
    const issues = {}
    if (values.name.length < 2) issues.name = 'Isi nama dengan minimal 2 karakter.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) issues.email = 'Masukkan alamat email yang valid.'
    if (values.subject.length < 3) issues.subject = 'Isi subjek dengan minimal 3 karakter.'
    if (values.body.length < 10) issues.body = 'Tulis pesan dengan minimal 10 karakter.'
    setErrors(issues)
    setFeedback('')
    const firstInvalid = Object.keys(issues)[0]
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid)?.focus()
      return
    }
    try {
      await addMessage(values)
      form.reset()
      setFeedback('Pesan terkirim ke pengurus.')
    } catch {
      setErrors({
        storage: 'Pesan belum tersimpan. Periksa koneksi server.',
      })
    }
  }
  return (
    <>
      <PageHeading
        title="Kontak"
        eyebrow="Hubungi kami"
        description={`Informasi sekretariat dan formulir kontak ${organization.shortName}.`}
      />
      <section className="shell section-space">
        <div className="grid items-start gap-5 rounded-xl bg-tint p-3 min-[480px]:p-5 lg:grid-cols-[1.25fr_1fr] lg:p-8">
          <form noValidate onSubmit={submit} className="panel grid gap-4 p-4 sm:p-6">
            <div>
              <h2 className="text-xl">Kirim pesan</h2>
              <p className="mt-1 text-xs text-muted">
                Pesan akan diteruskan kepada pengurus.
              </p>
            </div>
            {feedback && (
              <p role="status" className="rounded-lg bg-green-50 p-3 text-xs font-semibold text-green">
                {feedback}
              </p>
            )}
            {errors.storage && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
                {errors.storage}
              </p>
            )}
            <Field
              name="name"
              label="Nama lengkap"
              autoComplete="name"
              required
              maxLength={100}
              error={errors.name}
            />
            <Field
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              required
              maxLength={180}
              error={errors.email}
            />
            <Field name="subject" label="Subjek" required maxLength={120} error={errors.subject} />
            <Field name="body" label="Pesan" multiline required maxLength={1500} error={errors.body} />
            <Action type="submit" className="justify-self-start" icon="mail">
              Kirim pesan
            </Action>
          </form>
          <aside className="panel p-4 sm:p-6">
            <IconTile name="location" green />
            <h2 className="mt-3 text-xl">Sekretariat {organization.shortName}</h2>
            <address className="mt-3 text-sm text-muted not-italic">{organization.address}</address>
            {organization.phone && <p>{organization.phone}</p>}
            {organization.email && <p>{organization.email}</p>}
            <div className="mt-5 rounded-lg bg-tint p-3 text-xs text-muted">
              <strong className="block text-ink">Jam layanan</strong>{organization.hours || 'Informasi jam layanan belum tersedia.'}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}

export function NotFound() {
  return (
    <section className="shell section-space grid justify-items-center text-center">
      <PageMeta title="Halaman tidak ditemukan" description="Halaman yang Anda cari tidak tersedia." />
      <p className="identity-text text-7xl leading-none font-extrabold sm:text-8xl">404</p>
      <h1 className="mt-5 text-3xl">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-muted">Halaman mungkin sudah dipindahkan atau belum tersedia.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Action to="/" icon="arrow">
          Kembali ke beranda
        </Action>
        <Action to="/berita" variant="outline">
          Jelajahi berita
        </Action>
      </div>
    </section>
  )
}
