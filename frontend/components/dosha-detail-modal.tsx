'use client'

import { Dialog, DialogContent, DialogPortal, DialogOverlay } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { doshaDetails, doshaProfiles, type DoshaProfile } from '@/lib/ayur-data'
import { CheckCircle2, Circle, Flame, Leaf, Mountain, Sparkles, Wind, XCircle } from 'lucide-react'

const icons = { vata: Wind, pitta: Flame, kapha: Mountain } as const

export function DoshaDetailModal({
  dosha,
  open,
  onOpenChange,
}: {
  dosha: DoshaProfile['key'] | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const profile = doshaProfiles.find((d) => d.key === dosha)
  const detail = doshaDetails.find((d) => d.key === dosha)

  if (!profile || !detail) return null

  const Icon = icons[profile.key]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent
          showCloseButton
          className="max-w-3xl gap-0 overflow-hidden rounded-3xl border-none p-0 sm:max-w-3xl"
        >
          <div className="max-h-[85vh] overflow-y-auto">
            {/* Hero Banner */}
            <div className="relative h-56 w-full overflow-hidden sm:h-64">
              <img
                src={detail.heroImage || '/placeholder.svg'}
                alt={`${profile.name} — ${profile.elements}`}
                className="absolute inset-0 size-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-ink/10" />
              <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                    <Icon className="size-3.5" />
                    {profile.elements}
                  </span>
                  <h2 className="mt-3 font-serif text-3xl font-semibold text-white">{profile.name}</h2>
                </div>
              </div>
            </div>

            <div className="space-y-8 p-7 sm:p-8">
              {/* Overview & Essence */}
              <section>
                <SectionHeading icon={Sparkles} label="Overview & Essence" />
                <p className="mt-3 text-sm leading-relaxed text-body">{detail.essence}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {profile.traits.map((t) => (
                    <Badge key={t} variant="secondary" className="h-auto px-3 py-1 text-xs font-medium">
                      {t}
                    </Badge>
                  ))}
                </ul>
              </section>

              {/* Life Impact & Characteristics */}
              <section>
                <SectionHeading icon={Circle} label="Life Impact & Characteristics" />
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-veg/30 bg-veg-tint p-5">
                    <p className="flex items-center gap-2 text-sm font-semibold text-forest">
                      <CheckCircle2 className="size-4 text-veg" />
                      When balanced
                    </p>
                    <ul className="mt-3 space-y-2">
                      {detail.balanced.map((b) => (
                        <li key={b} className="flex items-start gap-2 text-sm leading-relaxed text-body">
                          <Leaf className="mt-0.5 size-3.5 shrink-0 text-veg" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-nonveg/30 bg-nonveg-tint p-5">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[color:var(--clay)]">
                      <XCircle className="size-4 text-nonveg" />
                      When unbalanced
                    </p>
                    <ul className="mt-3 space-y-2">
                      {detail.unbalanced.map((b) => (
                        <li key={b} className="flex items-start gap-2 text-sm leading-relaxed text-body">
                          <Circle className="mt-1 size-2 shrink-0 text-nonveg" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* How it Helps / Balancing Lifestyle */}
              <section>
                <SectionHeading icon={Leaf} label="How it Helps — Balancing Lifestyle" />

                <div className="mt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-label">Flavors (Rasa) to favor</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {detail.flavorsToFavor.map((f) => (
                      <Badge key={f} className="h-auto bg-forest px-3 py-1 text-xs font-medium text-primary-foreground">
                        {f}
                      </Badge>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-label">Foods to favor</p>
                    <ul className="mt-2 space-y-2">
                      {detail.foodsToFavor.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm leading-relaxed text-body">
                          <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-veg" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-label">Foods to avoid</p>
                    <ul className="mt-2 space-y-2">
                      {detail.foodsToAvoid.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm leading-relaxed text-body">
                          <XCircle className="mt-0.5 size-3.5 shrink-0 text-nonveg" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-accent p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-label">Daily habits (Dinacharya)</p>
                  <ul className="mt-2.5 space-y-2">
                    {detail.dailyHabits.map((h) => (
                      <li key={h} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-forest" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

function SectionHeading({ icon: Icon, label }: { icon: typeof Sparkles; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="inline-flex size-8 items-center justify-center rounded-lg bg-accent text-forest">
        <Icon className="size-4" />
      </span>
      <h3 className="font-serif text-lg font-semibold text-ink">{label}</h3>
    </div>
  )
}
