'use client'

import { useState } from 'react'
import { Droplets, LocateFixed, Loader2 } from 'lucide-react'
import { CLIMATES, climateFromTemperature, type Climate } from '@/lib/nutrition'
import { Segmented } from './controls'

interface LiveReading {
  temperature: number
  humidity: number
}

export function WeatherField({
  climate,
  humid,
  onClimateChange,
  onHumidChange,
}: {
  climate: Climate
  humid: boolean
  onClimateChange: (climate: Climate) => void
  onHumidChange: (humid: boolean) => void
}) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [reading, setReading] = useState<LiveReading | null>(null)
  const [error, setError] = useState('')

  function loadLocalWeather() {
    if (!('geolocation' in navigator)) {
      setStatus('error')
      setError('Location is not available in this browser.')
      return
    }
    setStatus('loading')
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const url = new URL('https://api.open-meteo.com/v1/forecast')
          url.searchParams.set('latitude', coords.latitude.toFixed(3))
          url.searchParams.set('longitude', coords.longitude.toFixed(3))
          url.searchParams.set('current', 'temperature_2m,relative_humidity_2m')
          const res = await fetch(url)
          if (!res.ok) throw new Error('Weather request failed')
          const data = await res.json()
          const temperature = Number(data.current?.temperature_2m)
          const humidity = Number(data.current?.relative_humidity_2m)
          if (Number.isNaN(temperature)) throw new Error('No temperature in response')
          setReading({ temperature, humidity })
          onClimateChange(climateFromTemperature(temperature))
          onHumidChange(humidity >= 70)
          setStatus('idle')
        } catch {
          setStatus('error')
          setError('Could not load local weather. Pick your climate below.')
        }
      },
      () => {
        setStatus('error')
        setError('Location permission denied. Pick your climate below.')
      },
      { timeout: 10000 },
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-medium text-foreground">Weather today</span>
        <button
          type="button"
          onClick={loadLocalWeather}
          disabled={status === 'loading'}
          className="inline-flex items-center gap-2 rounded-md border border-input bg-card px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
        >
          {status === 'loading' ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="size-4" aria-hidden="true" />
          )}
          Use my local weather
        </button>
      </div>

      <div aria-live="polite" className="text-sm">
        {reading && status !== 'error' && (
          <p className="font-mono text-muted-foreground">
            {'Now: '}
            {Math.round(reading.temperature)}
            {'°C · '}
            {Math.round(reading.humidity)}
            {'% humidity'}
          </p>
        )}
        {status === 'error' && <p className="text-destructive">{error}</p>}
      </div>

      <Segmented
        legend="Climate"
        hideLegend
        name="climate"
        value={climate}
        onChange={onClimateChange}
        columns="grid-cols-2 sm:grid-cols-5"
        options={(Object.keys(CLIMATES) as Climate[]).map((key) => ({
          value: key,
          label: CLIMATES[key].label,
          hint: CLIMATES[key].range,
        }))}
      />

      <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
        <input
          type="checkbox"
          checked={humid}
          onChange={(e) => onHumidChange(e.target.checked)}
          className="size-4 accent-primary"
        />
        <Droplets className="size-4 text-muted-foreground" aria-hidden="true" />
        High humidity (70%+)
      </label>
    </div>
  )
}
