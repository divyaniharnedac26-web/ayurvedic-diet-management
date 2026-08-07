'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FoodAiService } from '@/lib/api/foodAiService'
import type { UserProfile } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Clock, Flame, Soup, Loader2 } from 'lucide-react'
import type { Recipe } from '@/lib/ayur-data'

const filters = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Teas & Elixirs'] as const

export function RecipesTab({ profile }: { profile: UserProfile }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const [visible, setVisible] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [open, setOpen] = useState<Recipe | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({})
  const [modalImageBroken, setModalImageBroken] = useState(false)

  useEffect(() => {
    setModalImageBroken(false)
  }, [open])

  // Map singular/plural between frontend tabs and backend values
  const mapMealType = (val: string): 'Breakfast' | 'Lunch' | 'Dinner' | 'Teas & Elixirs' => {
    if (!val) return 'Lunch'
    const v = val.toLowerCase().trim()
    if (v.includes('breakfast')) return 'Breakfast'
    if (v.includes('lunch')) return 'Lunch'
    if (v.includes('dinner') || v.includes('supper')) return 'Dinner'
    if (v.includes('tea') || v.includes('snack') || v.includes('elixir')) return 'Teas & Elixirs'
    return 'Lunch'
  }

  // Parse instructions and ingredients
  const parseIngredients = (str: string): string[] => {
    if (!str) return []
    return str.split(/,|\n/).map((s) => s.trim()).filter(Boolean)
  }

  const parseSteps = (str: string): string[] => {
    if (!str) return []
    return str.split(/\.\s+|\n+/).map((s) => s.trim()).filter(Boolean)
  }

  useEffect(() => {
    const fetchRecipes = async () => {
      setLoading(true)
      try {
        const data = await FoodAiService.getMenu(profile.diet, filter, 0, 100)
        const mapped = data.map((item: any) => ({
          id: String(item.id),
          title: item.title,
          meal: mapMealType(item.mealType),
          dosha: item.doshaEffect || 'Tri-Doshic',
          time: item.totalTimeInMins ? `${item.totalTimeInMins} min` : '30 min',
          diet: item.dietType || item.diet || 'veg',
          image: item.image,
          summary: item.summary
        }))
        setVisible(mapped)
      } catch (err) {
        console.error('Failed to load recipes menu:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchRecipes()
  }, [filter, profile.diet])

  const handleRecipeClick = async (item: any) => {
    setDetailLoading(true)
    try {
      const res = await FoodAiService.getRecipeRecommendation(item.id)
      const recipeObj: Recipe = {
        id: String(res.id || item.id),
        title: res.title || item.title,
        meal: mapMealType(res.mealType || item.meal),
        dosha: res.dosha || item.dosha || 'Tri-Doshic',
        time: res.time || item.time || '30 min',
        diet: res.diet || item.diet || 'veg',
        image: res.image || item.image || '/placeholder.svg',
        summary: res.reason || res.summary || item.summary || '',
        ingredients: parseIngredients(res.ingredients),
        steps: parseSteps(res.instructions),
        benefits: res.benefits || [],
        risks: res.risks || [],
        nutrition: res.nutritionSummary || null,
        substitutions: (res.ingredientChanges || []).map((c: any) => ({
          original: c.original,
          substitute: c.substitute,
          reason: c.reason
        })),
        references: (res.bookReferences || []).map((r: any) => ({
          book: r.book,
          chapter: r.chapter,
          page: r.page
        }))
      }
      setOpen(recipeObj)
    } catch (err) {
      console.error('Failed to load recipe details:', err)
    } finally {
      setDetailLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest">Recipes Library</h1>
          <p className="mt-2 text-sm text-body">
            Season-aware preparations filtered for your{' '}
            <strong className="font-semibold text-forest">
              {profile.diet === 'veg' ? 'strict vegetarian' : 'non-vegetarian'}
            </strong>{' '}
            path.
          </p>
        </div>
        {detailLoading && (
          <div className="flex items-center gap-2 text-xs text-sage font-medium bg-accent/40 px-3 py-1.5 rounded-full animate-pulse">
            <Loader2 className="size-3.5 animate-spin" />
            Loading details...
          </div>
        )}
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Recipe categories">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              'rounded-full border px-4 py-2 text-sm font-medium transition-smooth',
              filter === f
                ? 'border-forest bg-forest text-primary-foreground shadow-sm'
                : 'border-border bg-card text-body hover:border-mint/60 hover:bg-accent',
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col justify-center items-center h-64 gap-3">
          <Loader2 className="size-8 text-mint animate-spin" />
          <span className="text-sm text-label animate-pulse">Fetching fresh Ayurvedic recipes...</span>
        </div>
      ) : visible.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-2xl border border-dashed border-border/80 shadow-sm">
          <Soup className="size-10 text-sage/40 mx-auto mb-3" />
          <p className="text-sm text-body font-medium">No recipes match this filter yet.</p>
          <p className="text-xs text-label mt-1">Try switching categories or updating your diet profile.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((r) => (
            <button
              key={r.id}
              type="button"
              disabled={detailLoading}
              onClick={() => handleRecipeClick(r)}
              className="card-elevated group overflow-hidden text-left transition-smooth hover:-translate-y-1 hover:border-mint/70 disabled:opacity-80"
            >
              <span className="relative block h-44 w-full overflow-hidden bg-accent">
                <Image
                  src={brokenImages[r.id] ? 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80' : (r.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80')}
                  alt={r.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={() => setBrokenImages((prev) => ({ ...prev, [r.id]: true }))}
                />
                <span
                  className={cn(
                    'absolute right-3 top-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                    r.diet === 'veg' ? 'bg-veg-tint text-veg' : 'bg-nonveg-tint text-nonveg',
                  )}
                >
                  <span className={cn('size-2 rounded-full', r.diet === 'veg' ? 'bg-veg' : 'bg-nonveg')} />
                  {r.diet === 'veg' ? 'Veg' : 'Non-Veg'}
                </span>
              </span>
              <span className="block p-5">
                <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-sage">
                  {r.meal}
                </span>
                <span className="mt-2 block font-serif text-lg font-semibold leading-snug text-forest">{r.title}</span>
                <span className="mt-2 block line-clamp-2 text-sm leading-relaxed text-body">{r.summary}</span>
                <span className="mt-4 flex items-center gap-4 border-t border-border pt-3 text-xs text-label">
                  <span className="flex items-center gap-1.5">
                    <Flame className="size-3.5 text-sage" />
                    {r.dosha}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-3.5 text-sage" />
                    {r.time}
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto p-0">
          {open && (
            <>
              <div className="relative h-52 w-full overflow-hidden">
                <Image
                  src={modalImageBroken ? 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80' : (open.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80')}
                  alt={open.title}
                  fill
                  sizes="100vw"
                  className="object-cover"
                  onError={() => setModalImageBroken(true)}
                />
              </div>
              <div className="p-7">
                <DialogHeader className="text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-sage">
                      {open.meal}
                    </span>
                    <span
                      className={cn(
                        'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                        open.diet === 'veg' ? 'bg-veg-tint text-veg' : 'bg-nonveg-tint text-nonveg',
                      )}
                    >
                      <span className={cn('size-2 rounded-full', open.diet === 'veg' ? 'bg-veg' : 'bg-nonveg')} />
                      {open.diet === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-sage">
                      <Clock className="size-3" />
                      {open.time}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-sage">
                      <Flame className="size-3" />
                      {open.dosha}
                    </span>
                  </div>
                  <DialogTitle className="mt-3 font-serif text-2xl font-semibold text-forest">{open.title}</DialogTitle>
                  <DialogDescription className="text-sm leading-relaxed text-body">{open.summary}</DialogDescription>
                </DialogHeader>

                <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
                  <section>
                    <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
                      <Soup className="size-4 text-sage" />
                      Ingredients
                    </h3>
                    <ul className="mt-4 space-y-2.5">
                      {open.ingredients.filter(Boolean).map((ing, i) => (
                        <li key={`${ing}-${i}`} className="flex items-start gap-2.5 text-sm leading-relaxed text-body">
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-mint" aria-hidden="true" />
                          {ing}
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h3 className="font-serif text-lg font-semibold text-forest">Directions</h3>
                    <ol className="mt-4 space-y-4">
                      {open.steps.filter(Boolean).map((step, i) => (
                        <li key={`${step}-${i}`} className="flex items-start gap-3.5">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-semibold text-primary-foreground">
                            {i + 1}
                          </span>
                          <p className="pt-0.5 text-sm leading-relaxed text-body">{step}</p>
                        </li>
                      ))}
                    </ol>
                  </section>
                </div>

                {/* Dedicated Metadata Sections */}
                {(open.nutrition || (open.benefits && open.benefits.length > 0) || (open.substitutions && open.substitutions.length > 0) || (open.risks && open.risks.length > 0) || (open.references && open.references.length > 0)) && (
                  <div className="mt-8 border-t border-border pt-6 space-y-6">
                    {/* Nutrition facts row */}
                    {open.nutrition && (
                      <div className="rounded-xl bg-accent/40 p-4">
                        <h4 className="font-serif text-xs font-semibold text-forest uppercase tracking-wider">Nutrition Summary</h4>
                        <div className="mt-3 grid grid-cols-4 gap-4 text-center">
                          <div className="bg-card p-2.5 rounded-lg border border-border">
                            <span className="block text-[10px] text-label uppercase font-semibold">Calories</span>
                            <span className="block text-sm font-bold text-forest mt-1">{open.nutrition.calories || 0} kcal</span>
                          </div>
                          <div className="bg-card p-2.5 rounded-lg border border-border">
                            <span className="block text-[10px] text-label uppercase font-semibold">Protein</span>
                            <span className="block text-sm font-bold text-forest mt-1">{open.nutrition.protein || 0} g</span>
                          </div>
                          <div className="bg-card p-2.5 rounded-lg border border-border">
                            <span className="block text-[10px] text-label uppercase font-semibold">Fat</span>
                            <span className="block text-sm font-bold text-forest mt-1">{open.nutrition.fat || 0} g</span>
                          </div>
                          <div className="bg-card p-2.5 rounded-lg border border-border">
                            <span className="block text-[10px] text-label uppercase font-semibold">Carbs</span>
                            <span className="block text-sm font-bold text-forest mt-1">{open.nutrition.carbohydrates || 0} g</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Benefits & Risks */}
                      {((open.benefits && open.benefits.length > 0) || (open.risks && open.risks.length > 0)) && (
                        <div className="space-y-4">
                          {open.benefits && open.benefits.length > 0 && (
                            <div>
                              <h4 className="font-serif text-sm font-semibold text-forest">Ayurvedic Benefits</h4>
                              <ul className="mt-2 space-y-1.5 text-xs text-body list-disc pl-4 font-sans">
                                {open.benefits.map((b: string, idx: number) => (
                                  <li key={idx}>{b}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {open.risks && open.risks.length > 0 && (
                            <div>
                              <h4 className="font-serif text-sm font-semibold text-[color:var(--terracotta)]">Contraindications / Risks</h4>
                              <ul className="mt-2 space-y-1.5 text-xs text-body list-disc pl-4 font-sans">
                                {open.risks.map((r: string, idx: number) => (
                                  <li key={idx}>{r}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Substitutions & References */}
                      {((open.substitutions && open.substitutions.length > 0) || (open.references && open.references.length > 0)) && (
                        <div className="space-y-4">
                          {open.substitutions && open.substitutions.length > 0 && (
                            <div>
                              <h4 className="font-serif text-sm font-semibold text-forest">Recommended Substitutions</h4>
                              <ul className="mt-2 space-y-1.5 text-xs text-body list-disc pl-4 font-sans">
                                {open.substitutions.map((sub: any, idx: number) => (
                                  <li key={idx}>
                                    Replace <strong className="text-forest">&quot;{sub.original}&quot;</strong> with <strong className="text-forest">&quot;{sub.substitute}&quot;</strong> (Reason: {sub.reason})
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {open.references && open.references.length > 0 && (
                            <div>
                              <h4 className="font-serif text-sm font-semibold text-forest">Ancient Scripture References</h4>
                              <ul className="mt-2 space-y-1.5 text-xs text-body list-disc pl-4 font-sans">
                                {open.references.map((ref: any, idx: number) => (
                                  <li key={idx}>
                                    {ref.book} — {ref.chapter}, Page {ref.page}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
