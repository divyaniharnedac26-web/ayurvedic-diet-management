'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { UserProfile } from '@/lib/types'
import { dinacharya, herbs } from '@/lib/ayur-data'
import { Clock, LogOut, RefreshCw, Sprout, User } from 'lucide-react'

export function ProfileTab({
  profile,
  onUpdate,
  onRetakePrakriti,
  onRetakeWellness,
  onSignOut,
}: {
  profile: UserProfile
  onUpdate: (patch: Partial<UserProfile>) => void
  onRetakePrakriti: () => void
  onRetakeWellness: () => void
  onSignOut: () => void
}) {
  const initials =
    (profile.name || 'Jane Doe')
      .split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'JD'

  const fields: { key: keyof UserProfile; label: string; type?: string }[] = [
    { key: 'name', label: 'Full name' },
    { key: 'email', label: 'Email address', type: 'email' },
    { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
    { key: 'gender', label: 'Gender' },
    { key: 'height', label: 'Height (cm)', type: 'number' },
    { key: 'weight', label: 'Weight (kg)', type: 'number' },
  ]

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-semibold text-forest">Profile &amp; Daily Routine</h1>
        <p className="mt-2 text-sm text-body">
          Keep your vitals current so your seasonal plan stays accurate, and follow your Dinacharya rhythm.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section className="card-elevated p-7">
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="inline-flex size-14 items-center justify-center rounded-full bg-forest font-serif text-lg font-semibold text-primary-foreground"
            >
              {initials}
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-serif text-xl font-semibold text-forest">{profile.name || 'Jane Doe'}</h2>
              <p className="truncate text-sm text-label">{profile.email || 'jane@example.com'}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label htmlFor={`profile-${f.key}`} className="text-xs text-label">
                  {f.label}
                </Label>
                <Input
                  id={`profile-${f.key}`}
                  type={f.type ?? 'text'}
                  value={String(profile[f.key] ?? '')}
                  onChange={(e) => onUpdate({ [f.key]: e.target.value } as Partial<UserProfile>)}
                  className="h-11 border-border bg-background"
                />
              </div>
            ))}
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-3 rounded-xl bg-accent p-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-label">Dietary path</dt>
              <dd className="mt-0.5 text-sm font-medium text-forest">
                {profile.diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-label">Climate zone</dt>
              <dd className="mt-0.5 text-sm font-medium text-forest">
                {profile.city ? `${profile.city}, ${profile.state}` : 'Not set'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-label">Active plan</dt>
              <dd className="mt-0.5 text-sm font-medium text-forest">{profile.planScope}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={onRetakePrakriti} className="h-11 flex-1 bg-forest text-primary-foreground transition-smooth hover:bg-sage">
                <RefreshCw className="mr-1.5 size-4" />
                Retake Prakriti
              </Button>
              <Button onClick={onRetakeWellness} className="h-11 flex-1 bg-forest text-primary-foreground transition-smooth hover:bg-sage">
                <RefreshCw className="mr-1.5 size-4" />
                Retake Wellness
              </Button>
            </div>
            <Button
              onClick={onSignOut}
              variant="outline"
              className="h-11 w-full border-border bg-card text-forest transition-smooth hover:bg-accent"
            >
              <LogOut className="mr-1.5 size-4" />
              Sign out
            </Button>
          </div>
        </section>

        <div className="space-y-6">
          <section className="card-elevated p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-sage">
                <Clock className="size-4" />
              </span>
              <div>
                <h2 className="font-serif text-xl font-semibold text-forest">Dinacharya</h2>
                <p className="text-xs text-label">Your ideal daily rhythm</p>
              </div>
            </div>
            <ol className="mt-5 space-y-3">
              {dinacharya.map((d) => (
                <li
                  key={d.time}
                  className="flex items-start gap-4 rounded-xl border border-border bg-background px-4 py-3 transition-smooth hover:border-mint/60 hover:bg-accent/50"
                >
                  <span className="w-16 shrink-0 font-mono text-xs font-semibold text-sage">{d.time}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{d.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-body">{d.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="card-elevated p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-sage">
                <Sprout className="size-4" />
              </span>
              <div>
                <h2 className="font-serif text-xl font-semibold text-forest">Supportive Herbs</h2>
                <p className="text-xs text-label">Discuss with your practitioner before starting</p>
              </div>
            </div>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {herbs.map((h) => (
                <li key={h.name} className="rounded-xl bg-accent px-4 py-3">
                  <p className="text-sm font-semibold text-forest">{h.name}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-body">{h.use}</p>
                </li>
              ))}
            </ul>
          </section>

          <p className="flex items-start gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs leading-relaxed text-label">
            <User className="mt-0.5 size-3.5 shrink-0" />
            ArogyaDhanSampada offers educational Ayurvedic guidance. It is not a substitute for diagnosis or treatment
            by a qualified medical professional.
          </p>
        </div>
      </div>
    </div>
  )
}
