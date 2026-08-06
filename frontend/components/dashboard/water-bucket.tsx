'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useWellness } from '@/lib/wellness-store'
import { Droplets, GlassWater, Milk, RotateCcw } from 'lucide-react'

export function WaterBucketTracker() {
  const { state, targets, setWaterMl } = useWellness()
  const ml = state.waterMl
  const GOAL = targets.waterMl
  const pct = Math.min(100, (ml / GOAL) * 100)
  const complete = ml >= GOAL

  function add(amount: number) {
    setWaterMl((v) => Math.min(GOAL + 500, v + amount))
  }

  return (
    <section className="card-elevated flex flex-col p-6" aria-labelledby="water-tracker-heading">
      <header className="flex items-start justify-between">
        <div>
          <h3 id="water-tracker-heading" className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
            <Droplets className="size-4 text-[color:var(--water)]" />
            Water Intake
          </h3>
          <p className="mt-1 text-xs text-label">Warm water sipped through the day protects Agni</p>
        </div>
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-[11px] font-semibold transition-smooth',
            complete ? 'bg-veg-tint text-veg' : 'bg-accent text-sage',
          )}
        >
          {complete ? 'Goal reached' : `${Math.round(pct)}%`}
        </span>
      </header>

      <div className="mt-5 flex items-center gap-6">
        <div className="relative shrink-0" style={{ width: 116, height: 148 }}>
          {/* Bucket body */}
          <div
            className="absolute inset-0 overflow-hidden border border-border bg-[color:var(--tint)]/50"
            style={{
              clipPath: 'polygon(6% 0%, 94% 0%, 82% 100%, 18% 100%)',
              borderRadius: 8,
            }}
          >
            {/* Water */}
            <div
              className="absolute inset-x-0 bottom-0 transition-[height] duration-700 ease-out"
              style={{ height: `${pct}%`, backgroundColor: 'var(--water)' }}
            >
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.35),rgba(82,183,136,0.35))]" />

              {/* Wave crests */}
              {pct > 0 && (
                <>
                  <svg
                    className="animate-wave absolute -top-3 left-0 h-4 w-[200%]"
                    viewBox="0 0 120 12"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 8 Q15 0 30 8 T60 8 T90 8 T120 8 V12 H0 Z"
                      fill="var(--water)"
                      opacity="0.9"
                    />
                  </svg>
                  <svg
                    className="animate-wave-slow absolute -top-2 left-0 h-3 w-[200%]"
                    viewBox="0 0 120 12"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M0 8 Q15 14 30 8 T60 8 T90 8 T120 8 V12 H0 Z" fill="var(--mint)" opacity="0.45" />
                  </svg>
                </>
              )}

              {/* Bubbles */}
              {pct > 12 &&
                [0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="animate-bubble absolute bottom-2 size-1.5 rounded-full bg-white/70"
                    style={{ left: `${25 + i * 22}%`, animationDelay: `${i * 1.1}s` }}
                    aria-hidden="true"
                  />
                ))}
            </div>

            {/* Measure lines */}
            {[25, 50, 75].map((line) => (
              <span
                key={line}
                className="absolute left-0 h-px w-3 bg-forest/20"
                style={{ bottom: `${line}%` }}
                aria-hidden="true"
              />
            ))}
          </div>

          {/* Rim */}
          <span
            className="absolute -top-1 left-[3%] h-2.5 w-[94%] rounded-full border border-border bg-card"
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-serif text-4xl font-semibold text-forest">
            {ml.toLocaleString()}
            <span className="ml-1 text-base font-normal text-label">ml</span>
          </p>
          <p className="mt-1 text-xs text-label">of {GOAL.toLocaleString()} ml daily goal</p>

          <div
            className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-accent"
            role="progressbar"
            aria-valuenow={ml}
            aria-valuemin={0}
            aria-valuemax={GOAL}
            aria-label="Water intake progress"
          >
            <div
              className="h-full rounded-full bg-[color:var(--water)] transition-all duration-700 ease-out"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => add(250)}
              className="h-9 bg-forest text-primary-foreground transition-smooth hover:bg-sage"
            >
              <GlassWater className="mr-1 size-3.5" />
              +250 ml Glass
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => add(500)}
              className="h-9 border-border bg-card text-forest transition-smooth hover:bg-accent"
            >
              <Milk className="mr-1 size-3.5" />
              +500 ml Bottle
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setWaterMl(() => 0)}
              className="h-9 text-label transition-smooth hover:bg-accent hover:text-forest"
            >
              <RotateCcw className="mr-1 size-3.5" />
              Reset
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
