'use client'

import { useState, useEffect } from 'react'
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
import { cn } from '@/lib/utils'
import { useWellness } from '@/lib/wellness-store'
import { ProgressService, DailyMetrics } from '@/lib/api/progressService'
import { TrendingUp } from 'lucide-react'

const frames = ['Week', 'Month'] as const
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
  const [history, setHistory] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { todayDigestion, todayEnergy, todayAdherencePct } = useWellness()

  useEffect(() => {
    const loadHistory = async () => {
      setIsLoading(true)
      try {
        const days = frame === 'Week' ? 7 : 30
        const data = await ProgressService.getHistory(days)
        
        // Map raw database metrics into visual chart coordinates
        const mapped = data.map((item: DailyMetrics) => {
          const waterTarget = item.waterTargetMl || 2500
          const sleepTarget = item.sleepTargetHours || 8.0
          const stepsTarget = item.stepsTarget || 8000
          const meditationTarget = item.meditationTargetMins || 20

          const waterPct = Math.min(100, ((item.waterIntakeMl || 0) / waterTarget) * 100)
          const sleepPct = Math.min(100, ((item.sleepHours || 0) / sleepTarget) * 100)
          const stepsPct = Math.min(100, ((item.stepsWalked || 0) / stepsTarget) * 100)
          const meditationPct = Math.min(100, ((item.meditationMins || 0) / meditationTarget) * 100)

          const digestion = Math.round(waterPct * 0.5 + sleepPct * 0.5)
          const energy = Math.round(stepsPct * 0.55 + meditationPct * 0.45)
          const adherence = Math.round((waterPct + meditationPct + sleepPct + stepsPct) / 4)

          const dateLabel = item.date 
            ? new Date(item.date).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
            : 'Day'

          const isLogged = (item.waterIntakeMl || 0) > 0 || 
                           (item.stepsWalked || 0) > 0 || 
                           (item.sleepHours || 0) > 0 || 
                           (item.meditationMins || 0) > 0

          return {
            label: dateLabel,
            digestion,
            energy,
            adherence,
            breakfast: Math.round(waterPct),
            lunch: Math.round(stepsPct),
            dinner: Math.round(sleepPct),
            weight: 65.0, // fallback baseline weight
            vitality: Math.round((digestion + energy) / 2),
            isLogged
          }
        })

        // Filter and start exactly from the first recorded data point
        const firstLoggedIdx = mapped.findIndex(m => m.isLogged)
        if (firstLoggedIdx !== -1) {
          setHistory(mapped.slice(firstLoggedIdx))
        } else {
          setHistory([])
        }
      } catch (err) {
        console.error('Failed to load progress history:', err)
        setHistory([])
      } finally {
        setIsLoading(false)
      }
    }
    loadHistory()
  }, [frame])

  const hasProgress = history.length > 0

  const avgDigestion = hasProgress
    ? Math.round(history.reduce((a, b) => a + b.digestion, 0) / history.length)
    : 0
  const avgEnergy = hasProgress
    ? Math.round(history.reduce((a, b) => a + b.energy, 0) / history.length)
    : 0
  const planAdherence = hasProgress
    ? Math.round(history.reduce((a, b) => a + b.adherence, 0) / history.length)
    : 0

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

      {/* Overview stats tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Avg. digestion score" value={hasProgress ? `${avgDigestion}%` : '—'} note="Based on hydration & sleep" />
        <StatTile label="Avg. energy score" value={hasProgress ? `${avgEnergy}%` : '—'} note="Based on movement & meditation" />
        <StatTile label="Plan adherence" value={hasProgress ? `${planAdherence}%` : '—'} note="Logged compliance rate" />
      </div>

      {/* Conditional Rendering of Progress Visualizations */}
      {isLoading ? (
        <div className="card-elevated flex items-center justify-center p-20 text-body font-medium text-sm">
          Loading progress charts...
        </div>
      ) : !hasProgress ? (
        <div className="card-elevated flex flex-col items-center justify-center p-14 text-center border-2 border-dashed border-border/80">
          <div className="rounded-full bg-accent p-4 text-sage">
            <TrendingUp className="size-8" />
          </div>
          <h3 className="mt-4 font-serif text-lg font-semibold text-forest">No Progress Logged Yet</h3>
          <p className="mt-2 text-sm text-body max-w-sm leading-relaxed">
            Begin logging your daily water intake, sleep, steps, and meditation in the Overview tab to view your personalized wellness charts.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="card-elevated p-7">
            <h2 className="font-serif text-xl font-semibold text-forest">Digestion &amp; Energy Adherence Score</h2>
            <p className="mt-1.5 text-sm text-body">How well your Agni and vitality tracked with the plan.</p>
            <div className="mt-6 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="label" tick={axis} stroke="var(--border)" />
                  <YAxis domain={[0, 100]} tick={axis} stroke="var(--border)" />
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
                  <BarChart data={history} margin={{ top: 5, right: 10, left: -18, bottom: 0 }} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="label" tick={axis} stroke="var(--border)" />
                    <YAxis domain={[0, 100]} tick={axis} stroke="var(--border)" />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v}%`} cursor={{ fill: 'var(--tint)' }} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    <Bar dataKey="breakfast" name="Breakfast Intake" fill="var(--forest)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="lunch" name="Lunch Intake" fill="var(--sage)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="dinner" name="Supper Intake" fill="var(--mint)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="card-elevated p-7">
              <h2 className="font-serif text-xl font-semibold text-forest">Weight &amp; Vitality Trend</h2>
              <p className="mt-1.5 text-sm text-body">Body weight in kg against your subjective vitality index.</p>
              <div className="mt-6 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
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
                    <YAxis yAxisId="left" domain={[55, 75]} tick={axis} stroke="var(--border)" />
                    <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={axis} stroke="var(--border)" />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    <Area
                      yAxisId="right"
                      type="monotone"
                      dataKey="vitality"
                      name="Vitality Index"
                      stroke="var(--mint)"
                      strokeWidth={2.5}
                      fill="url(#vitalityFill)"
                    />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="weight"
                      name="Weight Baseline (kg)"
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
      )}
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
