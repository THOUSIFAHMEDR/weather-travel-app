import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type {
  Coords, CurrentWeather, HourlyItem, DailyItem,
  AQIData, TravelScore, FavoriteCity, WeatherAlert
} from '../types'

interface AppState {
  coords: Coords | null
  current: CurrentWeather | null
  hourly: HourlyItem[]
  daily: DailyItem[]
  aqi: AQIData | null
  travelScore: TravelScore | null
  favorites: FavoriteCity[]
  alerts: WeatherAlert[]
  loading: boolean
  error: string | null
  unit: 'metric' | 'imperial'
  setCoords: (c: Coords) => void
  setCurrent: (w: CurrentWeather) => void
  setHourly: (h: HourlyItem[]) => void
  setDaily: (d: DailyItem[]) => void
  setAqi: (a: AQIData) => void
  setTravelScore: (s: TravelScore) => void
  setLoading: (v: boolean) => void
  setError: (e: string | null) => void
  toggleUnit: () => void
  addFavorite: (city: FavoriteCity) => void
  removeFavorite: (id: string) => void
  addAlert: (alert: WeatherAlert) => void
  removeAlert: (id: string) => void
  toggleAlert: (id: string) => void
}

const AppContext = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [coords, setCoords] = useState<Coords | null>(null)
  const [current, setCurrent] = useState<CurrentWeather | null>(null)
  const [hourly, setHourly] = useState<HourlyItem[]>([])
  const [daily, setDaily] = useState<DailyItem[]>([])
  const [aqi, setAqi] = useState<AQIData | null>(null)
  const [travelScore, setTravelScore] = useState<TravelScore | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric')

  const [favorites, setFavorites] = useState<FavoriteCity[]>(() => {
    try { return JSON.parse(localStorage.getItem('wta_favorites') ?? '[]') }
    catch { return [] }
  })
  const [alerts, setAlerts] = useState<WeatherAlert[]>(() => {
    try { return JSON.parse(localStorage.getItem('wta_alerts') ?? '[]') }
    catch { return [] }
  })

  useEffect(() => {
    localStorage.setItem('wta_favorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    localStorage.setItem('wta_alerts', JSON.stringify(alerts))
  }, [alerts])

  const addFavorite = (city: FavoriteCity) =>
    setFavorites(p => p.find(f => f.id === city.id) ? p : [...p, city])
  const removeFavorite = (id: string) =>
    setFavorites(p => p.filter(f => f.id !== id))

  const addAlert = (alert: WeatherAlert) =>
    setAlerts(p => [...p, alert])
  const removeAlert = (id: string) =>
    setAlerts(p => p.filter(a => a.id !== id))
  const toggleAlert = (id: string) =>
    setAlerts(p => p.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a))

  const toggleUnit = () => setUnit(u => u === 'metric' ? 'imperial' : 'metric')

  return (
    <AppContext.Provider value={{
      coords, current, hourly, daily, aqi, travelScore,
      favorites, alerts, loading, error, unit,
      setCoords, setCurrent, setHourly, setDaily,
      setAqi, setTravelScore, setLoading, setError, toggleUnit,
      addFavorite, removeFavorite, addAlert, removeAlert, toggleAlert,
    }}>
      {children}
    </AppContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}

export default AppProvider