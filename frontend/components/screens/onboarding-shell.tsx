'use client'

import { BrandLogo } from '@/components/brand-logo'
import { cn } from '@/lib/utils'
import { ArrowLeft } from 'lucide-react'

export function OnboardingShell({
  step,
  totalSteps,
  eyebrow,
  title,
  description,
  onBack,
  children,
  className,
}: {
  step?: number
  totalSteps?: number
  eyebrow?: string
  title: string
  description?: string
  onBack?: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70 bg-card/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <BrandLogo />
          {step && totalSteps ? (
            <p className="text-xs font-medium tracking-wide text-label">
              Step {step} of {totalSteps}
            </p>
          ) : null}
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col px-6 py-14">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-6 inline-flex w-fit items-center gap-1.5 text-sm text-label transition-smooth hover:text-forest"
          >
            <ArrowLeft className="size-4" />
            Back
          </button>
        )}
        <div className={cn('animate-fade-rise', className)}>
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage">{eyebrow}</p>}
          <h1 className="mt-2 text-balance font-serif text-3xl font-semibold text-forest md:text-4xl">{title}</h1>
          {description && <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-body">{description}</p>}
          <div className="mt-9">{children}</div>
        </div>
      </main>
    </div>
  )
}
