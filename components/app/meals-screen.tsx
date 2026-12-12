'use client'

import Image from 'next/image'
import { Camera, Check, Clock, Plus, Trash2, UtensilsCrossed } from 'lucide-react'
import type { MealId, MealTarget } from '@/lib/nutrition'
import type { CustomMeal } from '@/lib/storage'
import { cn } from '@/lib/utils'

export function MealsScreen({
  meals,
  eaten,
  custom,
  onToggleMeal,
  onAddMeal,
  onRemoveCustom,
}: {
  meals: MealTarget[]
  eaten: Partial<Record<MealId, boolean>>
  custom: CustomMeal[]
  onToggleMeal: (id: MealId) => void
  onAddMeal: (slot?: MealId) => void
  onRemoveCustom: (id: string) => void
}) {
  const doneCount = meals.filter((m) => eaten[m.id]).length

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Meals</h1>
        <p className="leading-relaxed text-muted-foreground text-pretty">
          {`Log what you really ate, or tick off the suggested plan. ${doneCount} of ${meals.length} planned meals eaten.`}
        </p>
        <button
          type="button"
          onClick={() => onAddMeal()}
          className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary font-medium text-primary-foreground transition-transform active:scale-[0.98]"
        >
          <Plus className="size-5" aria-hidden="true" />
          Add my own meal
        </button>
      </header>

      {custom.length > 0 && (
        <section aria-labelledby="my-meals" className="flex flex-col gap-3">
          <h2 id="my-meals" className="text-sm font-medium text-muted-foreground">
            Logged today
          </h2>
          <ul className="flex flex-col gap-2">
            {custom.map((m) => (
              <li key={m.id} className="flex items-center gap-3 rounded-2xl bg-card p-2 ring-1 ring-border">
                <CustomThumb meal={m} size="size-14" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="truncate font-medium text-foreground">{m.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{`${m.kcal} kcal · P${m.protein} C${m.carbs} F${m.fat}`}</p>
                  <p className="text-xs capitalize text-muted-foreground">{m.slot}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveCustom(m.id)}
                  className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-destructive"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  <span className="sr-only">{`Delete ${m.name}`}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="plan-heading" className="flex flex-col gap-3">
        <h2 id="plan-heading" className="text-sm font-medium text-muted-foreground">
          Suggested plan
        </h2>
        <ul className="flex flex-col gap-4">
          {meals.map((meal) => {
            const done = !!eaten[meal.id]
            return (
              <li key={meal.id}>
                <article
                  className={cn(
                    'overflow-hidden rounded-3xl bg-card ring-1 transition-all duration-300',
                    done ? 'ring-2 ring-accent' : 'ring-border',
                  )}
                >
                  <div className="relative aspect-[16/9]">
                    <Image
                      src={meal.image || '/placeholder.svg'}
                      alt={`${meal.name} example: ${meal.ideas[0]}`}
                      fill
                      sizes="(max-width: 448px) 100vw, 448px"
                      className={cn('object-cover transition-all duration-500', done && 'scale-105 opacity-70')}
                    />
                    <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs font-medium text-foreground">
                      <Clock className="size-3.5" aria-hidden="true" />
                      {meal.time}
                    </span>
                  </div>
                  <div className="flex flex-col gap-4 p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-xl font-semibold text-foreground">{meal.name}</h3>
                      <p className="font-mono text-lg font-semibold text-foreground">
                        {meal.kcal}
                        <span className="text-sm font-normal text-muted-foreground">{' kcal'}</span>
                      </p>
                    </div>

                    <dl className="grid grid-cols-3 gap-2">
                      <Macro label="Protein" grams={meal.protein} dot="bg-primary" />
                      <Macro label="Carbs" grams={meal.carbs} dot="bg-accent" />
                      <Macro label="Fat" grams={meal.fat} dot="bg-foreground" />
                    </dl>

                    <ul className="flex flex-wrap gap-2" aria-label="Ideas">
                      {meal.ideas.map((idea) => (
                        <li key={idea} className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                          {idea}
                        </li>
                      ))}
                    </ul>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleMeal(meal.id)}
                        aria-pressed={done}
                        className={cn(
                          'flex h-12 flex-1 items-center justify-center gap-2 rounded-full font-medium transition-all active:scale-[0.98]',
                          done ? 'bg-accent text-accent-foreground' : 'bg-foreground text-background',
                        )}
                      >
                        {done && <Check className="size-5" aria-hidden="true" />}
                        {done ? 'Eaten' : 'Mark as eaten'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddMeal(meal.id)}
                        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-transform active:scale-95"
                      >
                        <Camera className="size-5" aria-hidden="true" />
                        <span className="sr-only">{`Log my own ${meal.name.toLowerCase()}`}</span>
                      </button>
                    </div>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

export function CustomThumb({ meal, size }: { meal: CustomMeal; size: string }) {
  return (
    <span className={cn('relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary', size)}>
      {meal.photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- photo is a local data URL
        <img src={meal.photo || '/placeholder.svg'} alt="" className="size-full object-cover" />
      ) : (
        <UtensilsCrossed className="size-5 text-muted-foreground" aria-hidden="true" />
      )}
    </span>
  )
}

function Macro({ label, grams, dot }: { label: string; grams: number; dot: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-secondary p-2.5">
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className={cn('size-2 rounded-full', dot)} aria-hidden="true" />
        {label}
      </dt>
      <dd className="font-mono text-base font-semibold text-foreground">{`${grams} g`}</dd>
    </div>
  )
}
