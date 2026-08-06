'use client'

import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand-logo'
import { DoshaExplainer } from '@/components/dosha-explainer'
import { HeroCarousel } from '@/components/hero-carousel'
import { Activity, ArrowRight, HeartPulse, Leaf, ShieldCheck, Sparkles, UtensilsCrossed } from 'lucide-react'

const pillars = [
  {
    icon: Sparkles,
    title: 'Dosha Profiling',
    body: 'A gentle assessment reveals your unique mind-body constitution.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Custom Recipes',
    body: 'Warming, cooling and balancing meals tailored to your nature.',
  },
  {
    icon: HeartPulse,
    title: 'Daily Wellness Tracker',
    body: 'Track water, sleep, movement and meditation with ease.',
  },
]

const steps = [
  { t: 'Create your profile', d: 'Share your vitals and choose your dietary path.' },
  { t: 'Set climate context', d: 'Detect your location so seasonal rules apply.' },
  { t: 'Assess your Prakriti', d: 'Take the guided quiz or upload a health report.' },
  { t: 'Receive your blueprint', d: 'Daily, weekly or 30-day regenerative guidance.' },
]

export function LandingScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6 py-4">
          <BrandLogo />
          <nav className="hidden items-center gap-8 text-sm text-body md:flex" aria-label="Main">
            <a className="transition-smooth hover:text-forest" href="#about">
              About
            </a>
            <a className="transition-smooth hover:text-forest" href="#doshas">
              The Doshas
            </a>
            <a className="transition-smooth hover:text-forest" href="#how">
              How it Works
            </a>
          </nav>
          <Button onClick={onStart} className="bg-forest text-primary-foreground transition-smooth hover:bg-sage">
            Login / Get Started
          </Button>
        </div>
      </header>

      <main>
        {/* HERO — badge, bold ink headline, muted-grey subhead, image on the right */}
        <section className="relative overflow-hidden" id="about">
          <div className="pointer-events-none absolute inset-0 bg-mesh" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(60%_80%_at_20%_0%,var(--tint),transparent)]" />
          <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-6 pb-20 pt-20 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[color:var(--tint)] px-4 py-1.5 text-xs font-semibold text-forest">
                <Leaf className="size-3.5" />
                Rooted in 5,000 years of Ayurveda
              </span>
              <h1 className="mt-7 text-balance font-serif text-5xl font-bold leading-[1.08] tracking-tight text-ink">
                Discover your natural dosha &amp;{' '}
                <span className="text-gradient-warm">tailored Ayurvedic diet</span>
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-[color:var(--grey-600)]">
                ArogyaDhanSampada reads your unique constitution and crafts a soothing plan of meals, herbs and daily
                rhythms to bring your body back into balance.
              </p>
              <div className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <Button
                  size="lg"
                  onClick={onStart}
                  className="group h-12 bg-forest px-7 text-base text-primary-foreground transition-smooth hover:bg-sage"
                >
                  Start My Health Assessment
                  <ArrowRight className="ml-1 size-4 transition-smooth group-hover:translate-x-1" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  nativeButton={false}
                  render={<a href="#how" />}
                  className="h-12 border-border bg-card px-7 text-base text-ink transition-smooth hover:bg-accent"
                >
                  See how it works
                </Button>
              </div>

              <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {pillars.map((p) => (
                  <article
                    key={p.title}
                    className="card-elevated group p-5 transition-smooth hover:-translate-y-1.5 hover:border-[color:var(--gold)]/60 hover:shadow-[0_16px_28px_-10px_rgba(181,80,44,0.25)]"
                  >
                    <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-forest transition-smooth group-hover:bg-gradient-warm group-hover:text-primary-foreground">
                      <p.icon className="size-4" />
                    </span>
                    <h3 className="mt-4 font-serif text-base font-semibold text-ink">{p.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-body">{p.body}</p>
                  </article>
                ))}
              </div>
            </div>

            <HeroCarousel />
          </div>
        </section>

        <DoshaExplainer />

        <section className="border-t border-border bg-[color:var(--amber-tint)]">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-14 sm:grid-cols-4">
            {[
              { n: '50,000+', l: 'Personalized diets delivered' },
              { n: '3', l: 'Doshas profiled precisely' },
              { n: '12', l: 'Seasonal rhythms tracked' },
              { n: '4.8/5', l: 'Average member rating' },
            ].map((s) => (
              <div key={s.l} className="text-center transition-smooth hover:-translate-y-1 sm:text-left">
                <p className="font-serif text-3xl font-bold text-gradient-warm">{s.n}</p>
                <p className="mt-1 text-xs leading-relaxed text-[color:var(--grey-600)]">{s.l}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="border-t border-border bg-[color:var(--grey-50)]">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="max-w-2xl">
              <h2 className="text-balance font-serif text-3xl font-semibold text-ink md:text-4xl">
                Four considered steps to your seasonal plan
              </h2>
              <p className="mt-3 text-body">
                No guesswork, no generic calorie counting — every recommendation traces back to your constitution and
                your climate.
              </p>
            </div>
            <ol className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-4">
              {steps.map((step, i) => (
                <li key={step.t} className="group">
                  <span className="flex size-9 items-center justify-center rounded-full bg-gradient-hero font-serif text-sm font-semibold text-[color:var(--grey-50)] transition-smooth group-hover:scale-110">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-serif text-lg font-semibold text-ink">{step.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-body">{step.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="card-elevated relative flex flex-col items-center gap-6 overflow-hidden px-8 py-16 text-center">
            <img
              src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1600&q=80"
              alt="A person practicing a calm morning yoga stretch at sunrise"
              className="absolute inset-0 size-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/80 to-ink/90" />
            <ShieldCheck className="relative size-9 text-[color:var(--mint)]" />
            <h2 className="relative max-w-2xl text-balance font-serif text-3xl font-semibold text-[color:var(--grey-50)]">
              Your constitution is unique. Your plan should be too.
            </h2>
            <p className="relative max-w-xl text-pretty text-sm leading-relaxed text-[color:var(--grey-200)]">
              Begin with a short assessment and receive a plan calibrated to your Agni, your dosha balance and the
              season you are living in right now.
            </p>
            <Button
              size="lg"
              onClick={onStart}
              className="shimmer-btn group relative h-12 bg-gradient-warm px-7 text-base text-[color:var(--grey-50)] transition-smooth hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-6px_rgba(216,154,62,0.5)]"
            >
              <Activity className="mr-1 size-4" />
              Begin Health Profiling
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-label sm:flex-row">
          <BrandLogo showTagline={false} />
          <p>© {new Date().getFullYear()} ArogyaDhanSampada. Guidance, not a substitute for medical care.</p>
        </div>
      </footer>
    </div>
  )
}
