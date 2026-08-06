'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/brand-logo'
import type { UserProfile } from '@/lib/types'
import type { DietType } from '@/lib/ayur-data'
import { cn } from '@/lib/utils'
import { ArrowLeft, ArrowRight, Beef, Check, HeartPulse, Leaf, Plus, Quote, ShieldAlert, X } from 'lucide-react'

type Props = {
  profile: UserProfile
  onUpdate: (patch: Partial<UserProfile>) => void
  onSignIn: () => void
  onSignUp: () => void
  onBack: () => void
}

const genders = ['Female', 'Male', 'Non-binary', 'Prefer not to say']

const allergyOptions = ['Nuts', 'Dairy', 'Gluten', 'Soy', 'Sesame', 'Nightshades', 'Seafood']

export function AuthScreen({ profile, onUpdate, onSignIn, onSignUp, onBack }: Props) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup')
  const [customAllergy, setCustomAllergy] = useState('')
  const isSignUp = mode === 'signup'

  const dietCards: { key: DietType; title: string; body: string; icon: typeof Leaf }[] = [
    { key: 'veg', title: 'Strict Vegetarian', body: 'Plant-based, dairy and ghee included', icon: Leaf },
    { key: 'nonveg', title: 'Non-Vegetarian', body: 'Includes light meat, fish and eggs', icon: Beef },
  ]

  const toggleAllergy = (a: string) => {
    const has = profile.allergies.includes(a)
    onUpdate({ allergies: has ? profile.allergies.filter((x) => x !== a) : [...profile.allergies, a] })
  }

  const addCustomAllergy = () => {
    const value = customAllergy.trim()
    if (!value || profile.allergies.includes(value)) return
    onUpdate({ allergies: [...profile.allergies, value] })
    setCustomAllergy('')
  }

  return (
    <div className="flex min-h-screen items-stretch bg-background">
      <aside className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-ink p-12 lg:flex">
        {/* Atmospheric background photo — vibrant spices, clearly visible */}
        <img
          src="https://images.unsplash.com/photo-1506368249639-73a05d6f6488?auto=format&fit=crop&w=1200&q=80"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/55 to-ink/85" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-ink/40" />

        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full border border-[color:var(--mint)]/20" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full border border-[color:var(--mint)]/15" />

        <div className="relative flex items-start justify-between gap-4">
          <BrandLogo tone="light" />

          {/* Floating accent photo — small collage-style card for extra visual texture */}
          <div className="hidden rotate-3 overflow-hidden rounded-2xl border-2 border-white/20 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.6)] xl:block">
            <img
              src="https://images.unsplash.com/photo-1492552085122-36706c238263?auto=format&fit=crop&w=400&q=80"
              alt="Herbs being ground in a traditional mortar and pestle"
              className="size-28 object-cover"
            />
          </div>
        </div>

        <div className="relative max-w-md rounded-2xl border border-white/10 bg-white/[0.08] p-7 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] backdrop-blur-md">
          <Quote className="size-8 text-[color:var(--mint)]" />
          <h2 className="mt-5 text-balance font-serif text-3xl font-semibold leading-tight text-[color:var(--tint)]">
            When diet is wrong, medicine is of no use. When diet is correct, medicine is of no need.
          </h2>
          <p className="mt-4 text-xs font-medium uppercase tracking-widest text-[color:var(--mint)]">
            — Ayurvedic Proverb
          </p>
        </div>

        <ul className="relative space-y-3 text-sm text-[color:var(--mint)]">
          {['Prakriti & Agni diagnosis', 'Climate-aware seasonal menus', 'Weekly regeneration of your plan'].map((t) => (
            <li key={t} className="flex items-center gap-2.5">
              <Check className="size-4" />
              {t}
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex flex-1 items-center justify-center overflow-y-auto bg-card px-6 py-12">
        <div className="w-full max-w-lg animate-fade-rise">
          <button
            type="button"
            onClick={onBack}
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-label transition-smooth hover:text-forest"
          >
            <ArrowLeft className="size-4" />
            Back to home
          </button>

          <h1 className="font-serif text-3xl font-semibold text-forest">
            {isSignUp ? 'Create your health profile' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-body">
            {isSignUp
              ? 'A few essentials so we can calibrate your constitution accurately.'
              : 'Sign in to continue your seasonal plan.'}
          </p>

          <div className="mt-7 inline-flex rounded-xl border border-border bg-background p-1" role="tablist">
            {(
              [
                ['signin', 'Sign In'],
                ['signup', 'Create Account'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                onClick={() => setMode(key)}
                className={cn(
                  'rounded-lg px-5 py-2 text-sm font-medium transition-smooth',
                  mode === key ? 'bg-forest text-primary-foreground shadow-sm' : 'text-body hover:text-forest',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <form
            className="mt-7 space-y-5"
            onSubmit={(e) => {
              e.preventDefault()
              if (isSignUp) {
                onSignUp()
              } else {
                onSignIn()
              }
            }}
          >
            {isSignUp && (
              <Field label="Full Name" id="name">
                <Input
                  id="name"
                  required
                  placeholder="Jane Doe"
                  value={profile.name}
                  onChange={(e) => onUpdate({ name: e.target.value })}
                />
              </Field>
            )}

            <Field label="Email Address" id="email">
              <Input
                id="email"
                type="email"
                required
                placeholder="jane@example.com"
                value={profile.email}
                onChange={(e) => onUpdate({ email: e.target.value })}
              />
            </Field>

            <Field label="Password" id="password">
              <Input
                id="password"
                type="password"
                required
                placeholder="••••••••"
                value={profile.password}
                onChange={(e) => onUpdate({ password: e.target.value })}
              />
            </Field>

            {isSignUp && (
              <>
                <div className="border-t border-border pt-5">
                  <h2 className="font-serif text-lg font-semibold text-forest">Health &amp; Vitals</h2>
                  <p className="mt-1 text-xs text-label">
                    This grounds your Prakriti assessment and keeps every recommendation safe for you.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Date of Birth" id="dateOfBirth">
                    <Input
                      id="dateOfBirth"
                      type="date"
                      required
                      placeholder="YYYY-MM-DD"
                      value={profile.dateOfBirth}
                      onChange={(e) => onUpdate({ dateOfBirth: e.target.value })}
                    />
                  </Field>
                  <Field label="Gender" id="gender">
                    <select
                      id="gender"
                      value={profile.gender}
                      onChange={(e) => onUpdate({ gender: e.target.value })}
                      className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground transition-smooth outline-none focus-visible:border-mint focus-visible:ring-[3px] focus-visible:ring-ring/30"
                    >
                      <option value="">Select</option>
                      {genders.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Height (cm)" id="height">
                    <Input
                      id="height"
                      type="number"
                      placeholder="167"
                      value={profile.height}
                      onChange={(e) => onUpdate({ height: e.target.value })}
                    />
                  </Field>
                  <Field label="Weight (kg)" id="weight">
                    <Input
                      id="weight"
                      type="number"
                      placeholder="64"
                      value={profile.weight}
                      onChange={(e) => onUpdate({ weight: e.target.value })}
                    />
                  </Field>
                </div>

                <fieldset>
                  <legend className="text-sm font-medium text-foreground">Dietary Preference</legend>
                  <p className="mt-1 text-xs text-label">This shapes every recipe and recommendation you receive.</p>
                  <div className="mt-3 grid grid-cols-2 gap-4">
                    {dietCards.map((card) => {
                      const active = profile.diet === card.key
                      const veg = card.key === 'veg'
                      return (
                        <button
                          key={card.key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onUpdate({ diet: card.key })}
                          className={cn(
                            'rounded-xl border p-4 text-left transition-smooth',
                            active
                              ? veg
                                ? 'border-veg bg-veg-tint shadow-sm'
                                : 'border-nonveg bg-nonveg-tint shadow-sm'
                              : 'border-border bg-card hover:border-mint/60 hover:bg-accent/60',
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className={cn('size-2.5 rounded-full', veg ? 'bg-veg' : 'bg-nonveg')}
                              aria-hidden="true"
                            />
                            <card.icon className={cn('size-4', veg ? 'text-veg' : 'text-nonveg')} />
                          </span>
                          <span className="mt-2.5 block text-sm font-semibold text-foreground">{card.title}</span>
                          <span className="mt-1 block text-xs leading-relaxed text-label">{card.body}</span>
                        </button>
                      )
                    })}
                  </div>
                </fieldset>

                <Field label="Ongoing Treatments / Medical Conditions" id="treatments">
                  <div className="relative">
                    <HeartPulse className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-label" />
                    <textarea
                      id="treatments"
                      rows={2}
                      placeholder="e.g. thyroid medication, managing hypertension, physiotherapy for knee…"
                      value={profile.ongoingTreatments}
                      onChange={(e) => onUpdate({ ongoingTreatments: e.target.value })}
                      className="w-full resize-none rounded-lg border border-input bg-card py-2 pl-9 pr-3 text-sm text-foreground transition-smooth outline-none placeholder:text-muted-foreground focus-visible:border-mint focus-visible:ring-[3px] focus-visible:ring-ring/30"
                    />
                  </div>
                </Field>

                <fieldset>
                  <legend className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <ShieldAlert className="size-3.5 text-label" />
                    Specific Allergies
                  </legend>
                  <p className="mt-1 text-xs text-label">
                    Selected allergens are excluded from every recipe and recommendation.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {allergyOptions.map((a) => {
                      const active = profile.allergies.includes(a)
                      return (
                        <button
                          key={a}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleAllergy(a)}
                          className={cn(
                            'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-smooth',
                            active
                              ? 'border-forest bg-forest text-primary-foreground'
                              : 'border-border bg-card text-body hover:border-mint/60 hover:bg-accent/60',
                          )}
                        >
                          {a}
                        </button>
                      )
                    })}
                    {profile.allergies
                      .filter((a) => !allergyOptions.includes(a))
                      .map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => toggleAllergy(a)}
                          className="inline-flex items-center gap-1 rounded-full border border-forest bg-forest px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-smooth"
                        >
                          {a}
                          <X className="size-3" />
                        </button>
                      ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Input
                      placeholder="Add a custom allergy…"
                      value={customAllergy}
                      onChange={(e) => setCustomAllergy(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addCustomAllergy()
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={addCustomAllergy}
                      className="h-8 shrink-0 border-border bg-card text-forest"
                      aria-label="Add custom allergy"
                    >
                      <Plus className="size-4" />
                    </Button>
                  </div>
                </fieldset>
              </>
            )}

            <Button
              type="submit"
              className="group h-11 w-full bg-forest text-primary-foreground transition-smooth hover:bg-sage"
            >
              {isSignUp ? 'Continue to Climate Setup' : 'Sign In to Dashboard'}
              <ArrowRight className="ml-1 size-4 transition-smooth group-hover:translate-x-1" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </Label>
      {children}
    </div>
  )
}
