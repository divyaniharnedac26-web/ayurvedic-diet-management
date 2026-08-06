'use client'

import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { useWellness } from '@/lib/wellness-store'
import { Brain, Footprints, Minus, Moon, Plus, Sparkles } from 'lucide-react'

function TrackerCard({
  icon: Icon,
  title,
  subtitle,
  badge,
  children,
}: {
  icon: typeof Brain
  title: string
  subtitle: string
  badge?: string
  children: React.ReactNode
}) {
  return (
    <section className="card-elevated flex flex-col p-6">
      <header className="flex items-start justify-between">
        <div>
          <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
            <Icon className="size-4 text-sage" />
            {title}
          </h3>
          <p className="mt-1 text-xs text-label">{subtitle}</p>
        </div>
        {badge && <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-sage">{badge}</span>}
      </header>
      <div className="mt-5 flex-1">{children}</div>
    </section>
  )
}

export function MeditationTracker() {
  const { state, targets, setMeditationMin } = useWellness()
  const TARGET = targets.meditationMin
  const minutes = state.meditationMin
  const pct = Math.min(100, (minutes / TARGET) * 100)

  return (
    <TrackerCard
      icon={Brain}
      title="Meditation"
      subtitle="Dhyana steadies a mobile Vata mind"
      badge={`${Math.round(pct)}%`}
    >
      <p className="font-serif text-4xl font-semibold text-forest">
        {minutes}
        <span className="ml-1 text-base font-normal text-label">min</span>
      </p>
      <p className="mt-1 text-xs text-label">Target {TARGET} minutes today</p>

      <Slider
        value={[minutes]}
        max={60}
        step={1}
        onValueChange={(v) => setMeditationMin(() => (Array.isArray(v) ? v[0] : v))}
        aria-label="Meditation minutes"
        className="mt-6"
      />

      <div className="mt-5 flex gap-2">
        <Button
          size="sm"
          onClick={() => setMeditationMin((m) => Math.min(60, m + 5))}
          className="h-9 bg-forest text-primary-foreground transition-smooth hover:bg-sage"
        >
          <Sparkles className="mr-1 size-3.5" />
          Log 5 min session
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setMeditationMin(() => 0)}
          className="h-9 text-label transition-smooth hover:bg-accent hover:text-forest"
        >
          Reset
        </Button>
      </div>
    </TrackerCard>
  )
}

export function SleepTracker() {
  const { state, targets, setSleepHrs } = useWellness()
  const TARGET = targets.sleepHrs
  const hours = state.sleepHrs
  const pct = Math.min(100, (hours / TARGET) * 100)

  return (
    <TrackerCard icon={Moon} title="Restful Sleep" subtitle="Nidra between 10 PM and 6 AM rebuilds Ojas" badge={`${Math.round(pct)}%`}>
      <div className="flex items-end justify-between">
        <p className="font-serif text-4xl font-semibold text-forest">
          {hours.toFixed(1)}
          <span className="ml-1 text-base font-normal text-label">hrs</span>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Decrease sleep hours"
            onClick={() => setSleepHrs((h) => Math.max(0, h - 0.5))}
            className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-forest transition-smooth hover:bg-accent"
          >
            <Minus className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Increase sleep hours"
            onClick={() => setSleepHrs((h) => Math.min(12, h + 0.5))}
            className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-forest transition-smooth hover:bg-accent"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
      <p className="mt-1 text-xs text-label">Target {TARGET} hours</p>

      <div className="mt-6 flex gap-1" aria-hidden="true">
        {Array.from({ length: 16 }).map((_, i) => {
          const filled = i < Math.round((hours / 12) * 16)
          return (
            <span
              key={i}
              className={cn(
                'h-8 flex-1 rounded-sm transition-smooth',
                filled ? (pct >= 80 ? 'bg-forest' : 'bg-mint') : 'bg-accent',
              )}
            />
          )
        })}
      </div>
      <p className="mt-3 text-xs text-body">
        {pct >= 90 ? 'Excellent restoration' : pct >= 70 ? 'Adequate — aim for an earlier bedtime' : 'Below target — Vata may feel unsettled'}
      </p>
    </TrackerCard>
  )
}

export function StepsTracker() {
  const { state, targets, setSteps } = useWellness()
  const TARGET = targets.steps
  const steps = state.steps
  const pct = Math.min(100, (steps / TARGET) * 100)
  const radius = 46
  const circumference = 2 * Math.PI * radius

  return (
    <TrackerCard icon={Footprints} title="Movement" subtitle="Gentle daily motion clears Kapha stagnation" badge={`${Math.round(pct)}%`}>
      <div className="flex items-center gap-6">
        <div className="relative size-28 shrink-0">
          <svg viewBox="0 0 110 110" className="size-full -rotate-90" aria-hidden="true">
            <circle cx="55" cy="55" r={radius} fill="none" stroke="var(--tint)" strokeWidth="10" />
            <circle
              cx="55"
              cy="55"
              r={radius}
              fill="none"
              stroke="var(--sage)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - (pct / 100) * circumference}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-serif text-xl font-semibold text-forest">{(steps / 1000).toFixed(1)}k</span>
            <span className="text-[10px] text-label">steps</span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-label">Goal {TARGET.toLocaleString()} steps</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => setSteps((s) => Math.min(20000, s + 500))}
              className="h-9 bg-forest text-primary-foreground transition-smooth hover:bg-sage"
            >
              +500
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSteps((s) => Math.min(20000, s + 2000))}
              className="h-9 border-border bg-card text-forest transition-smooth hover:bg-accent"
            >
              +2,000
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSteps(() => 0)}
              className="h-9 text-label transition-smooth hover:bg-accent hover:text-forest"
            >
              Reset
            </Button>
          </div>
        </div>
      </div>
    </TrackerCard>
  )
}
