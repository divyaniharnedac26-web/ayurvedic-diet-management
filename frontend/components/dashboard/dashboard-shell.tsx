'use client'

import { useState } from 'react'
import { BrandLogo, BrandMark } from '@/components/brand-logo'
import { OverviewTab } from '@/components/dashboard/overview-tab'
import { RecipesTab } from '@/components/dashboard/recipes-tab'
import { RecommendationsTab } from '@/components/dashboard/recommendations-tab'
import { AnalyticsTab } from '@/components/dashboard/analytics-tab'
import { ProfileTab } from '@/components/dashboard/profile-tab'
import type { UserProfile } from '@/lib/types'
import { WellnessProvider } from '@/lib/wellness-store'
import { BarChart3, LayoutDashboard, ScrollText, UserRound, UtensilsCrossed } from 'lucide-react'

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'recipes', label: 'Recipes', icon: UtensilsCrossed },
  { id: 'guidance', label: 'Guidance', icon: ScrollText },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: UserRound },
] as const

type TabId = (typeof navItems)[number]['id']

export function DashboardShell({
  profile,
  plan,
  onUpdate,
  onRetakePrakriti,
  onRetakeWellness,
  onSignOut,
}: {
  profile: UserProfile
  plan?: any
  onUpdate: (patch: Partial<UserProfile>) => void
  onRetakePrakriti: () => void
  onRetakeWellness: () => void
  onSignOut: () => void
}) {
  const [tab, setTab] = useState<TabId>('overview')

  return (
    <WellnessProvider>
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-[1400px] flex-col lg:flex-row">
        <aside className="sticky top-0 z-30 border-b border-border bg-card lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r print:hidden">
          <div className="flex items-center justify-between gap-4 px-6 py-5 lg:block">
            <div className="hidden lg:block">
              <BrandLogo />
            </div>
            <div className="lg:hidden">
              <BrandMark className="size-9" />
            </div>
            <nav
              aria-label="Dashboard sections"
              className="flex gap-1 overflow-x-auto lg:mt-8 lg:flex-col lg:gap-1.5 lg:overflow-visible"
            >
              {navItems.map((item) => {
                const active = tab === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-smooth ${
                      active
                        ? 'bg-gradient-hero text-primary-foreground shadow-[0_6px_16px_-4px_rgba(31,75,58,0.4)]'
                        : 'text-body hover:-translate-y-0.5 hover:bg-accent hover:text-[color:var(--terracotta)]'
                    }`}
                  >
                    <item.icon className="size-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="hidden px-6 lg:block">
            <div className="rounded-xl bg-mesh bg-accent p-4 ring-1 ring-[color:var(--gold)]/25">
              <p className="text-xs text-label">Active plan</p>
              <p className="mt-1 text-sm font-semibold text-[color:var(--terracotta)]">{profile.planScope}</p>
              <p className="mt-2 text-xs leading-relaxed text-body">
                {profile.season || 'Season pending'}
                {profile.city ? ` · ${profile.city}` : ''}
              </p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-8 md:px-8 lg:py-10 print:p-0 print:m-0">
          <div key={tab} className="animate-fade-rise">
            {tab === 'overview' && <OverviewTab profile={profile} plan={plan} />}
            {tab === 'recipes' && <RecipesTab profile={profile} />}
            {tab === 'guidance' && <RecommendationsTab plan={plan} />}
            {tab === 'analytics' && <AnalyticsTab />}
            {tab === 'profile' && (
              <ProfileTab
                profile={profile}
                onUpdate={onUpdate}
                onRetakePrakriti={onRetakePrakriti}
                onRetakeWellness={onRetakeWellness}
                onSignOut={onSignOut}
              />
            )}
          </div>
        </main>
      </div>
    </div>
    </WellnessProvider>
  )
}
