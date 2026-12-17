'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

interface SegmentedOption<T extends string> {
  value: T
  label: string
  hint?: string
}

export function Segmented<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  columns,
  hideLegend,
}: {
  legend: string
  name: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
  columns?: string
  hideLegend?: boolean
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={cn('mb-2 text-sm font-medium text-foreground', hideLegend && 'sr-only')}>{legend}</legend>
      <div className={cn('grid gap-1 rounded-lg bg-muted p-1', columns ?? 'grid-flow-col auto-cols-fr')}>
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md px-2 py-2 text-center text-sm transition-colors',
              'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
              value === option.value
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span className="font-medium">{option.label}</span>
            {option.hint && <span className="text-xs leading-snug text-muted-foreground">{option.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function NumberField({
  label,
  unit,
  value,
  onChange,
  min,
  max,
  step = 1,
  className,
}: {
  label: string
  unit?: string
  value: number | ''
  onChange: (value: number | '') => void
  min?: number
  max?: number
  step?: number
  className?: string
}) {
  const id = useId()
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="flex items-center rounded-lg border border-input bg-card focus-within:ring-2 focus-within:ring-ring">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
          className="w-full min-w-0 bg-transparent px-3 py-2.5 font-mono text-base text-foreground outline-none"
        />
        {unit && <span className="pr-3 font-mono text-sm text-muted-foreground">{unit}</span>}
      </div>
    </div>
  )
}
