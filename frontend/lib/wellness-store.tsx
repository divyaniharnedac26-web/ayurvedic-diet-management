import { createContext, useContext, useMemo, useState, useEffect, type ReactNode } from 'react'
import { ProgressService } from '@/lib/api/progressService'

export type WellnessState = {
  waterMl: number
  meditationMin: number
  sleepHrs: number
  steps: number
}

const TARGETS = { waterMl: 2500, meditationMin: 20, sleepHrs: 8, steps: 8000 }

type WellnessContextValue = {
  state: WellnessState
  targets: typeof TARGETS
  setWaterMl: (fn: (v: number) => number) => void
  setMeditationMin: (fn: (v: number) => number) => void
  setSleepHrs: (fn: (v: number) => number) => void
  setSteps: (fn: (v: number) => number) => void
  /** 0-100 composite adherence score derived live from today's logs */
  todayDigestion: number
  todayEnergy: number
  todayAdherencePct: number
}

const WellnessContext = createContext<WellnessContextValue | null>(null)

export function WellnessProvider({ children }: { children: ReactNode }) {
  const [waterMl, setWaterMlState] = useState(1250)
  const [meditationMin, setMeditationMinState] = useState(12)
  const [sleepHrs, setSleepHrsState] = useState(6.5)
  const [steps, setStepsState] = useState(4200)

  // Load metrics from backend on mount
  useEffect(() => {
    const loadBackendMetrics = async () => {
      try {
        const today = await ProgressService.getToday()
        if (today) {
          if (typeof today.waterIntakeMl === 'number') setWaterMlState(today.waterIntakeMl)
          if (typeof today.meditationMins === 'number') setMeditationMinState(today.meditationMins)
          if (typeof today.sleepHours === 'number') setSleepHrsState(today.sleepHours)
          if (typeof today.stepsWalked === 'number') setStepsState(today.stepsWalked)
        }
      } catch (err) {
        console.error('Failed to load metrics from progress backend:', err)
      }
    }
    loadBackendMetrics()
  }, [])

  // Sync state to local storage for persistence across tab refresh/reloads
  useMemo(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('arogya_wellness_state')
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          if (typeof parsed.waterMl === 'number') setWaterMlState(parsed.waterMl)
          if (typeof parsed.meditationMin === 'number') setMeditationMinState(parsed.meditationMin)
          if (typeof parsed.sleepHrs === 'number') setSleepHrsState(parsed.sleepHrs)
          if (typeof parsed.steps === 'number') setStepsState(parsed.steps)
        } catch (e) {}
      }
    }
  }, [])

  const saveState = (updated: Partial<WellnessState>) => {
    if (typeof window !== 'undefined') {
      const current = { waterMl, meditationMin, sleepHrs, steps, ...updated }
      localStorage.setItem('arogya_wellness_state', JSON.stringify(current))
    }
  }

  const setWaterMl = (fn: (v: number) => number) => setWaterMlState((v) => {
    const next = Math.max(0, fn(v))
    saveState({ waterMl: next })
    ProgressService.logProgress({ waterIntakeMl: next, waterTargetMl: TARGETS.waterMl }).catch(() => {})
    return next
  })
  
  const setMeditationMin = (fn: (v: number) => number) => setMeditationMinState((v) => {
    const next = Math.max(0, fn(v))
    saveState({ meditationMin: next })
    ProgressService.logProgress({ meditationMins: next, meditationTargetMins: TARGETS.meditationMin }).catch(() => {})
    return next
  })
  
  const setSleepHrs = (fn: (v: number) => number) => setSleepHrsState((v) => {
    const next = Math.max(0, +fn(v).toFixed(1))
    saveState({ sleepHrs: next })
    ProgressService.logProgress({ sleepHours: next, sleepTargetHours: TARGETS.sleepHrs }).catch(() => {})
    return next
  })
  
  const setSteps = (fn: (v: number) => number) => setStepsState((v) => {
    const next = Math.max(0, fn(v))
    saveState({ steps: next })
    ProgressService.logProgress({ stepsWalked: next, stepsTarget: TARGETS.steps }).catch(() => {})
    return next
  })

  const value = useMemo<WellnessContextValue>(() => {
    const waterPct = Math.min(100, (waterMl / TARGETS.waterMl) * 100)
    const meditationPct = Math.min(100, (meditationMin / TARGETS.meditationMin) * 100)
    const sleepPct = Math.min(100, (sleepHrs / TARGETS.sleepHrs) * 100)
    const stepsPct = Math.min(100, (steps / TARGETS.steps) * 100)

    // Digestion responds most to hydration + sleep; energy responds most to movement + meditation.
    const todayDigestion = Math.round(waterPct * 0.5 + sleepPct * 0.5)
    const todayEnergy = Math.round(stepsPct * 0.55 + meditationPct * 0.45)
    const todayAdherencePct = Math.round((waterPct + meditationPct + sleepPct + stepsPct) / 4)

    return {
      state: { waterMl, meditationMin, sleepHrs, steps },
      targets: TARGETS,
      setWaterMl,
      setMeditationMin,
      setSleepHrs,
      setSteps,
      todayDigestion,
      todayEnergy,
      todayAdherencePct,
    }
  }, [waterMl, meditationMin, sleepHrs, steps])

  return <WellnessContext.Provider value={value}>{children}</WellnessContext.Provider>
}

export function useWellness() {
  const ctx = useContext(WellnessContext)
  if (!ctx) throw new Error('useWellness must be used within a WellnessProvider')
  return ctx
}
