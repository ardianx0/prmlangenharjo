import { useEffect, useState } from 'react'
import logoPrm from './assets/logoprm.jpeg'

export default function HomeGallery({ organization, heroNews }) {
  const [selected, setSelected] = useState(0)
  const [hovered, setHovered] = useState(false)
  const slides = [{
    image: organization.hero || logoPrm,
    alt: `Logo ${organization.shortName}`,
    label: 'Logo',
  }]
  if (heroNews?.image) {
    slides.push({ image: heroNews.image, alt: heroNews.imageAlt || heroNews.title, label: 'Ikhwan' })
  }
  if (heroNews?.secondaryImage) {
    slides.push({
      image: heroNews.secondaryImage,
      alt: 'Foto bersama peserta akhwat Upgrading PRA Langenharjo',
      label: 'Akhwat',
    })
  }
  const count = slides.length
  const active = selected % count

  useEffect(() => {
    if (count < 2 || hovered) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const timer = window.setInterval(() => {
      if (!document.hidden && !reducedMotion.matches) setSelected((current) => (current + 1) % count)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [count, hovered])

  return (
    <figure
      aria-label="Galeri beranda"
      className="overflow-hidden rounded-2xl border border-line bg-white shadow-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-linear-to-b from-white from-30% to-[#eaf1fc]">
        {slides.map(({ image, alt, label }, index) => (
          <img
            key={label}
            src={image}
            alt={alt}
            aria-hidden={index !== active}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            className={`absolute inset-0 size-full object-contain motion-safe:transition-opacity motion-safe:duration-700 ${index === 0 ? 'p-4 mix-blend-multiply sm:p-6' : ''} ${index === active ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>
    </figure>
  )
}
