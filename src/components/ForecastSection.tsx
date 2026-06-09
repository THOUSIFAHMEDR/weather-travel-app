import type { HourlyItem, DailyItem } from '../types'
import { Calendar, Clock, Umbrella } from 'lucide-react'

interface ForecastSectionProps {
  hourly: HourlyItem[]
  daily: DailyItem[]
}

export default function ForecastSection({ hourly, daily }: ForecastSectionProps) {
  
  // Format epoch to local hourly time string (e.g. 10:00 PM or 22:00)
  const formatHour = (dt: number) => {
    const date = new Date(dt * 1000)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  // Format epoch to day name (e.g., Mon, Tue, or Today)
  const formatDay = (dt: number, index: number) => {
    if (index === 0) return 'Today'
    const date = new Date(dt * 1000)
    return date.toLocaleDateString([], { weekday: 'short' })
  }

  // Calculate high/low spreads for visual range bar
  const allMaxTemps = daily.map(d => d.tempMax)
  const allMinTemps = daily.map(d => d.tempMin)
  const absoluteMax = Math.max(...allMaxTemps)
  const absoluteMin = Math.min(...allMinTemps)
  const tempRange = absoluteMax - absoluteMin || 1

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Hourly Forecast (Takes 2 columns on large screens) */}
      <div className="lg:col-span-2 glass-card rounded-3xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
        <div className="flex items-center space-x-2 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800/80">
          <Clock className="w-4 h-4 text-blue-500" />
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Hourly Forecast (Next 24h)</h3>
        </div>

        <div className="flex space-x-4 overflow-x-auto pb-3 pt-1 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-850">
          {hourly.map((hour, idx) => {
            const hasRain = hour.pop > 0.1
            return (
              <div
                key={`${hour.dt}-${idx}`}
                className="flex flex-col items-center justify-between min-w-[76px] py-3.5 px-3 rounded-2xl bg-slate-50/50 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-slate-900/60 border border-slate-150/40 dark:border-slate-800/40 transition-all hover:scale-105 duration-200"
              >
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
                  {formatHour(hour.dt)}
                </span>
                
                {/* Weather Icon */}
                <div className="relative my-2.5">
                  <img
                    src={`https://openweathermap.org/img/wn/${hour.icon}@2x.png`}
                    alt={hour.description}
                    className="w-12 h-12 select-none"
                    draggable="false"
                  />
                  {hasRain && (
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center space-x-0.5 bg-blue-500/10 text-blue-500 px-1 py-0.5 rounded-md text-[8px] font-extrabold border border-blue-500/20">
                      <Umbrella className="w-2 h-2" />
                      <span>{Math.round(hour.pop * 100)}%</span>
                    </div>
                  )}
                </div>

                <span className="text-base font-extrabold tracking-tight">
                  {hour.temp}°
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 5-Day Forecast Panel */}
      <div className="glass-card rounded-3xl p-5 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-2 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800/80">
          <Calendar className="w-4 h-4 text-blue-500" />
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400">5-Day Forecast</h3>
        </div>

        <div className="space-y-4">
          {daily.map((day, idx) => {
            // Calculate margins for the min-max colored range bar
            const leftPct = ((day.tempMin - absoluteMin) / tempRange) * 100
            const widthPct = ((day.tempMax - day.tempMin) / tempRange) * 100
            
            return (
              <div
                key={`${day.dt}-${idx}`}
                className="flex items-center justify-between text-sm py-1 border-b border-slate-50 dark:border-slate-900/60 last:border-b-0 last:pb-0"
              >
                {/* Day name */}
                <span className="w-14 font-semibold text-slate-700 dark:text-slate-300">
                  {formatDay(day.dt, idx)}
                </span>

                {/* Icon & Pop */}
                <div className="flex items-center space-x-1 w-14 justify-center">
                  <img
                    src={`https://openweathermap.org/img/wn/${day.icon}.png`}
                    alt={day.description}
                    className="w-8 h-8 select-none"
                    draggable="false"
                  />
                  {day.pop > 0.1 && (
                    <span className="text-[9px] font-bold text-blue-500">
                      {Math.round(day.pop * 100)}%
                    </span>
                  )}
                </div>

                {/* Min Temp */}
                <span className="w-8 text-right font-medium text-slate-400 dark:text-slate-500">
                  {day.tempMin}°
                </span>

                {/* Visual Range Bar (glowing iOS weather style) */}
                <div className="flex-1 mx-3 h-1.5 bg-slate-200 dark:bg-slate-850 rounded-full relative overflow-hidden">
                  <div
                    className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 via-indigo-400 to-orange-400 dark:from-blue-500 dark:via-purple-500 dark:to-orange-500"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.max(widthPct, 8)}%` // min width 8% so it shows
                    }}
                  />
                </div>

                {/* Max Temp */}
                <span className="w-8 text-right font-bold text-slate-800 dark:text-slate-200">
                  {day.tempMax}°
                </span>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
