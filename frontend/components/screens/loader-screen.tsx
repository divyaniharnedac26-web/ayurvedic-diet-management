'use client'

import { useEffect, useState } from 'react'
import { BrandMark } from '@/components/brand-logo'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

const statuses = [
  'Evaluating Dosha balance (Vata-Pitta-Kapha)…',
  'Calculating Agni strength and metabolic index…',
  'Mapping seasonal climate variables…',
  'Finalizing personalized meal ratios…',
]

export function LoaderScreen({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((s) => {
        if (s >= statuses.length) return s
        return s + 1
      })
    }, 1150)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (step >= statuses.length) {
      const t = setTimeout(onDone, 700)
      return () => clearTimeout(t)
    }
  }, [step, onDone])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6">
      <div className="relative flex size-32 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-4 border-accent" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-forest border-r-mint [animation-duration:1.4s]" />
        <BrandMark className="size-14 rounded-2xl" />
      </div>

      <h1 className="mt-10 text-balance text-center font-serif text-3xl font-semibold text-forest">
        Analyzing Your Health Profile…
      </h1>
      <p className="mt-3 max-w-md text-center text-sm leading-relaxed text-body">
        Please stay with us for a moment while we align your constitution with the current season.
      </p>

      <ul className="mt-10 w-full max-w-md space-y-3">
        {statuses.map((s, i) => {
          const done = step > i
          const active = step === i
          return (
            <li
              key={s}
              className={cn(
                'flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-smooth',
                done
                  ? 'border-border bg-card text-body'
                  : active
                    ? 'border-mint bg-accent text-forest shadow-sm'
                    : 'border-transparent bg-transparent text-label/70',
              )}
            >
              <span
                className={cn(
                  'flex size-5 shrink-0 items-center justify-center rounded-full border transition-smooth',
                  done ? 'border-veg bg-veg text-primary-foreground' : active ? 'border-forest' : 'border-border',
                )}
              >
                {done ? (
                  <Check className="size-3" />
                ) : active ? (
                  <span className="size-1.5 animate-pulse rounded-full bg-forest" />
                ) : null}
              </span>
              {s}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
