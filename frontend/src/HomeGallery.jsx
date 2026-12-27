import { useEffect, useState } from 'react'
import { Icon } from './ui'

const galleryArrow = 'absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-navy/45 text-white shadow-sm hover:bg-navy/65 focus-visible:bg-navy/65 focus-visible:opacity-100 focus-visible:outline-white motion-safe:transition-[background-color,opacity] [@media(hover:hover)]:pointer-events-none [@media(hover:hover)]:opacity-0 group-hover/gallery:pointer-events-auto group-hover/gallery:opacity-100'

export default function HomeGallery({ organization, heroNews }) {
  const [selected, setSelected] = useState(0)
  const [hovered, setHovered] = useState(false)
  const slides = [
    { image: organization.hero, alt: `Logo ${organization.shortName}`, label: 'Logo' },
    {
      image: organization.heroPrimary || (organization.useNewsCover !== false && heroNews?.image),
      alt: organization.heroPrimary ? `Galeri ${organization.shortName} 1` : heroNews?.imageAlt || heroNews?.title,
      label: 'Pertama',
    },
    { image: organization.heroSecondary ?? heroNews?.secondaryImage, alt: `Galeri ${organization.shortName} 2`, label: 'Kedua' },
  ].filter(({ image }) => image)
  const count = slides.length

  useEffect(() => {
    if (count < 2 || hovered) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const timer = window.setInterval(() => {
      if (!document.hidden && !reducedMotion.matches) setSelected((current) => (current + 1) % count)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [count, hovered])

  if (!count) return null
  const active = selected % count

  return (
    <figure
      aria-label="Galeri beranda"
      className="home-card overflow-hidden rounded-2xl border border-line bg-white shadow-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="group/gallery relative aspect-[4/3] overflow-hidden bg-linear-to-b from-white from-30% to-[#eaf1fc]">
        {slides.map(({ image, alt, label }, index) => (
          <img
            key={label}
            src={image}
            alt={alt}
            aria-hidden={index !== active}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            className={`absolute inset-0 size-full motion-safe:transition-opacity motion-safe:duration-700 ${label === 'Logo' ? 'object-contain p-4 mix-blend-multiply sm:p-6' : 'object-cover'} ${index === active ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Gambar sebelumnya"
              className={`${galleryArrow} left-3`}
              onClick={() => setSelected((current) => (current + count - 1) % count)}
            >
              <Icon className="size-5 rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Gambar berikutnya"
              className={`${galleryArrow} right-3`}
              onClick={() => setSelected((current) => (current + 1) % count)}
            >
              <Icon className="size-5" />
            </button>
          </>
        )}
      </div>
    </figure>
  )
}
