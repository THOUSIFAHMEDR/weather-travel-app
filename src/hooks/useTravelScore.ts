import { useEffect } from 'react'
import { useApp } from '../context/AppContext'

export function useTravelScore() {
  const { current, aqi, hourly, setTravelScore } = useApp()

  useEffect(() => {
    if (!current || !aqi || hourly.length === 0) return

    // Weather quality (40pts) — based on condition code from icon
    const icon = current.icon
    const isClear = icon.startsWith('01') || icon.startsWith('02')
    const isCloudy = icon.startsWith('03') || icon.startsWith('04')
    const weatherScore = isClear ? 40 : isCloudy ? 28 : 14

    // AQI score (35pts) — WHO scale 1=best, 5=worst
    const aqiScore = Math.round(((5 - aqi.aqi) / 4) * 35)

    // Rain probability (25pts) — from next 3 hourly slots
    const avgPop = hourly.slice(0, 3).reduce((s, h) => s + h.pop, 0) / 3
    const rainScore = Math.round((1 - avgPop) * 25)

    setTravelScore({
      total: weatherScore + aqiScore + rainScore,
      weatherScore,
      aqiScore,
      rainScore,
    })
  }, [current, aqi, hourly, setTravelScore])
}