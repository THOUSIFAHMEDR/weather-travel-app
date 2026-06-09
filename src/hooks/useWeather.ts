import { useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { fetchCurrentWeather, fetchForecast } from '../services/weatherAPI'

export function useWeather() {
  const { coords, unit, setLoading, setError, setCurrent, setHourly, setDaily } = useApp()

  useEffect(() => {
    if (!coords) return

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [current, forecast] = await Promise.all([
          fetchCurrentWeather(coords, unit),
          fetchForecast(coords, unit),
        ])
        setCurrent(current)
        setHourly(forecast.hourly)
        setDaily(forecast.daily)
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [coords, unit, setLoading, setError, setCurrent, setHourly, setDaily])
}