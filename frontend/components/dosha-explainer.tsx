'use client'

import { useState } from 'react'
import { doshaProfiles } from '@/lib/ayur-data'
import { DoshaDetailModal } from '@/components/dosha-detail-modal'
import { cn } from '@/lib/utils'
import { ArrowRight, Flame, Leaf, Mountain, Wind } from 'lucide-react'

const visuals: Record<
  string,
  { icon: typeof Wind; image: string; iconBg: string; iconColor: string }
> = {
  vata: {
    icon: Wind,
    image: 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=900&q=80',
    iconBg: 'bg-forest',
    iconColor: 'text-primary-foreground',
  },
  pitta: {
    icon: Flame,
    image: 'https://images.unsplash.com/photo-1596663651065-2610b2bee786?auto=format&fit=crop&w=900&q=80',
    iconBg: 'bg-forest',
    iconColor: 'text-primary-foreground',
  },
  kapha: {
    icon: Mountain,
    image: 'https://images.unsplash.com/photo-1495461199391-8c39ab674295?auto=format&fit=crop&w=900&q=80',
    iconBg: 'bg-forest',
    iconColor: 'text-primary-foreground',
  },
}

export function DoshaExplainer() {
  const [activeDosha, setActiveDosha] = useState<'vata' | 'pitta' | 'kapha' | null>(null)

  return (
    <section id="doshas" className="border-t border-border bg-card py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance font-serif text-3xl font-semibold text-ink md:text-4xl">
            The three doshas — your body&apos;s guiding energies
          </h2>
          <p className="mt-4 text-pretty leading-relaxed text-body">
            Ayurveda describes three biological energies formed from the five elements. Everyone carries all three;
            the unique blend is your <em className="not-italic font-medium text-forest">Prakriti</em>. Understanding
            yours is the first step to balance.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {doshaProfiles.map((d) => {
            const v = visuals[d.key]
            const Icon = v.icon
            return (
              <article
                key={d.key}
                className="card-elevated overflow-hidden transition-smooth hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={v.image || '/placeholder.svg'}
                    alt={`${d.name} — ${d.elements}`}
                    className="absolute inset-0 size-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-ink/5 to-transparent" />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'inline-flex size-11 shrink-0 items-center justify-center rounded-full',
                        v.iconBg,
                        v.iconColor,
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">{d.name}</h3>
                      <p className="text-xs text-label">{d.elements}</p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-body">{d.description}</p>

                  <ul className="mt-5 space-y-2.5">
                    {d.traits.map((t) => (
                      <li key={t} className="flex items-center gap-2.5 text-sm text-foreground">
                        <Leaf className="size-3.5 shrink-0 text-mint" />
                        {t}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => setActiveDosha(d.key)}
                    className="group/link mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest transition-smooth hover:text-sage"
                  >
                    Read More
                    <ArrowRight className="size-4 transition-smooth group-hover/link:translate-x-1" />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <DoshaDetailModal
        dosha={activeDosha}
        open={activeDosha !== null}
        onOpenChange={(open) => !open && setActiveDosha(null)}
      />
    </section>
  )
}
