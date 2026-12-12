'use client'

import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { GLASS_ML, type Plan } from '@/lib/nutrition'
import { cn } from '@/lib/utils'

const GLASS_SHAPE = 'polygon(0% 0%, 100% 0%, 86% 100%, 14% 100%)'

export function WaterGlass({
  water,
  drankMl,
  onChange,
}: {
  water: Plan['water']
  drankMl: number
  onChange: (ml: number) => void
}) {
  const [splash, setSplash] = useState(0)
  const targetMl = water.totalMl
  const pct = Math.min(100, (drankMl / targetMl) * 100)
  const totalGlasses = Math.ceil(targetMl / GLASS_ML)
  const drankGlasses = Math.floor(drankMl / GLASS_ML)
  const remaining = Math.max(0, totalGlasses - drankGlasses)
  const done = drankMl >= targetMl
  const waveBottom = pct <= 0 ? '-12%' : pct >= 100 ? '108%' : `${pct}%`

  function drink() {
    onChange(drankMl + GLASS_ML)
    setSplash((n) => n + 1)
  }

  return (
    <section aria-labelledby="water-heading" className="flex flex-col gap-5 rounded-3xl bg-card p-5 ring-1 ring-border">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="water-heading" className="text-sm font-medium text-muted-foreground">
            Water
          </h2>
          <p className="font-mono text-3xl font-semibold text-foreground" aria-live="polite">
            {(drankMl / 1000).toFixed(2)}
            <span className="text-base font-normal text-muted-foreground">{` / ${(targetMl / 1000).toFixed(1)} L`}</span>
          </p>
        </div>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-xs font-medium',
            done ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground',
          )}
        >
          {done ? 'Goal reached' : `${remaining} ${remaining === 1 ? 'glass' : 'glasses'} to go`}
        </span>
      </div>

      <div className="flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, drankMl - GLASS_ML))}
          disabled={drankMl === 0}
          aria-label="Remove one glass"
          className="flex size-12 items-center justify-center rounded-full bg-secondary text-foreground transition-transform active:scale-90 disabled:opacity-40"
        >
          <Minus className="size-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={drink}
          aria-label={`Drink a glass of water, ${GLASS_ML} ml. ${Math.round(pct)}% of daily goal.`}
          className="group relative h-52 w-36 rounded-xl transition-transform duration-200 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <span className="absolute inset-0 bg-border" style={{ clipPath: GLASS_SHAPE }} aria-hidden="true" />
          <span
            className="absolute inset-1 overflow-hidden bg-primary"
            style={{ clipPath: GLASS_SHAPE }}
            aria-hidden="true"
          >
            <span
              className="absolute -left-[80%] aspect-square w-[260%] animate-[spin_7s_linear_infinite] rounded-[42%] bg-secondary transition-[bottom] duration-700 ease-out motion-reduce:animate-none"
              style={{ bottom: waveBottom }}
            />
            <span className="absolute left-[20%] top-[8%] h-[72%] w-2 -rotate-6 rounded-full bg-card/35" />
          </span>
          <span className="absolute inset-x-0 bottom-4 text-center font-mono text-sm font-semibold text-primary-foreground mix-blend-normal" aria-hidden="true">
            {pct > 12 ? `${Math.round(pct)}%` : ''}
          </span>
          <span className="absolute inset-x-0 top-1/3 text-center text-xs font-medium text-muted-foreground opacity-80 group-hover:opacity-100" aria-hidden="true">
            {pct < 55 ? 'Tap to drink' : ''}
          </span>
          {splash > 0 && (
            <span
              key={splash}
              className="pointer-events-none absolute inset-x-0 -top-2 animate-float-up text-center font-mono text-sm font-semibold text-primary"
              aria-hidden="true"
            >
              {`+${GLASS_ML} ml`}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={drink}
          aria-label="Add one glass"
          className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform active:scale-90"
        >
          <Plus className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Glasses today">
        {Array.from({ length: totalGlasses }, (_, i) => {
          const filled = i < drankGlasses
          return (
            <button
              key={i}
              type="button"
              aria-label={`Set to ${i + 1} ${i === 0 ? 'glass' : 'glasses'}`}
              aria-pressed={filled}
              onClick={() => onChange(filled && i === drankGlasses - 1 ? i * GLASS_ML : (i + 1) * GLASS_ML)}
              className={cn(
                'h-7 w-4 rounded-b-md rounded-t-sm transition-colors duration-300',
                filled ? 'bg-primary' : 'bg-secondary ring-1 ring-inset ring-border',
              )}
            />
          )
        })}
      </div>

      <dl className="grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
        <WaterStat label="Body" ml={water.baseMl} />
        <WaterStat label="Exercise" ml={water.exerciseMl} />
        <WaterStat label="Weather" ml={water.weatherMl} />
      </dl>
    </section>
  )
}

function WaterStat({ label, ml }: { label: string; ml: number }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-mono text-sm font-medium text-foreground">{`+${ml.toLocaleString('en-US')} ml`}</dd>
    </div>
  )
}
