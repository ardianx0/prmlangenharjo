import { useEffect, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router'
import { useProfile } from './profile'
import HomeGallery from './HomeGallery'
import { Action, ContentStatus, Empty, Field, Icon, IconTile, PageHeading, PageMeta, SectionTitle } from './ui'
import { formatDate, splitEvents } from './dates'
import { publicRequest } from './api'

const grid = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
const pageBody = 'section-space bg-paper'

function LeaderCard({ leader, primary = false }) {
  const { organization } = useProfile()
  return (
    <article
      className={`flex min-w-0 items-start gap-4 rounded-xl border border-line p-5 sm:p-6 ${primary ? 'bg-chip' : 'bg-white'}`}
    >
      {leader.photo ? <img src={leader.photo} alt="" className="size-12 shrink-0 rounded-full object-cover" /> : <span
        className={`grid size-12 shrink-0 place-items-center rounded-full text-white ${primary ? 'bg-green' : 'bg-navy'}`}
      >
        <Icon name="person" className="size-5" />
      </span>}
      <div>
        <p className="eyebrow mb-1">{leader.role}</p>
        <h3 className="text-base">{leader.name}</h3>
        <p className="mt-1 text-xs text-muted">Periode {leader.period || organization.period}</p>
        {leader.note && <p className="mt-1 text-xs text-muted">{leader.note}</p>}
      </div>
    </article>
  )
}

function ProgramCard({ service }) {
  return (
    <article className="panel flex flex-col items-start p-6">
      {service.image ? (
        <img src={service.image} alt="" loading="lazy" className="aspect-video w-full rounded-lg object-cover" />
      ) : <IconTile name={service.icon} green={service.group === 'Lembaga'} />}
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

function NewsMeta({ article }) {
  const year = article.archiveYear
  const archiveDate = year && article.date.startsWith(`${year}-`) ? article.date : null
  const label = archiveDate ? formatDate(archiveDate) : year || formatDate(article.date)
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs font-semibold text-muted">
      <time dateTime={archiveDate || (year ? String(year) : article.date)}>
        {year ? `Arsip ${label}` : label}
      </time>
      {article.byline && <span>Oleh {article.byline}</span>}
    </div>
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
        <NewsMeta article={article} />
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
        {event.startTime && <p className="mt-1 text-xs text-muted">{event.startTime} WIB</p>}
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
      icon: 'branches',
      label: 'Struktur organisasi',
      title: 'Amanah Kepemimpinan',
      description: `Susunan pengurus, majelis, dan lembaga pada periode ${organization.period}.`,
      link: 'Lihat struktur',
    },
    {
      to: '/layanan',
      icon: 'clipboard',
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

export function Home({ news, agenda }) {
  const { organization, leadership, services, focus, heroNews } = useProfile()
  const metrics = [
    [services.filter(({ group }) => group === 'Majelis').length, 'Majelis', 'Bidang kerja persyarikatan'],
    [services.filter(({ group }) => group === 'Lembaga').length, 'Lembaga', 'Pelayanan dan pemberdayaan'],
    [organization.founded.slice(0, 4), 'Tahun peresmian', formatDate(organization.founded)],
  ]
  const numbers = Array.isArray(organization.metrics) && organization.metrics.length === 3
    ? organization.metrics.map(({ value, label }) => [value, label])
    : metrics
  const articles = news.data?.results
  const nextEvents = splitEvents(agenda.data || []).upcoming.slice(0, 3)
  return (
    <div className="home-page">
      <PageMeta
        title="Beranda"
        description={`Profil, program kerja, berita, dan agenda ${organization.name}, ${organization.location}.`}
      />
      <section className="bg-paper">
        <div className="shell section-space grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14 xl:gap-[72px]">
          <div>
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
              <Link to="/kontak" className="inline-flex items-center gap-1.5 hover:text-green hover:underline">
                <Icon name="location" className="size-4 text-green" />
                {organization.location}
              </Link>
              <span className="inline-flex items-center gap-1.5">
                <Icon name="people" className="size-4 text-green" />
                {organization.period}
              </span>
            </div>
          </div>
          <div className="grid gap-4">
            <HomeGallery organization={organization} heroNews={heroNews} />
            <dl className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
              {numbers.map(([count, label, hint], i) => (
                <div key={label} className="panel grid content-start gap-1 px-3 py-3.5 sm:px-4 sm:py-4">
                  <dt className="row-start-2 text-[10px] font-extrabold tracking-wider uppercase sm:text-[11px]">
                    {label}
                  </dt>
                  <dd
                    className={`row-start-1 text-2xl leading-none font-extrabold tracking-tight sm:text-[32px] ${i % 2 ? 'text-green' : 'text-navy'}`}
                  >
                    {count}
                  </dd>
                  {hint && <dd className="row-start-3 text-[11px] text-muted">{hint}</dd>}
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
                className="panel flex flex-col items-start gap-2.5 p-5 sm:p-6"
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
            {services.filter((service) => service.featured).slice(0, 3).map((service) => (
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
                {!articles ? (
                  <ContentStatus label="berita terbaru" {...news} />
                ) : articles.length ? (
                  articles.slice(0, 3).map((article) => <NewsCard key={article.id} article={article} compact />)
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
                {!agenda.data ? (
                  <ContentStatus label="agenda" {...agenda} />
                ) : nextEvents.length ? (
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
        <div className="rounded-xl border-t-4 border-green bg-tint p-5 sm:p-8 lg:p-10">
          <p className="eyebrow mb-2">Pusat dokumen dan informasi</p>
          <h2 className="text-2xl leading-tight sm:text-3xl">Dokumen publik dan layanan kontak</h2>
          <p className="mt-3 text-sm text-muted">
            Unduh dokumen publik atau lihat informasi sekretariat {organization.shortName}.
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
      </section>
    </div>
  )
}

export function Profile() {
  const { organization, leadership } = useProfile()
  const { hash } = useLocation()
  const sections = [
    ['tentang', 'Tentang', 'building'], ['sejarah', 'Sejarah', 'calendar'], ['visi', 'Visi', 'book'],
    ['misi', 'Misi', 'shield'], ['pengurus', 'Pengurus', 'people'],
  ]
  const active = sections.find(([id]) => hash === `#${id}`)?.[0] || 'tentang'
  const card = 'panel scroll-mt-14 p-5 sm:p-8 lg:scroll-mt-0'
  return (
    <>
      <PageHeading
        title="Profil Organisasi"
        eyebrow="Mengenal persyarikatan"
        description={`Sejarah, visi dan misi, serta kepengurusan Muhammadiyah di Desa ${organization.village}.`}
      />
      <div className="bg-paper">
        <div className="shell section-space grid items-start gap-5 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8 xl:gap-12">
          <nav
            aria-label="Bagian profil"
            className="panel sticky top-[4.75rem] z-20 flex min-w-0 gap-1 overflow-x-auto p-1.5 lg:top-24 lg:grid lg:p-2"
          >
            {sections.map(([id, label, icon]) => (
              <Link
                key={id}
                to={`#${id}`}
                state={{ smoothAnchor: true }}
                aria-current={active === id ? 'location' : undefined}
                className="inline-flex min-h-11 flex-1 shrink-0 items-center justify-center gap-2 rounded-lg px-2 text-xs font-bold text-navy transition-colors hover:bg-tint focus-visible:outline-offset-[-2px] aria-[current=location]:bg-navy aria-[current=location]:text-white sm:px-3 lg:justify-start lg:text-sm"
              >
                <Icon name={icon} className="hidden size-4 sm:block" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="grid min-w-0 gap-5 sm:gap-6">
            <section id="tentang" className={card}>
              <h2 className="text-2xl text-navy sm:text-3xl">{organization.name}</h2>
              <p className="mt-4 max-w-prose text-base leading-8 text-muted">{organization.about}</p>
            </section>
            <section id="sejarah" className={card}>
              <h2 className="text-2xl text-navy">Sejarah</h2>
              <p className="mt-4 max-w-prose text-base leading-8 text-muted">{organization.history}</p>
            </section>
            <section id="visi" className="identity scroll-mt-14 rounded-xl p-5 text-white sm:p-8 lg:scroll-mt-0">
              <h2 className="text-xl sm:text-2xl">Visi</h2>
              <p className="mt-3 max-w-[34ch] text-xl leading-snug font-semibold text-balance sm:text-[28px]">{organization.vision}</p>
            </section>
            <section id="misi" className={card}>
              <h2 className="text-2xl text-navy">Misi</h2>
              <ol className="mt-4 list-decimal divide-y divide-line pl-6 text-base leading-7 text-muted marker:font-bold marker:text-green">
                {organization.mission.map((mission) => (
                  <li key={mission} className="py-3 pl-2 first:pt-0 last:pb-0">{mission}</li>
                ))}
              </ol>
            </section>
            <section id="pengurus" className={card}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl text-navy">Susunan pengurus</h2>
                <Action to="/pimpinan" variant="soft" icon="branches">
                  Lihat struktur lengkap
                </Action>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {leadership.map((leader) => (
                  <LeaderCard key={leader.id} leader={leader} primary={leader.section === 'chair'} />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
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
          <div className="grid gap-3">
            {services.map((service) => (
              <details key={service.slug} className="panel group open:border-navy/25">
                <summary className="flex list-none items-center gap-3 rounded-xl px-4 py-3 text-navy hover:bg-tint group-open:rounded-b-none group-open:bg-tint sm:px-5 [&::-webkit-details-marker]:hidden">
                  <IconTile name={service.icon} green={service.group === 'Lembaga'} />
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    <span className="eyebrow">{service.group}</span>
                    <span className="block text-base font-bold leading-snug">{service.name}</span>
                  </span>
                  <Icon name="chevronDown" className="size-5 group-open:rotate-180 motion-safe:transition-transform" />
                </summary>
                <div className="border-t border-line px-4 py-4 sm:px-5">
                  <dl className="grid gap-3 text-sm wrap-anywhere sm:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr]">
                    <div>
                      <dt className="eyebrow">Ketua</dt>
                      <dd>{service.chair || 'Belum dicantumkan'}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow">Sekretaris</dt>
                      <dd>{service.secretary || 'Belum dicantumkan'}</dd>
                    </div>
                    <div className="sm:col-span-2 lg:col-span-1">
                      <dt className="eyebrow">Anggota</dt>
                      <dd>{service.members.join(', ') || 'Belum dicantumkan'}</dd>
                    </div>
                  </dl>
                  <Link className="text-action mt-3" to={`/layanan/${service.slug}`}>
                    Lihat program <Icon />
                  </Link>
                </div>
              </details>
            ))}
          </div>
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
            {service.image && <img src={service.image} alt="" className="mt-4 w-full rounded-lg" />}
            {service.description && <p className="mt-4 text-muted">{service.description}</p>}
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
  const mosqueAddress = enterprises.find((unit) => unit.name.toUpperCase() === 'MASJID MAIMUNAH')?.address
  const mosqueMap = 'https://www.google.com/maps/search/?api=1&query=Masjid+Maimunah+Tegalsari+Langenharjo+Sukoharjo&query_place_id=ChIJhQyjtQY-ei4RFkPaoDekmEE'

  return (
    <>
      <PageHeading
        title="Amal Usaha"
        eyebrow="Pengabdian di tengah masyarakat"
        description={`Sekolah dan masjid yang dikelola ${organization.shortName} di Tegalsari.`}
      />
      <section className="bg-paper py-8 sm:py-12" aria-label="Unit amal usaha">
        <div className="shell space-y-6">
          {enterprises.length ? (
            <div className="grid gap-6 md:grid-cols-2">
              {enterprises.map((unit) => (
                <article key={unit.id} className="panel min-w-0 overflow-hidden">
                  {unit.image && (
                    <img
                      src={unit.image}
                      alt={`Tampak depan ${unit.name}`}
                      className="aspect-video w-full bg-chip object-cover"
                    />
                  )}
                  <div className="p-5 sm:p-6">
                    <h2 className="text-lg leading-snug text-navy sm:text-xl">{unit.name}</h2>
                    {unit.address && (
                      <address className="mt-3 not-italic">
                        <a
                          href={unit.address === mosqueAddress
                            ? mosqueMap
                            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(unit.address)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 items-start gap-2 rounded-sm text-sm leading-relaxed text-green underline decoration-green/40 underline-offset-4 hover:decoration-green"
                        >
                          <Icon name="location" className="mt-0.5 size-5" />
                          <span className="text-pretty">{unit.address}</span>
                          <Icon name="external" className="mt-1 size-4" />
                          <span className="sr-only">Buka di Google Maps (tab baru)</span>
                        </a>
                      </address>
                    )}
                    {unit.description && <p className="mt-3 text-muted">{unit.description}</p>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <Empty icon="building" title="Daftar unit amal usaha belum tersedia">
              Informasi unit akan ditampilkan setelah terdata.
            </Empty>
          )}
          {focus.map((item) => (
            <aside key={item.title} className="flex flex-wrap items-center gap-4 rounded-xl bg-tint p-5 sm:p-6">
              <div className="flex-1 basis-md">
                <h2 className="text-lg">{item.title}</h2>
                <p className="mt-1 text-muted">{item.description}</p>
              </div>
              {item.slug && (
                <Action to={`/layanan/${item.slug}`} variant="soft" icon="arrow">
                  Lihat program pengembangan
                </Action>
              )}
            </aside>
          ))}
        </div>
      </section>
    </>
  )
}

const pageSize = 6

function useNewsRequest(path, term = '', page = 1) {
  const key = JSON.stringify([path, term, page])
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!path) return
    let active = true
    const query = path === 'berita' ? { search: term, page } : undefined
    publicRequest(path, query)
      .then((data) => active && setResult({ key, attempt, data }))
      .catch((error) => active && setResult({ key, attempt, error }))
    return () => { active = false }
  }, [path, term, page, key, attempt])
  const current = result?.key === key && result.attempt === attempt ? result : null
  return { current, retry: () => setAttempt((count) => count + 1) }
}

export function News({ news }) {
  const { organization } = useProfile()
  const [params, setParams] = useSearchParams()
  const term = params.get('q') || ''
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)
  const firstPage = !term && page === 1
  const query = useNewsRequest(firstPage ? null : 'berita', term, page)
  const current = firstPage ? (news.data || news.error ? news : null) : query.current
  const retry = firstPage ? news.retry : query.retry
  const pageCount = Math.max(1, Math.ceil((current?.data?.count || 0) / pageSize))
  const pageItems = current?.data?.results || []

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
          {current?.data && <p className="mb-4 text-xs font-semibold text-muted" aria-live="polite">
            {current.data.count} berita{term && <> untuk “{term}”</>}
          </p>}
          {!current ? <p role="status">Memuat berita…</p> : current.error ? (
            <p role="alert" className="panel p-4">
              {current.error.status === 404 && page > 1 ? (
                <>Halaman berita tidak tersedia. <Link className="text-action" to={pageLink(1)}>Kembali ke halaman pertama</Link></>
              ) : <><span>Berita belum bisa dimuat. </span><button className="text-action" onClick={retry}>Coba lagi</button></>}
            </p>
          ) : pageItems.length ? (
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
  const { current, retry } = useNewsRequest(`berita/${encodeURIComponent(slug)}`)
  if (!current) return <p role="status" className="shell py-8">Memuat berita…</p>
  if (current.error?.status === 404) return <NotFound />
  if (current.error) return (
    <p role="alert" className="shell py-8">Berita belum bisa dimuat. <button className="text-action" onClick={retry}>Coba lagi</button></p>
  )
  const article = current.data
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
            <NewsMeta article={article} />
            {article.image && (
              <figure className="mt-4">
                <img src={article.image} alt={article.imageAlt || ''} className="max-h-[28rem] w-full rounded-lg object-contain" />
                {article.imageCredit && <figcaption className="mt-2 text-xs text-muted">Foto · {article.imageCredit}</figcaption>}
              </figure>
            )}
            <div className="mt-4 text-sm leading-7 wrap-anywhere whitespace-pre-wrap">{article.body}</div>
            {article.sourceUrl && <a className="text-action mt-4" href={article.sourceUrl} target="_blank" rel="noreferrer">Baca sumber berita <Icon name="external" /></a>}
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

export function Agenda({ agenda }) {
  const { organization, recurring } = useProfile()
  const { upcoming, past } = splitEvents(agenda.data || [])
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
              {!agenda.data ? (
                <ContentStatus label="agenda" {...agenda} />
              ) : upcoming.length ? (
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

export function Documents({ content }) {
  const documents = content.data
  return (
    <>
      <PageHeading
        title="Pusat Unduhan"
        eyebrow="Dokumen publik"
        description="Dokumen publik yang diunggah pengurus untuk warga."
      />
      <section className={pageBody}>
        <div className="shell grid gap-3">
          {!documents && <ContentStatus label="dokumen" {...content} />}
          {documents?.length === 0 && <Empty icon="download" title="Belum ada dokumen publik" />}
          {documents?.map((doc) => (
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
  const [sending, setSending] = useState(false)
  const mapQuery = encodeURIComponent(organization.address)
  async function submit(event) {
    event.preventDefault()
    if (sending) return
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
    setSending(true)
    try {
      await addMessage(values)
      form.reset()
      setFeedback('Pesan terkirim ke pengurus.')
    } catch (error) {
      const invalid = Object.keys(values).filter((key) => Array.isArray(error.fields?.[key]))
      if (error.status === 400 && invalid.length) {
        setErrors(Object.fromEntries(invalid.map((key) => [key, error.fields[key].join(' ')])))
        form.elements.namedItem(invalid[0])?.focus()
      } else {
        setErrors({ storage: error.status === 429 ? 'Terlalu banyak pesan. Coba lagi nanti.' : 'Pesan belum tersimpan. Periksa koneksi server.' })
      }
    } finally {
      setSending(false)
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
        <div className="grid gap-5 rounded-xl bg-tint p-3 min-[480px]:p-5 lg:grid-cols-[1fr_1.1fr] lg:p-8">
          <aside className="panel flex min-w-0 flex-col p-4 sm:p-6">
            <IconTile name="location" green />
            <h2 className="mt-3 text-xl">Sekretariat {organization.shortName}</h2>
            <address className="mt-3 text-sm text-muted not-italic">{organization.address}</address>
            {organization.phone && <p>{organization.phone}</p>}
            {organization.email && <p>{organization.email}</p>}
            <div className="mt-5 rounded-lg bg-tint p-3 text-xs text-muted">
              <strong className="block text-ink">Jam layanan</strong>{organization.hours || 'Informasi jam layanan belum tersedia.'}
            </div>
            {organization.address && (
              <div className="mt-5 flex grow flex-col items-start">
                <iframe
                  title={`Peta sekretariat ${organization.shortName}`}
                  src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`}
                  className="min-h-64 w-full grow rounded-lg border border-line"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
                <a className="text-action mt-3" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer">
                  Buka di Google Maps <Icon name="external" />
                </a>
              </div>
            )}
          </aside>
          <form noValidate onSubmit={submit} className="panel grid min-w-0 content-start gap-4 p-4 sm:p-6">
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
            <Action type="submit" className="justify-self-start disabled:opacity-60" icon="mail" disabled={sending}>
              {sending ? 'Mengirim…' : 'Kirim pesan'}
            </Action>
          </form>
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
