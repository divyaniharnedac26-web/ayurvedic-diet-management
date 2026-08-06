'use client'

import { OnboardingShell } from '@/components/screens/onboarding-shell'
import { ArrowRight, ClipboardList, FolderUp } from 'lucide-react'

export function MethodScreen({
  onSelect,
  onBack,
}: {
  onSelect: (method: 'quiz' | 'upload') => void
  onBack: () => void
}) {
  const cards = [
    {
      key: 'quiz' as const,
      icon: ClipboardList,
      title: 'Interactive Ayurvedic Assessment',
      body: 'A six-step guided evaluation analysing your Agni, Prakriti and lifestyle habits — one question at a time.',
      meta: '6 steps · about 3 minutes',
    },
    {
      key: 'upload' as const,
      icon: FolderUp,
      title: 'Upload Prescription or Health Report',
      body: 'Drop in a PDF or image of an existing report and we will extract your health markers automatically.',
      meta: 'PDF, JPG or PNG · up to 10 MB',
    },
  ]

  return (
    <OnboardingShell
      step={3}
      totalSteps={5}
      eyebrow="Assessment Method"
      title="How would you like to build your Ayurvedic profile?"
      description="Both paths lead to the same depth of analysis — choose whichever fits the information you already have."
      onBack={onBack}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {cards.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => onSelect(c.key)}
            className="card-elevated group flex flex-col p-7 text-left transition-smooth hover:-translate-y-1 hover:border-mint/70 hover:bg-accent/40"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-xl bg-accent text-forest transition-smooth group-hover:bg-forest group-hover:text-primary-foreground">
              <c.icon className="size-5" />
            </span>
            <h3 className="mt-5 font-serif text-xl font-semibold text-forest">{c.title}</h3>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-body">{c.body}</p>
            <span className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-medium text-label">
              {c.meta}
              <ArrowRight className="size-4 text-sage transition-smooth group-hover:translate-x-1" />
            </span>
          </button>
        ))}
      </div>
    </OnboardingShell>
  )
}
