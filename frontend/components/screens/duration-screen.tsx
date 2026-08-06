'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { OnboardingShell } from '@/components/screens/onboarding-shell'
import { cn } from '@/lib/utils'
import { CalendarDays, CalendarRange, Check, Sunrise } from 'lucide-react'

const scopes = [
  {
    id: 'Daily Regenerative Plan',
    icon: Sunrise,
    title: 'Daily Regenerative Plan',
    body: 'A focused 24-hour meal blueprint with exact timings, portions and herbal support.',
    meta: 'Best for a reset day',
  },
  {
    id: '7-Day Weekly Rhythm Plan',
    icon: CalendarDays,
    title: '7-Day Weekly Rhythm Plan',
    body: 'A full week menu calendar built around regional ingredients and your current Rutu.',
    meta: 'Most chosen',
  },
  {
    id: '30-Day Seasonal Blueprint',
    icon: CalendarRange,
    title: '30-Day Seasonal Blueprint',
    body: 'A long-term metabolic reset guide with staged phases and weekly regeneration.',
    meta: 'Deepest transformation',
  },
]

export function DurationScreen({
  value,
  onSelect,
  onContinue,
  onBack,
}: {
  value: string
  onSelect: (v: string) => void
  onContinue: () => void
  onBack: () => void
}) {
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <OnboardingShell
      step={4}
      totalSteps={5}
      eyebrow="Guidance Scope"
      title="Select Your Guidance Scope"
      description="Choose how far ahead you want your plan to look. You can regenerate or extend it any week from your dashboard."
      onBack={onBack}
      className="max-w-3xl"
    >
      <div className="space-y-4">
        {scopes.map((s) => {
          const active = value === s.id
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={active}
              onMouseEnter={() => setHovered(s.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelect(s.id)}
              className={cn(
                'flex w-full items-start gap-5 rounded-xl border p-6 text-left transition-smooth',
                active
                  ? 'border-forest bg-accent shadow-sm'
                  : 'border-border bg-card hover:border-mint/60 hover:bg-accent/45',
              )}
            >
              <span
                className={cn(
                  'inline-flex size-12 shrink-0 items-center justify-center rounded-xl transition-smooth',
                  active || hovered === s.id ? 'bg-forest text-primary-foreground' : 'bg-accent text-forest',
                )}
              >
                <s.icon className="size-5" />
              </span>
              <span className="flex-1">
                <span className="flex items-center gap-3">
                  <span className="font-serif text-lg font-semibold text-forest">{s.title}</span>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-sage">
                    {s.meta}
                  </span>
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-body">{s.body}</span>
              </span>
              <span
                className={cn(
                  'mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border transition-smooth',
                  active ? 'border-forest bg-forest text-primary-foreground' : 'border-border',
                )}
              >
                {active && <Check className="size-3.5" />}
              </span>
            </button>
          )
        })}
      </div>

      <Button
        onClick={onContinue}
        className="mt-8 h-11 w-full bg-forest text-primary-foreground transition-smooth hover:bg-sage sm:w-auto sm:px-8"
      >
        Build My Personalized Plan
      </Button>
    </OnboardingShell>
  )
}
