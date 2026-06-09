import type { CurrentWeather, HourlyItem, DailyItem, Coords } from '../types'

interface OWMWeatherResponse {
  name: string
  sys: { country: string }
  main: { temp: number; feels_like: number; humidity: number }
  wind: { speed: number }
  weather: Array<{ description: string; icon: string }>
  dt: number
}

interface OWMForecastItem {
  dt: number
  main: { temp: number; temp_min: number; temp_max: number }
  pop: number
  weather: Array<{ description: string; icon: string }>
}

interface OWMForecastResponse {
  list: OWMForecastItem[]
}

const BASE = 'https://api.openweathermap.org'
const KEY = import.meta.env.VITE_OWM_KEY

export async function fetchCurrentWeather(
  coords: Coords,
  unit: 'metric' | 'imperial'
): Promise<CurrentWeather> {
  const res = await fetch(
    `${BASE}/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&units=${unit}&appid=${KEY}`
  )
  if (!res.ok) throw new Error('Failed to fetch current weather')
  const d = await res.json() as OWMWeatherResponse

  return {
    city: d.name,
    country: d.sys.country,
    temp: Math.round(d.main.temp),
    feelsLike: Math.round(d.main.feels_like),
    humidity: d.main.humidity,
    windSpeed: d.wind.speed,
    description: d.weather[0].description,
    icon: d.weather[0].icon,
    dt: d.dt,
  }
}

export async function fetchForecast(
  coords: Coords,
  unit: 'metric' | 'imperial'
): Promise<{ hourly: HourlyItem[]; daily: DailyItem[] }> {
  const res = await fetch(
    `${BASE}/data/2.5/forecast?lat=${coords.lat}&lon=${coords.lon}&units=${unit}&appid=${KEY}`
  )
  if (!res.ok) throw new Error('Failed to fetch forecast')
  const d = await res.json() as OWMForecastResponse

  // Hourly — next 8 slots (24 hrs)
  const hourly: HourlyItem[] = d.list.slice(0, 8).map((item: OWMForecastItem) => ({
    dt: item.dt,
    temp: Math.round(item.main.temp),
    pop: item.pop,
    icon: item.weather[0].icon,
    description: item.weather[0].description,
  }))

  // Daily — group by day, take max/min
  const dayMap = new Map<string, OWMForecastItem[]>()
  d.list.forEach((item: OWMForecastItem) => {
    const day = new Date(item.dt * 1000).toDateString()
    if (!dayMap.has(day)) dayMap.set(day, [])
    dayMap.get(day)!.push(item)
  })

  const daily: DailyItem[] = Array.from(dayMap.entries())
    .slice(0, 5)
    .map(([, items]) => ({
      dt: items[0].dt,
      tempMin: Math.round(Math.min(...items.map((i: OWMForecastItem) => i.main.temp_min))),
      tempMax: Math.round(Math.max(...items.map((i: OWMForecastItem) => i.main.temp_max))),
      pop: Math.max(...items.map((i: OWMForecastItem) => i.pop)),
      icon: items[4]?.weather[0].icon ?? items[0].weather[0].icon,
      description: items[4]?.weather[0].description ?? items[0].weather[0].description,
    }))

  return { hourly, daily }
}