'use client'

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Button } from '@/components/ui/button'
import { WaterBucketTracker } from '@/components/dashboard/water-bucket'
import { MeditationTracker, SleepTracker, StepsTracker } from '@/components/dashboard/habit-trackers'
import type { UserProfile } from '@/lib/types'
import { useWellness } from '@/lib/wellness-store'
import { Flame, FileDown, Leaf, Sparkles, Thermometer } from 'lucide-react'

export function OverviewTab({ profile }: { profile: UserProfile }) {
  const firstName = (profile.name || 'Jane Doe').split(' ')[0]
  const { todayDigestion, todayEnergy, todayAdherencePct } = useWellness()
  const { vata, pitta, kapha } = profile.dosha
  const sorted = [
    ['Vata', vata],
    ['Pitta', pitta],
    ['Kapha', kapha],
  ].sort((a, b) => Number(b[1]) - Number(a[1]))
  const balance = `${sorted[0][0]}-${sorted[1][0]}`

  const data = [
    { dosha: 'Vata', you: vata, ideal: 33 },
    { dosha: 'Pitta', you: pitta, ideal: 33 },
    { dosha: 'Kapha', you: kapha, ideal: 34 },
  ]

  const pills = [
    {
      icon: Flame,
      label: 'Digestion Today',
      value: `${todayDigestion} / 100 — ${todayDigestion >= 75 ? 'Sama Agni · Balanced' : todayDigestion >= 50 ? 'Improving' : 'Needs attention'}`,
    },
    {
      icon: Thermometer,
      label: 'Energy Today',
      value: `${todayEnergy} / 100 — ${todayEnergy >= 75 ? 'Vibrant' : todayEnergy >= 50 ? 'Steady' : 'Low, rest well'}`,
    },
    { icon: Leaf, label: 'Ama Accumulation', value: todayAdherencePct >= 70 ? 'Low' : todayAdherencePct >= 40 ? 'Moderate' : 'Elevated' },
    { icon: Sparkles, label: 'Today\u2019s Adherence', value: `${todayAdherencePct}% of daily rhythm logged` },
  ]

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest">Welcome back, {firstName}</h1>
          <p className="mt-2 text-sm text-body">
            Current Agni: <strong className="font-semibold text-forest">Sama Agni</strong> &nbsp;|&nbsp; Dosha Balance:{' '}
            <strong className="font-semibold text-forest">{balance}</strong>
            {profile.city ? (
              <>
                &nbsp;|&nbsp; {profile.city} · {profile.season}
              </>
            ) : null}
          </p>
        </div>
        <Button className="h-11 bg-forest px-5 text-primary-foreground transition-smooth hover:bg-sage">
          <FileDown className="mr-1.5 size-4" />
          Export Full Plan (PDF)
        </Button>
      </header>

      <section className="card-elevated grid grid-cols-1 gap-8 p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h2 className="font-serif text-xl font-semibold text-forest">Dosha Breakdown</h2>
          <p className="mt-1.5 text-sm text-body">
            Your constitution mapped against a perfectly balanced tri-doshic reference.
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data} outerRadius="72%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis
                  dataKey="dosha"
                  tick={{ fill: 'var(--body-text)', fontSize: 12, fontWeight: 600 }}
                />
                <PolarRadiusAxis angle={90} domain={[0, 60]} tick={{ fill: 'var(--label-text)', fontSize: 10 }} />
                <Radar name="Balanced ideal" dataKey="ideal" stroke="var(--mint)" fill="var(--mint)" fillOpacity={0.16} />
                <Radar name="Your profile" dataKey="you" stroke="var(--forest)" fill="var(--sage)" fillOpacity={0.4} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--card)',
                    fontSize: 12,
                  }}
                  formatter={(v, name) => [`${v}%`, String(name)]}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col">
          <h2 className="font-serif text-xl font-semibold text-forest">Metabolic Overview</h2>
          <p className="mt-1.5 text-sm text-body">Key indicators derived from your assessment and this week&apos;s logs.</p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {pills.map((p) => (
              <div
                key={p.label}
                className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-smooth hover:border-mint/60 hover:bg-accent/50"
              >
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-sage">
                  <p.icon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-label">{p.label}</p>
                  <p className="truncate text-sm font-medium text-foreground">{p.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-3 rounded-xl bg-accent p-5">
            {data.map((d) => (
              <div key={d.dosha}>
                <div className="flex items-center justify-between text-xs font-medium text-forest">
                  <span>{d.dosha}</span>
                  <span>{d.you}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-card">
                  <div
                    className="h-full rounded-full bg-forest transition-all duration-700 ease-out"
                    style={{ width: `${d.you}%` }}
                  />
                </div>
              </div>
            ))}
            <p className="pt-1 text-xs leading-relaxed text-body">
              Your plan currently prioritises warm, moist and grounding qualities to settle the dominant{' '}
              {sorted[0][0]} influence.
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Interactive habit trackers" className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <WaterBucketTracker />
        <MeditationTracker />
        <SleepTracker />
        <StepsTracker />
      </section>
    </div>
  )
}
