'use client'

import { useFetched } from '@/lib/useFetched'
import { APPLET_TEXT_CLASS, couldNotLoad } from './appletStyles'

/** Where the weather is for. */
const LOCATION = { name: 'Chicago', label: 'Chicago, IL', latitude: 41.8781, longitude: -87.6298, timezone: 'America/Chicago' }

/** Open-Meteo's `current` block, for the fields asked for below. */
type OpenMeteoResponse = {
  current?: {
    temperature_2m: number
    apparent_temperature: number
    weather_code: number
    wind_speed_10m: number
  }
}

/** WMO weather codes (Open-Meteo `weather_code`): label and the codes it covers. */
const WEATHER_CODES: Array<[label: string, from: number, to?: number]> = [
  ['Clear', 0],
  ['Mostly clear', 1],
  ['Partly cloudy', 2],
  ['Overcast', 3],
  ['Fog', 45],
  ['Fog', 48],
  ['Drizzle', 51, 57],
  ['Rain', 61, 67],
  ['Snow', 71, 77],
  ['Rain showers', 80, 82],
  ['Snow showers', 85, 86],
  ['Thunderstorm', 95, 99],
]

const weatherLabel = (code: number) =>
  WEATHER_CODES.find(([, from, to = from]) => code >= from && code <= to)?.[0] ?? 'Unknown'

async function loadWeather(signal: AbortSignal) {
  const params = new URLSearchParams({
    latitude: String(LOCATION.latitude),
    longitude: String(LOCATION.longitude),
    current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m',
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    timezone: LOCATION.timezone,
  })
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal })
  if (!res.ok) throw new Error(`Weather failed (${res.status})`)
  const { current } = (await res.json()) as OpenMeteoResponse
  if (!current) throw new Error('Weather response missing current conditions')
  return {
    temperatureF: Math.round(current.temperature_2m),
    feelsLikeF: Math.round(current.apparent_temperature),
    windMph: Math.round(current.wind_speed_10m),
    condition: weatherLabel(current.weather_code),
  }
}

export function ChicagoWeatherApplet() {
  const { data, failed } = useFetched(loadWeather)

  return (
    <div className={`${APPLET_TEXT_CLASS} ${data ? 'space-y-1' : ''}`}>
      <p className="font-bold text-text-primary">{data ? LOCATION.label : LOCATION.name}</p>
      {data ? (
        <>
          <p>
            <span className="text-text-primary font-bold">{data.temperatureF}°F</span>{' '}
            <span>({data.condition})</span>
          </p>
          <p className="text-xs">
            Feels like {data.feelsLikeF}°F • Wind {data.windMph} mph
          </p>
        </>
      ) : (
        <p role="status">{failed ? couldNotLoad('the weather') : 'Loading current conditions…'}</p>
      )}
    </div>
  )
}
