import { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'
import { 
  Bell, BellOff, Plus, Trash2, 
  AlertTriangle, Thermometer, Droplet, Wind, Info
} from 'lucide-react'
import type { WeatherAlert } from '../../types'

export default function Alerts() {
  const { 
    alerts, addAlert, removeAlert, toggleAlert, 
    current, aqi, hourly 
  } = useApp()

  // Form State
  const [alertType, setAlertType] = useState<'temp_high' | 'temp_low' | 'rain' | 'aqi'>('temp_high')
  const [threshold, setThreshold] = useState<number>(30)
  const [triggeredAlerts, setTriggeredAlerts] = useState<string[]>([])

  // Request browser Notification permission on load
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  // Check active rules against current weather
  useEffect(() => {
    if (!current || !aqi) return

    const activeViolations: string[] = []
    const hourlyRainChance = hourly.length > 0 ? Math.round(hourly[0].pop * 100) : 0

    alerts.forEach((rule) => {
      if (!rule.enabled) return

      let isTriggered = false
      let msg = ''

      if (rule.type === 'temp_high' && current.temp > rule.threshold) {
        isTriggered = true
        msg = `High Temperature warning: ${current.temp}° exceeds threshold of ${rule.threshold}° in ${current.city}!`
      } else if (rule.type === 'temp_low' && current.temp < rule.threshold) {
        isTriggered = true
        msg = `Low Temperature warning: ${current.temp}° is below threshold of ${rule.threshold}° in ${current.city}!`
      } else if (rule.type === 'rain' && hourlyRainChance > rule.threshold) {
        isTriggered = true
        msg = `High Rain Likelihood: Current chance ${hourlyRainChance}% exceeds threshold of ${rule.threshold}% in ${current.city}!`
      } else if (rule.type === 'aqi' && aqi.aqi > rule.threshold) {
        isTriggered = true
        msg = `Poor Air Quality warning: AQI is ${aqi.aqi} (exceeds threshold of ${rule.threshold}) in ${current.city}!`
      }

      if (isTriggered) {
        activeViolations.push(msg)

        // Show push notification if allowed
        if ('Notification' in window && Notification.permission === 'granted') {
          // Prevent spamming
          const cacheKey = `alert_${rule.id}_${Math.floor(Date.now() / 600000)}` // 10 min throttle
          if (!localStorage.getItem(cacheKey)) {
            new Notification('Weather Alert Triggered', {
              body: msg,
              icon: `https://openweathermap.org/img/wn/${current.icon}.png`
            })
            localStorage.setItem(cacheKey, 'true')
          }
        }
      }
    })

    setTriggeredAlerts(activeViolations)
  }, [alerts, current, aqi, hourly])

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault()
    if (!current) return

    const newRule: WeatherAlert = {
      id: `rule_${Date.now()}`,
      cityId: current.city, // Simple key
      cityName: current.city,
      type: alertType,
      threshold,
      enabled: true
    }

    addAlert(newRule)
    
    // Reset threshold defaults based on types
    if (alertType === 'temp_high') setThreshold(30)
    else if (alertType === 'temp_low') setThreshold(10)
    else if (alertType === 'rain') setThreshold(50)
    else if (alertType === 'aqi') setThreshold(3)
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'temp_high':
      case 'temp_low':
        return Thermometer
      case 'rain':
        return Droplet
      case 'aqi':
        return Wind
      default:
        return Bell
    }
  }

  const formatRuleLabel = (rule: WeatherAlert) => {
    switch (rule.type) {
      case 'temp_high':
        return `Temperature exceeds ${rule.threshold}°`
      case 'temp_low':
        return `Temperature falls below ${rule.threshold}°`
      case 'rain':
        return `Precipitation probability exceeds ${rule.threshold}%`
      case 'aqi':
        return `Air Quality Index exceeds ${rule.threshold} WHO`
      default:
        return 'Unknown threshold rule'
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Weather Alert Center</h2>
        <p className="text-xs text-slate-450 dark:text-slate-500 mt-1.5 font-semibold uppercase tracking-wider">
          Configure safety parameters and get push alerts for travel safety
        </p>
      </div>

      {/* Triggered warnings panel */}
      {triggeredAlerts.length > 0 && (
        <section className="bg-red-500/10 dark:bg-red-500/5 border border-red-500/30 rounded-3xl p-5 animate-pulse">
          <div className="flex items-center space-x-2 text-red-650 dark:text-red-400 pb-3 border-b border-red-500/20 mb-3">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="font-extrabold text-sm uppercase tracking-wider">Active Threshold Breaches</h3>
          </div>
          <div className="space-y-2.5">
            {triggeredAlerts.map((warning, idx) => (
              <p key={idx} className="text-xs font-semibold text-red-600 dark:text-red-300 leading-normal">
                • {warning}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* Main Action Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Rule Panel */}
        <div className="glass-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800 h-fit">
          <div className="flex items-center space-x-2 pb-4 mb-5 border-b border-slate-100 dark:border-slate-850">
            <Plus className="w-5 h-5 text-blue-500" />
            <h3 className="font-bold text-sm">Add Alert Rule</h3>
          </div>

          {!current ? (
            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-150/40 dark:border-slate-800/40 rounded-2xl flex items-center space-x-2">
              <Info className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-xs text-slate-400 dark:text-slate-500 leading-normal">
                Please load a location on the Dashboard first to configure rules.
              </span>
            </div>
          ) : (
            <form onSubmit={handleCreateRule} className="space-y-5">
              
              {/* City display */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-550 block mb-1.5">
                  Target City
                </label>
                <input
                  type="text"
                  disabled
                  value={`${current.city}, ${current.country}`}
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold text-slate-500 cursor-not-allowed"
                />
              </div>

              {/* Alert Type */}
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-550 block mb-1.5">
                  Condition Type
                </label>
                <select
                  value={alertType}
                  onChange={(e) => {
                    const val = e.target.value as 'temp_high' | 'temp_low' | 'rain' | 'aqi'
                    setAlertType(val)
                    if (val === 'temp_high') setThreshold(30)
                    else if (val === 'temp_low') setThreshold(10)
                    else if (val === 'rain') setThreshold(50)
                    else if (val === 'aqi') setThreshold(3)
                  }}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="temp_high">Temperature High</option>
                  <option value="temp_low">Temperature Low</option>
                  <option value="rain">Precipitation Chance</option>
                  <option value="aqi">AQI Index</option>
                </select>
              </div>

              {/* Threshold level */}
              <div>
                <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-550 mb-1.5">
                  <span>Threshold</span>
                  <span>
                    {threshold}
                    {alertType.startsWith('temp') ? '°' : alertType === 'rain' ? '%' : ' WHO'}
                  </span>
                </div>
                
                <input
                  type="range"
                  min={alertType.startsWith('temp') ? -10 : alertType === 'rain' ? 0 : 1}
                  max={alertType.startsWith('temp') ? 45 : alertType === 'rain' ? 100 : 5}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center space-x-1.5 hover:scale-[1.01] active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Rule</span>
              </button>

            </form>
          )}
        </div>

        {/* Existing Rules Panel (Takes 2 columns) */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100 dark:border-slate-850">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-blue-500" />
              <h3 className="font-bold text-sm">Configured Rules</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-900 rounded-md text-slate-400">
              {alerts.length} total
            </span>
          </div>

          {alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <BellOff className="w-8 h-8 text-slate-300 dark:text-slate-700 mb-2.5" />
              <h4 className="text-xs font-bold text-slate-450 dark:text-slate-400">No alert rules configured</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-[200px] mt-1 leading-normal">
                Set custom parameters on the left to monitor storm limits.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {alerts.map((rule) => {
                const Icon = getAlertIcon(rule.type)
                
                return (
                  <div
                    key={rule.id}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                      rule.enabled 
                        ? 'bg-slate-50/70 border-slate-200 dark:bg-slate-900/40 dark:border-slate-800' 
                        : 'bg-slate-100/30 border-slate-150/40 dark:bg-slate-950/20 dark:border-slate-900/60 opacity-60'
                    }`}
                  >
                    {/* Left info */}
                    <div className="flex items-center space-x-3.5">
                      <div className={`p-2.5 rounded-xl border ${
                        rule.enabled 
                          ? 'bg-blue-50 border-blue-100 text-blue-600 dark:bg-blue-950/40 dark:border-blue-900/40 dark:text-blue-400' 
                          : 'bg-slate-100 border-slate-200 text-slate-400 dark:bg-slate-900 dark:border-slate-800'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                          {rule.cityName}
                        </h4>
                        <p className="text-[11px] text-slate-450 dark:text-slate-400 mt-0.5 font-medium leading-normal">
                          {formatRuleLabel(rule)}
                        </p>
                      </div>
                    </div>

                    {/* Right options */}
                    <div className="flex items-center space-x-4">
                      {/* Enable Switch */}
                      <button
                        onClick={() => toggleAlert(rule.id)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-all duration-300 relative ${
                          rule.enabled ? 'bg-blue-600' : 'bg-slate-350 dark:bg-slate-800'
                        }`}
                      >
                        <div 
                          className={`w-4 h-4 bg-white rounded-full shadow-md transition-all transform ${
                            rule.enabled ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>

                      {/* Delete button */}
                      <button
                        onClick={() => removeAlert(rule.id)}
                        className="p-1.5 hover:bg-rose-500/10 text-slate-350 hover:text-rose-500 rounded-lg transition-colors"
                        title="Delete rule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                )
              })}
            </div>
          )}

        </div>

      </div>

    </div>
  )
}
