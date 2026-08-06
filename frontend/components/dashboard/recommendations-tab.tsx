'use client'

import { dinacharya, foodsToAvoid, foodsToFavor, herbs } from '@/lib/ayur-data'
import { Check, Clock3, FlaskConical, X } from 'lucide-react'

export function RecommendationsTab() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-forest">Recommendations</h1>
        <p className="mt-2 text-sm text-body">
          Your dietary rules, daily rhythm and herbal support — all calibrated to your current dosha balance and season.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="card-elevated p-7">
          <h2 className="font-serif text-xl font-semibold text-forest">Core Dietary Rules</h2>
          <p className="mt-1.5 text-sm text-body">What to bring in, and what to gently set aside.</p>

          <div className="mt-6">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-veg">
              <Check className="size-3.5" />
              Foods to favour
            </h3>
            <ul className="mt-3 space-y-2.5">
              {foodsToFavor.map((f) => (
                <li key={f} className="flex items-start gap-2.5 rounded-lg bg-veg-tint px-3 py-2 text-sm leading-relaxed text-forest">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-veg" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-nonveg">
              <X className="size-3.5" />
              Foods to avoid
            </h3>
            <ul className="mt-3 space-y-2.5">
              {foodsToAvoid.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-2.5 rounded-lg bg-nonveg-tint px-3 py-2 text-sm leading-relaxed text-foreground"
                >
                  <X className="mt-0.5 size-3.5 shrink-0 text-nonveg" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card-elevated p-7">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-forest">
            <Clock3 className="size-4 text-sage" />
            Daily Routine
          </h2>
          <p className="mt-1.5 text-sm text-body">Dinacharya from waking to rest.</p>

          <ol className="relative mt-6 space-y-5 border-l border-border pl-6">
            {dinacharya.map((d) => (
              <li key={d.time} className="relative">
                <span
                  className="absolute -left-[1.9rem] top-1 size-3 rounded-full border-2 border-card bg-mint"
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold tracking-wide text-sage">{d.time}</p>
                <p className="mt-0.5 text-sm font-medium text-foreground">{d.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-label">{d.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="card-elevated p-7">
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-forest">
            <FlaskConical className="size-4 text-sage" />
            Herbal Formulations
          </h2>
          <p className="mt-1.5 text-sm text-body">Introduce one at a time and observe your response.</p>

          <ul className="mt-6 space-y-3">
            {herbs.map((h) => (
              <li
                key={h.name}
                className="rounded-xl border border-border bg-background p-4 transition-smooth hover:border-mint/60 hover:bg-accent/50"
              >
                <p className="font-serif text-base font-semibold text-forest">{h.name}</p>
                <p className="mt-1 text-sm text-body">{h.use}</p>
                <p className="mt-2 inline-block rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-sage">
                  {h.dose}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
