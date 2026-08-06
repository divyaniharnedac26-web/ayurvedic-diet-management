'use client'

import { useEffect, useState } from 'react'
import { heroCarouselSlides } from '@/lib/ayur-data'
import { cn } from '@/lib/utils'

const ROTATE_MS = 4500

export function HeroCarousel() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % heroCarouselSlides.length)
    }, ROTATE_MS)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-border shadow-[0_20px_60px_-15px_rgba(15,21,18,0.25)] lg:aspect-[5/6]">
      {heroCarouselSlides.map((slide, i) => (
        <img
          key={slide.image}
          src={slide.image || '/placeholder.svg'}
          alt={slide.title}
          className={cn(
            'absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-in-out',
            i === index ? 'opacity-100' : 'opacity-0',
          )}
          loading={i === 0 ? 'eager' : 'lazy'}
        />
      ))}

      <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />

      {heroCarouselSlides.map((slide, i) => (
        <div
          key={slide.title}
          className={cn(
            'absolute bottom-12 left-5 right-5 rounded-2xl border border-white/15 bg-card/90 p-4 backdrop-blur-sm transition-all duration-700 ease-in-out',
            i === index ? 'translate-y-0 opacity-100' : 'pointer-events-none absolute translate-y-2 opacity-0',
          )}
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-forest">{slide.eyebrow}</p>
          <p className="mt-1 font-serif text-lg font-semibold text-ink">{slide.title}</p>
          <p className="mt-1.5 hidden text-xs leading-relaxed text-body sm:block">{slide.body}</p>
        </div>
      ))}

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2" role="tablist" aria-label="Hero slides">
        {heroCarouselSlides.map((slide, i) => (
          <button
            key={slide.image}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Show slide ${i + 1}: ${slide.title}`}
            onClick={() => setIndex(i)}
            className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/75',
            )}
          />
        ))}
      </div>
    </div>
  )
}
