'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { OnboardingShell } from '@/components/screens/onboarding-shell'
import { locationData, seasonByMonth } from '@/lib/ayur-data'
import type { UserProfile } from '@/lib/types'
import { CheckCircle2, Loader2, MapPin, Sun, Thermometer } from 'lucide-react'

type Props = {
  profile: UserProfile
  onUpdate: (patch: Partial<UserProfile>) => void
  onContinue: () => void
  onBack: () => void
}

export function ClimateScreen({ profile, onUpdate, onContinue, onBack }: Props) {
  const [detecting, setDetecting] = useState(false)
  const [detected, setDetected] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)

  const states = profile.country ? Object.keys(locationData[profile.country] ?? {}) : []
  const cities = profile.country && profile.state ? (locationData[profile.country]?.[profile.state] ?? []) : []
  const ready = Boolean(profile.country && profile.state && profile.city)

  function applyFallback() {
    onUpdate({
      country: 'India',
      state: 'Maharashtra',
      city: 'Pune',
      season: seasonByMonth[new Date().getMonth()],
    })
    setDetected(true)
  }

  async function detect() {
    setDetecting(true)
    setLocationError(null)

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationError('Location services are not available in this browser — please set your city manually.')
      applyFallback()
      setDetecting(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          // Free, key-less reverse-geocoding service — resolves the actual city/state/country
          // from the browser's real coordinates rather than a hard-coded location.
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
          )
          const data = await res.json()
          const country: string = data.countryName || 'India'
          const state: string = data.principalSubdivision || 'Maharashtra'
          const city: string = data.city || data.locality || 'Pune'

          onUpdate({
            country,
            state,
            city,
            season: seasonByMonth[new Date().getMonth()],
          })
          setDetected(true)
        } catch {
          setLocationError('Could not resolve your city from GPS coordinates — please set it manually below.')
          applyFallback()
        } finally {
          setDetecting(false)
        }
      },
      () => {
        setLocationError('Location permission was denied — please select your country, state and city manually.')
        setDetecting(false)
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }

  return (
    <OnboardingShell
      step={2}
      totalSteps={5}
      eyebrow="Climate Context"
      title="Where are you living right now?"
      description="Ayurveda prioritizes seasonal and climate conditions (Rutu) when generating dietary rules. Your location determines which qualities we balance."
      onBack={onBack}
    >
      <div className="card-elevated p-7">
        <Button
          type="button"
          onClick={detect}
          disabled={detecting}
          className="h-11 w-full bg-forest text-primary-foreground transition-smooth hover:bg-sage"
        >
          {detecting ? <Loader2 className="mr-1 size-4 animate-spin" /> : <MapPin className="mr-1 size-4" />}
          {detecting ? 'Detecting your climate zone…' : 'Detect My Current Location'}
        </Button>

        {detected && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-accent px-4 py-3 text-sm text-forest animate-fade-rise">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-veg" />
            <p>
              Location set to <strong>{profile.city}</strong>, {profile.state}, {profile.country}. Current season
              detected as <strong>{profile.season}</strong>.
            </p>
          </div>
        )}

        {locationError && (
          <div className="mt-4 rounded-xl bg-[color:var(--amber-tint)] px-4 py-3 text-sm text-[color:var(--clay)] animate-fade-rise">
            {locationError}
          </div>
        )}

        <div className="my-7 flex items-center gap-4">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs uppercase tracking-widest text-label">or set manually</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Selector
            id="country"
            label="Country"
            value={profile.country}
            options={Object.keys(locationData)}
            onChange={(v) => onUpdate({ country: v, state: '', city: '' })}
          />
          <Selector
            id="state"
            label="State"
            value={profile.state}
            options={states}
            disabled={!profile.country}
            onChange={(v) => onUpdate({ state: v, city: '' })}
          />
          <Selector
            id="city"
            label="City"
            value={profile.city}
            options={cities}
            disabled={!profile.state}
            onChange={(v) => onUpdate({ city: v, season: seasonByMonth[new Date().getMonth()] })}
          />
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InfoTile icon={Sun} label="Detected Rutu" value={profile.season || 'Awaiting location'} />
          <InfoTile
            icon={Thermometer}
            label="Dominant qualities"
            value={profile.season ? 'Warm · Light · Slightly dry' : '—'}
          />
        </div>
      </div>

      <Button
        onClick={onContinue}
        disabled={!ready}
        className="mt-7 h-11 w-full bg-forest text-primary-foreground transition-smooth hover:bg-sage sm:w-auto sm:px-8"
      >
        Save Climate Context
      </Button>
    </OnboardingShell>
  )
}

function Selector({
  id,
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  id: string
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
  disabled?: boolean
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </Label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground transition-smooth outline-none focus-visible:border-mint focus-visible:ring-[3px] focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:bg-background disabled:text-label"
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  )
}

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Sun
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3">
      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-sage">
        <Icon className="size-4" />
      </span>
      <div>
        <p className="text-xs text-label">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  )
}
