import { useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { fetchAQI } from '../services/aqiAPI'

export function useAQI() {
  const { coords, setAqi } = useApp()

  useEffect(() => {
    if (!coords) return
    fetchAQI(coords).then(setAqi).catch(console.error)
  }, [coords, setAqi])
}