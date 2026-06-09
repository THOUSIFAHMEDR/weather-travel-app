import type { AQIData, Coords } from '../types'

const BASE = 'https://api.openweathermap.org'
const KEY = import.meta.env.VITE_OWM_KEY

const AQI_LABELS = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor']

export async function fetchAQI(coords: Coords): Promise<AQIData> {
  const res = await fetch(
    `${BASE}/data/2.5/air_pollution?lat=${coords.lat}&lon=${coords.lon}&appid=${KEY}`
  )
  if (!res.ok) throw new Error('Failed to fetch AQI')
  const d = await res.json()
  const { aqi } = d.list[0].main
  const { pm2_5, pm10 } = d.list[0].components

  return {
    aqi,
    pm2_5: Math.round(pm2_5 * 10) / 10,
    pm10: Math.round(pm10 * 10) / 10,
    label: AQI_LABELS[aqi],
  }
}