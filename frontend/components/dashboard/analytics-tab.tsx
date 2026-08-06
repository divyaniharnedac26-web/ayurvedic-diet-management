'use client'

import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  adherenceDay,
  adherenceMonth,
  adherenceWeek,
  complianceDay,
  complianceMonth,
  complianceWeek,
  vitalityDay,
  vitalityMonth,
  vitalityWeek,
} from '@/lib/ayur-data'
import { cn } from '@/lib/utils'
import { useWellness } from '@/lib/wellness-store'

const frames = ['Day', 'Week', 'Month'] as const
type Frame = (typeof frames)[number]

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid var(--border)',
  backgroundColor: 'var(--card)',
  fontSize: 12,
}

const axis = { fill: 'var(--label-text)', fontSize: 11 }

export function AnalyticsTab() {
  const [frame, setFrame] = useState<Frame>('Week')
  const { todayDigestion, todayEnergy, todayAdherencePct } = useWellness()

  // "Day" view replaces its final reading with what the person has actually logged today,
  // so the chart moves live as water, meditation, sleep and steps are updated on Overview.
  const liveAdherenceDay = [...adherenceDay.slice(0, -1), { label: 'Now', digestion: todayDigestion, energy: todayEnergy }]
  const liveComplianceDay = [
    { ...complianceDay[0], breakfast: Math.min(100, todayAdherencePct + 10), lunch: todayAdherencePct, dinner: Math.max(0, todayAdherencePct - 15) },
  ]
  const liveVitalityDay = [
    ...vitalityDay.slice(0, -1),
    { label: 'Now', weight: vitalityDay[vitalityDay.length - 1].weight, vitality: Math.round((todayDigestion + todayEnergy) / 2) },
  ]

  const adherence = frame === 'Day' ? liveAdherenceDay : frame === 'Week' ? adherenceWeek : adherenceMonth
  const compliance = frame === 'Day' ? liveComplianceDay : frame === 'Week' ? complianceWeek : complianceMonth
  const vitality = frame === 'Day' ? liveVitalityDay : frame === 'Week' ? vitalityWeek : vitalityMonth

  const avgDigestion = Math.round(adherence.reduce((a, b) => a + b.digestion, 0) / adherence.length)
  const avgEnergy = Math.round(adherence.reduce((a, b) => a + b.energy, 0) / adherence.length)

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest">Progress Analytics</h1>
          <p className="mt-2 text-sm text-body">
            Adherence, digestion and vitality trends across your selected timeframe.
          </p>
        </div>
        <div className="inline-flex w-fit rounded-xl border border-border bg-card p-1" role="tablist" aria-label="Timeframe">
          {frames.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={frame === f}
              onClick={() => setFrame(f)}
              className={cn(
                'rounded-lg px-5 py-2 text-sm font-medium transition-smooth',
                frame === f ? 'bg-forest text-primary-foreground shadow-sm' : 'text-body hover:text-forest',
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Avg. digestion score" value={`${avgDigestion}%`} note="Sama Agni maintained" />
        <StatTile label="Avg. energy score" value={`${avgEnergy}%`} note="Steady across the day" />
        <StatTile
          label="Plan adherence"
          value={frame === 'Day' ? `${todayAdherencePct}%` : '88%'}
          note={frame === 'Day' ? "Live from today's trackers" : 'Meals logged on time'}
        />
      </div>

      <section className="card-elevated p-7">
        <h2 className="font-serif text-xl font-semibold text-forest">Digestion &amp; Energy Adherence Score</h2>
        <p className="mt-1.5 text-sm text-body">How well your Agni and vitality tracked with the plan.</p>
        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={adherence} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tick={axis} stroke="var(--border)" />
              <YAxis domain={[40, 100]} tick={axis} stroke="var(--border)" />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v}%`} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Line
                type="monotone"
                dataKey="digestion"
                name="Digestion"
                stroke="var(--forest)"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: 'var(--forest)' }}
                activeDot={{ r: 5.5 }}
              />
              <Line
                type="monotone"
                dataKey="energy"
                name="Energy"
                stroke="var(--mint)"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: 'var(--mint)' }}
                activeDot={{ r: 5.5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="card-elevated p-7">
          <h2 className="font-serif text-xl font-semibold text-forest">Meal Compliance Breakdown</h2>
          <p className="mt-1.5 text-sm text-body">Percentage adherence per meal slot.</p>
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compliance} margin={{ top: 5, right: 10, left: -18, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={axis} stroke="var(--border)" />
                <YAxis domain={[0, 100]} tick={axis} stroke="var(--border)" />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v}%`} cursor={{ fill: 'var(--tint)' }} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar dataKey="breakfast" name="Breakfast" fill="var(--forest)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lunch" name="Lunch" fill="var(--sage)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="dinner" name="Dinner" fill="var(--mint)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card-elevated p-7">
          <h2 className="font-serif text-xl font-semibold text-forest">Weight &amp; Vitality Trend</h2>
          <p className="mt-1.5 text-sm text-body">Body weight in kg against your subjective vitality index.</p>
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={vitality} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="vitalityFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--mint)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--mint)" stopOpacity={0.04} />
                  </linearGradient>
                  <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--sage)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--sage)" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={axis} stroke="var(--border)" />
                <YAxis yAxisId="left" domain={[60, 70]} tick={axis} stroke="var(--border)" />
                <YAxis yAxisId="right" orientation="right" domain={[40, 100]} tick={axis} stroke="var(--border)" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="vitality"
                  name="Vitality index"
                  stroke="var(--mint)"
                  strokeWidth={2.5}
                  fill="url(#vitalityFill)"
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="weight"
                  name="Weight (kg)"
                  stroke="var(--sage)"
                  strokeWidth={2.5}
                  fill="url(#weightFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  )
}

function StatTile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="card-elevated px-6 py-5">
      <p className="text-xs text-label">{label}</p>
      <p className="mt-1.5 font-serif text-3xl font-semibold text-forest">{value}</p>
      <p className="mt-1 text-xs text-sage">{note}</p>
    </div>
  )
}
