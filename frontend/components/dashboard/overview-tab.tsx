'use client'

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Button } from '@/components/ui/button'
import { WaterBucketTracker } from '@/components/dashboard/water-bucket'
import { MeditationTracker, SleepTracker, StepsTracker } from '@/components/dashboard/habit-trackers'
import type { UserProfile } from '@/lib/types'
import { useWellness } from '@/lib/wellness-store'
import { Flame, FileDown, Leaf, Sparkles, Thermometer } from 'lucide-react'
import { dinacharya, foodsToAvoid, foodsToFavor, herbs, recipes, doshaDetails } from '@/lib/ayur-data'

export function OverviewTab({ profile, plan }: { profile: UserProfile; plan?: any }) {
  const firstName = (profile.name || 'Jane Doe').split(' ')[0]
  const { todayDigestion, todayEnergy, todayAdherencePct } = useWellness()
  const { vata, pitta, kapha } = profile.dosha
  const sorted = [
    ['Vata', vata],
    ['Pitta', pitta],
    ['Kapha', kapha],
  ].sort((a, b) => Number(b[1]) - Number(a[1]))
  const balance = `${sorted[0][0]}-${sorted[1][0]}`
  const hasAssessment = vata > 0 || pitta > 0 || kapha > 0

  const data = [
    { dosha: 'Vata', you: vata, ideal: 33 },
    { dosha: 'Pitta', you: pitta, ideal: 33 },
    { dosha: 'Kapha', you: kapha, ideal: 34 },
  ]

  // Dynamic values or fallback
  const caloriesGoal = plan?.nutritionalGoals?.calories || 2000
  const proteinGoal = plan?.nutritionalGoals?.protein || 100
  const fatGoal = plan?.nutritionalGoals?.fat || 65
  const carbsGoal = plan?.nutritionalGoals?.carbohydrates || 250

  const pills = [
    {
      icon: Flame,
      label: 'Daily Caloric Goal',
      value: `${caloriesGoal} kcal (P:${proteinGoal}g · F:${fatGoal}g · C:${carbsGoal}g)`,
    },
    {
      icon: Thermometer,
      label: 'Agni State',
      value: `${todayDigestion} / 100 — ${todayDigestion >= 75 ? 'Sama Agni · Balanced' : todayDigestion >= 50 ? 'Improving' : 'Manda/Tikshna Agni'}`,
    },
    { icon: Leaf, label: 'Ama Accumulation', value: todayAdherencePct >= 70 ? 'Low' : todayAdherencePct >= 40 ? 'Moderate' : 'Elevated' },
    { icon: Sparkles, label: 'Daily Adherence', value: `${todayAdherencePct}% of daily rhythm logged` },
  ]

  const handleExportPDF = () => {
    if (typeof window !== 'undefined') {
      window.print()
    }
  }

  // Parse dynamic data for recommendations printing
  let printDinacharya: { time: string; title: string; detail: string }[] = []
  let printHerbs: { name: string; dose: string; use: string }[] = []
  let printFavor = foodsToFavor
  let printAvoid = foodsToAvoid

  if (plan && plan.days && plan.days.length > 0) {
    const rawDina = plan.days[0].dinacharya || []
    printDinacharya = rawDina.map((str: string) => {
      const dashIdx = str.indexOf('-')
      const time = dashIdx > -1 ? str.substring(0, dashIdx).trim() : 'Routine'
      const rest = dashIdx > -1 ? str.substring(dashIdx + 1).trim() : str
      const colonIdx = rest.indexOf(':')
      const title = colonIdx > -1 ? rest.substring(0, colonIdx).trim() : rest
      const detail = colonIdx > -1 ? rest.substring(colonIdx + 1).trim() : ''
      return { time, title, detail }
    })

    const rawHerbs = plan.days[0].herbs || []
    printHerbs = rawHerbs.map((str: string) => {
      const colonIdx = str.indexOf(':')
      const name = colonIdx > -1 ? str.substring(0, colonIdx).trim() : 'Herbal Remedy'
      const rest = colonIdx > -1 ? str.substring(colonIdx + 1).trim() : str
      const parenIdx = rest.indexOf('(')
      const dose = parenIdx > -1 ? rest.substring(0, parenIdx).trim() : rest
      const use = parenIdx > -1 ? rest.substring(parenIdx + 1, rest.length - 1).trim() : 'Traditional Ayurvedic support'
      return { name, dose, use }
    })

    const firstHerb = rawHerbs[0] || ''
    let dominantDosha: 'vata' | 'pitta' | 'kapha' = 'vata'
    if (firstHerb.includes('Shatavari')) dominantDosha = 'pitta'
    else if (firstHerb.includes('Trikatu')) dominantDosha = 'kapha'

    const details = doshaDetails?.find((d) => d.key === dominantDosha)
    if (details) {
      printFavor = details.foodsToFavor
      printAvoid = details.foodsToAvoid
    }
  } else {
    // Fallbacks
    printDinacharya = dinacharya.map(d => ({ time: d.time, title: d.title, detail: d.detail }))
    printHerbs = herbs.map(h => ({ name: h.name, dose: h.dose, use: h.use }))
  }

  // Determine layout templates based on duration
  const daysCount = plan?.days?.length || 7
  const isOneDay = daysCount === 1
  const isSevenDays = daysCount === 7
  const isThirtyDays = daysCount > 7

  return (
    <>
      <div className="space-y-6 print:hidden">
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
          <Button onClick={handleExportPDF} className="h-11 bg-forest px-5 text-primary-foreground transition-smooth hover:bg-sage">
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
            {hasAssessment ? (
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
            ) : (
              <div className="mt-4 flex flex-col items-center justify-center p-8 text-center border-dashed border-2 border-border/80 h-72 rounded-2xl bg-accent/30">
                <Sparkles className="size-8 text-sage mb-3 animate-pulse" />
                <h3 className="font-serif text-sm font-semibold text-forest">Assessment Pending</h3>
                <p className="text-xs text-body mt-1 max-w-[240px] leading-relaxed">
                  Please complete your Prakriti & Agni assessment to visualize your live constitution breakdown.
                </p>
              </div>
            )}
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

            {hasAssessment ? (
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
            ) : (
              <div className="mt-4 p-5 rounded-xl bg-accent/40 text-xs text-body leading-relaxed text-center">
                Configure your health profile in the Profile tab to enable complete dynamic personalization.
              </div>
            )}
          </div>
        </section>

        <section aria-label="Interactive habit trackers" className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <WaterBucketTracker />
          <MeditationTracker />
          <SleepTracker />
          <StepsTracker />
        </section>
      </div>

      {/* Printable Report View (Visible only during printing) */}
      <div className="hidden print:block font-serif max-w-4xl mx-auto p-6 bg-white text-black space-y-6">
        <div className="border-b-4 border-emerald-800 pb-4 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-emerald-950 font-serif">ArogyaDhanSampada</h1>
          <p className="text-sm uppercase tracking-widest text-emerald-700 font-sans mt-1">Personalized Ayurvedic Diet & Wellness Plan</p>
          <p className="text-xs text-gray-500 mt-1 font-sans">Generated on {new Date().toLocaleDateString()}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm border-b pb-4 border-gray-200">
          <div>
            <h3 className="font-sans font-bold text-xs uppercase text-gray-500 tracking-wider">User Profile</h3>
            <p className="mt-1 font-sans"><strong className="font-semibold text-gray-700">Name:</strong> {profile.name || 'Jane Doe'}</p>
            <p className="font-sans"><strong className="font-semibold text-gray-700">DOB:</strong> {profile.dateOfBirth}</p>
            <p className="font-sans"><strong className="font-semibold text-gray-700">Gender:</strong> {profile.gender}</p>
            <p className="font-sans"><strong className="font-semibold text-gray-700">Height:</strong> {profile.height} cm &nbsp;|&nbsp; <strong className="font-semibold text-gray-700">Weight:</strong> {profile.weight} kg</p>
          </div>
          <div>
            <h3 className="font-sans font-bold text-xs uppercase text-gray-500 tracking-wider">Metabolic & Environmental Context</h3>
            <p className="mt-1 font-sans"><strong className="font-semibold text-gray-700">Location:</strong> {profile.city ? `${profile.city}, ${profile.state}, ${profile.country}` : profile.country}</p>
            <p className="font-sans"><strong className="font-semibold text-gray-700">Season:</strong> {plan?.season || profile.season}</p>
            <p className="font-sans"><strong className="font-semibold text-gray-700">Goal Scope:</strong> {plan?.planScope || profile.planScope}</p>
            <p className="font-sans"><strong className="font-semibold text-gray-700">Dietary Path:</strong> {profile.diet === 'veg' ? 'Strict Vegetarian' : 'Non-Vegetarian'}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 border-b pb-4 border-gray-200 text-center">
          <div className="bg-emerald-50/50 p-2 rounded border border-emerald-100">
            <span className="block font-sans text-[10px] uppercase text-emerald-800 font-bold tracking-wider">Calorie Target</span>
            <span className="block text-lg font-bold mt-1 text-emerald-950">{caloriesGoal} kcal</span>
          </div>
          <div className="bg-emerald-50/50 p-2 rounded border border-emerald-100">
            <span className="block font-sans text-[10px] uppercase text-emerald-800 font-bold tracking-wider">Vata Level</span>
            <span className="block text-lg font-bold mt-1 text-emerald-950">{vata}%</span>
          </div>
          <div className="bg-amber-50/50 p-2 rounded border border-amber-100">
            <span className="block font-sans text-[10px] uppercase text-amber-800 font-bold tracking-wider">Pitta Level</span>
            <span className="block text-lg font-bold mt-1 text-amber-950">{pitta}%</span>
          </div>
          <div className="bg-orange-50/50 p-2 rounded border border-orange-100">
            <span className="block font-sans text-[10px] uppercase text-orange-800 font-bold tracking-wider">Kapha Level</span>
            <span className="block text-lg font-bold mt-1 text-orange-950">{kapha}%</span>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-emerald-950 border-b pb-1.5 border-emerald-800/20 font-serif">Core Dietary Rules</h2>
          <div className="grid grid-cols-2 gap-6 mt-3">
            <div>
              <h3 className="font-sans font-bold text-xs uppercase text-emerald-800 tracking-wider">Foods to Favor</h3>
              <ul className="mt-2 space-y-1.5 text-sm list-disc pl-4 text-gray-700 font-sans">
                {printFavor.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-sans font-bold text-xs uppercase text-red-800 tracking-wider">Foods to Avoid</h3>
              <ul className="mt-2 space-y-1.5 text-sm list-disc pl-4 text-gray-700 font-sans">
                {printAvoid.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
          {profile.allergies.length > 0 && (
            <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg text-sm font-sans text-red-900">
              <strong>Declared Allergies (Excluded):</strong> {profile.allergies.join(', ')}
            </div>
          )}
        </div>

        {/* Template 1: 1-Day Cleanse Layout */}
        {isOneDay && plan?.days?.[0] && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-emerald-950 border-b pb-1.5 border-emerald-800/20 font-serif">1-Day Detailed Cleansing Schedule</h2>
            <div className="space-y-6">
              {[
                { time: '8:00 AM', type: '🌅 Breakfast', meal: plan.days[0].breakfast },
                { time: '12:30 PM', type: '🥗 Lunch', meal: plan.days[0].lunch },
                { time: '3:30 PM', type: '🍵 Snacks / Tea Time', meal: plan.days[0].snack },
                { time: '7:00 PM', type: '🌙 Dinner', meal: plan.days[0].dinner }
              ].map((m, idx) => (
                <div key={idx} className="border border-emerald-100 rounded-xl p-4 bg-emerald-50/10 font-sans space-y-2.5 page-break-inside-avoid">
                  <div className="flex justify-between items-center border-b border-emerald-100 pb-2">
                    <span className="text-sm font-bold text-emerald-900">{m.time} &nbsp;·&nbsp; {m.type}</span>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">{m.meal.confidenceScore}% Ayurvedic Match</span>
                  </div>
                  <h3 className="font-serif text-base font-bold text-gray-900">{m.meal.title}</h3>
                  <div className="text-xs text-gray-600 bg-white p-2.5 rounded border border-gray-100 grid grid-cols-4 gap-2 text-center font-sans">
                    <div>
                      <span className="block text-[10px] text-gray-400 font-semibold uppercase">Calories</span>
                      <span className="block font-bold text-emerald-950">{m.meal.nutritionSummary?.calories || '—'} kcal</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-gray-400 font-semibold uppercase">Protein</span>
                      <span className="block font-bold text-emerald-950">{m.meal.nutritionSummary?.protein || '—'} g</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-gray-400 font-semibold uppercase">Fat</span>
                      <span className="block font-bold text-emerald-950">{m.meal.nutritionSummary?.fat || '—'} g</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-gray-400 font-semibold uppercase">Carbs</span>
                      <span className="block font-bold text-emerald-950">{m.meal.nutritionSummary?.carbohydrates || '—'} g</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed font-sans">
                    <strong className="text-emerald-900 font-semibold font-serif">Ayurvedic Insight:</strong> {m.meal.reason}
                  </p>
                  {m.meal.instructions && (
                    <div className="text-xs text-gray-600 leading-relaxed bg-white/40 p-2.5 rounded border border-dashed border-gray-200 font-sans">
                      <strong className="text-emerald-900 font-semibold block mb-1 font-serif">Preparation & Cooking Notes:</strong>
                      {m.meal.instructions}
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="page-break-before:always pt-6">
              <h2 className="text-xl font-bold text-emerald-950 border-b pb-1.5 border-emerald-800/20 font-serif">Daily Dinacharya Rhythm</h2>
              <div className="mt-3 overflow-hidden border border-gray-200 rounded-lg">
                <table className="w-full text-left text-sm border-collapse font-sans">
                  <thead>
                    <tr className="bg-emerald-900 text-white font-semibold">
                      <th className="p-2 border-b">Time</th>
                      <th className="p-2 border-b">Activity</th>
                      <th className="p-2 border-b">Ayurvedic Insight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printDinacharya.map((d, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
                        <td className="p-2 border-b font-medium text-emerald-950">{d.time}</td>
                        <td className="p-2 border-b font-medium text-gray-900">{d.title}</td>
                        <td className="p-2 border-b text-gray-600 text-xs">{d.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Template 2: 7-Day Matrix Layout */}
        {isSevenDays && plan?.days && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-emerald-950 border-b pb-1.5 border-emerald-800/20 font-serif">7-Day Weekly Meal Matrix</h2>
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="w-full text-left text-xs border-collapse font-sans table-fixed">
                <thead>
                  <tr className="bg-emerald-900 text-white font-semibold">
                    <th className="p-2 border-b w-24">Meal</th>
                    {plan.days.map((d: any) => (
                      <th key={d.dayNumber} className="p-2 border-b text-center font-bold">Day {d.dayNumber}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white">
                    <td className="p-2 border-b font-bold bg-gray-50 text-emerald-950">🌅 Breakfast</td>
                    {plan.days.map((d: any) => (
                      <td key={d.dayNumber} className="p-2 border-b border-l text-center leading-tight">
                        <div className="font-semibold text-gray-900">{d.breakfast.title}</div>
                        <div className="text-[10px] text-emerald-800 mt-0.5">{d.breakfast.confidenceScore}% Match</div>
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-gray-50/30">
                    <td className="p-2 border-b font-bold bg-gray-50 text-emerald-950">🥗 Lunch</td>
                    {plan.days.map((d: any) => (
                      <td key={d.dayNumber} className="p-2 border-b border-l text-center leading-tight">
                        <div className="font-semibold text-gray-900">{d.lunch.title}</div>
                        <div className="text-[10px] text-emerald-800 mt-0.5">{d.lunch.confidenceScore}% Match</div>
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-white">
                    <td className="p-2 border-b font-bold bg-gray-50 text-emerald-950">🍵 Snacks / Tea Time</td>
                    {plan.days.map((d: any) => (
                      <td key={d.dayNumber} className="p-2 border-b border-l text-center leading-tight">
                        <div className="font-semibold text-gray-900">{d.snack.title}</div>
                        <div className="text-[10px] text-emerald-800 mt-0.5">{d.snack.confidenceScore}% Match</div>
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-gray-50/30">
                    <td className="p-2 border-b font-bold bg-gray-50 text-emerald-950">🌙 Dinner</td>
                    {plan.days.map((d: any) => (
                      <td key={d.dayNumber} className="p-2 border-b border-l text-center leading-tight">
                        <div className="font-semibold text-gray-900">{d.dinner.title}</div>
                        <div className="text-[10px] text-emerald-800 mt-0.5">{d.dinner.confidenceScore}% Match</div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="page-break-before:always pt-6">
              <h2 className="text-xl font-bold text-emerald-950 border-b pb-1.5 border-emerald-800/20 font-serif">Daily Dinacharya Rhythm</h2>
              <div className="mt-3 overflow-hidden border border-gray-200 rounded-lg">
                <table className="w-full text-left text-sm border-collapse font-sans">
                  <thead>
                    <tr className="bg-emerald-900 text-white font-semibold">
                      <th className="p-2 border-b">Time</th>
                      <th className="p-2 border-b">Activity</th>
                      <th className="p-2 border-b">Ayurvedic Insight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printDinacharya.map((d, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
                        <td className="p-2 border-b font-medium text-emerald-950">{d.time}</td>
                        <td className="p-2 border-b font-medium text-gray-900">{d.title}</td>
                        <td className="p-2 border-b text-gray-600 text-xs">{d.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Template 3: 30-Day Seasonal Planner Layout */}
        {isThirtyDays && plan?.days && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-emerald-950 border-b pb-1.5 border-emerald-800/20 font-serif">30-Day Seasonal Planner</h2>
            
            <div className="space-y-8">
              {[0, 1, 2, 3].map((weekNum) => {
                const startDay = weekNum * 7;
                const weekDays = plan.days.slice(startDay, startDay + 7);
                if (weekDays.length === 0) return null;
                return (
                  <div key={weekNum} className="border border-gray-200 rounded-xl p-5 bg-gray-50/10 font-sans space-y-4 page-break-inside-avoid">
                    <h3 className="font-bold text-emerald-950 font-serif border-b pb-2 text-base">
                      Week {weekNum + 1} Rotation (Days {startDay + 1} to {startDay + weekDays.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-700">
                      <div className="bg-white p-3 rounded-lg border border-gray-100 space-y-2">
                        <h4 className="font-bold text-emerald-900 font-serif uppercase tracking-wider text-[10px]">🌅 Breakfast Rotation</h4>
                        <ul className="space-y-1.5 list-disc pl-4">
                          <li><strong>Mon/Fri:</strong> {weekDays[0]?.breakfast?.title}</li>
                          <li><strong>Tue/Sat:</strong> {weekDays[1]?.breakfast?.title}</li>
                          <li><strong>Wed/Sun:</strong> {weekDays[2]?.breakfast?.title}</li>
                        </ul>
                      </div>
                      
                      <div className="bg-white p-3 rounded-lg border border-gray-100 space-y-2">
                        <h4 className="font-bold text-emerald-900 font-serif uppercase tracking-wider text-[10px]">🥗 Lunch Rotation</h4>
                        <ul className="space-y-1.5 list-disc pl-4">
                          <li><strong>Mon/Wed/Fri:</strong> {weekDays[0]?.lunch?.title}</li>
                          <li><strong>Tue/Thu/Sat:</strong> {weekDays[1]?.lunch?.title}</li>
                          <li><strong>Sunday Feast:</strong> {weekDays[2]?.lunch?.title}</li>
                        </ul>
                      </div>

                      <div className="bg-white p-3 rounded-lg border border-gray-100 space-y-2">
                        <h4 className="font-bold text-emerald-900 font-serif uppercase tracking-wider text-[10px]">🌙 Dinner Rotation</h4>
                        <ul className="space-y-1.5 list-disc pl-4">
                          <li><strong>Mon/Wed/Fri:</strong> {weekDays[0]?.dinner?.title}</li>
                          <li><strong>Tue/Thu/Sat:</strong> {weekDays[1]?.dinner?.title}</li>
                          <li><strong>Sunday Light:</strong> {weekDays[2]?.dinner?.title}</li>
                        </ul>
                      </div>

                      <div className="bg-white p-3 rounded-lg border border-gray-100 space-y-2">
                        <h4 className="font-bold text-emerald-900 font-serif uppercase tracking-wider text-[10px]">🍵 Snacks & Infusions</h4>
                        <ul className="space-y-1.5 list-disc pl-4">
                          <li><strong>Daily Tea Support:</strong> {weekDays[0]?.snack?.title}</li>
                          <li><strong>Alternative Snack:</strong> {weekDays[1]?.snack?.title}</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="page-break-before:always pt-6">
              <h2 className="text-xl font-bold text-emerald-950 border-b pb-1.5 border-emerald-800/20 font-serif">Daily Dinacharya Rhythm</h2>
              <div className="mt-3 overflow-hidden border border-gray-200 rounded-lg">
                <table className="w-full text-left text-sm border-collapse font-sans">
                  <thead>
                    <tr className="bg-emerald-900 text-white font-semibold">
                      <th className="p-2 border-b">Time</th>
                      <th className="p-2 border-b">Activity</th>
                      <th className="p-2 border-b">Ayurvedic Insight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printDinacharya.map((d, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
                        <td className="p-2 border-b font-medium text-emerald-950">{d.time}</td>
                        <td className="p-2 border-b font-medium text-gray-900">{d.title}</td>
                        <td className="p-2 border-b text-gray-600 text-xs">{d.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div>
          <h2 className="text-xl font-bold text-emerald-950 border-b pb-1.5 border-emerald-800/20 font-serif">Herbal Formulations & Ojas Support</h2>
          <div className="grid grid-cols-2 gap-4 mt-3">
            {printHerbs.map((h, i) => (
              <div key={i} className="border border-gray-200 p-3 rounded-lg bg-gray-50/50 font-sans text-sm">
                <h4 className="font-bold text-emerald-950 font-serif text-base">{h.name}</h4>
                <p className="text-gray-600 text-xs mt-0.5">{h.use}</p>
                <span className="inline-block mt-2 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">{h.dose}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center text-xs text-gray-400 font-sans pt-6 border-t border-gray-200">
          This document is generated by ArogyaDhanSampada. Consult an Ayurvedic expert for customized therapies.
        </div>
      </div>
    </>
  )
}
