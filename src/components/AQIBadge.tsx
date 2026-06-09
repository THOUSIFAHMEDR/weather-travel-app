import type { AQIData } from '../types'
import { Wind } from 'lucide-react'

interface AQIBadgeProps {
  data: AQIData | null
}

const AQI_CONFIGS = [
  { level: 1, color: 'bg-emerald-500 text-emerald-50 border-emerald-400', label: 'Good', desc: 'Air quality is satisfactory, and air pollution poses little or no risk.' },
  { level: 2, color: 'bg-amber-400 text-slate-900 border-amber-300', label: 'Fair', desc: 'Air quality is acceptable. Weak sensitive groups may experience minor issues.' },
  { level: 3, color: 'bg-orange-500 text-orange-50 border-orange-400', label: 'Moderate', desc: 'Members of sensitive groups may experience health effects.' },
  { level: 4, color: 'bg-red-500 text-red-50 border-red-400', label: 'Poor', desc: 'Everyone may begin to experience health effects; sensitive members more seriously.' },
  { level: 5, color: 'bg-purple-600 text-purple-50 border-purple-500', label: 'Very Poor', desc: 'Health alert: everyone may experience more serious health effects.' },
]

export default function AQIBadge({ data }: AQIBadgeProps) {
  if (!data) return null

  const config = AQI_CONFIGS.find(c => c.level === data.aqi) ?? AQI_CONFIGS[0]

  return (
    <div className="card-base card-interactive flex flex-col justify-between h-full">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-2">
          <Wind className="w-5 h-5 text-blue-500" />
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Air Quality Index</span>
        </div>
        
        {/* AQI level badge */}
        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${config.color} uppercase tracking-wider`}>
          {config.label}
        </span>
      </div>

      <div className="my-4">
        <div className="flex items-baseline space-x-2">
          <span className="text-4xl font-extrabold tracking-tight">{data.aqi}</span>
          <span className="text-xs text-slate-400 dark:text-slate-500">/ 5 WHO Index</span>
        </div>

        {/* 5-step visual scale indicator */}
        <div className="flex space-x-1.5 mt-3">
          {[1, 2, 3, 4, 5].map((step) => {
            const stepColor = AQI_CONFIGS[step - 1].color.split(' ')[0]
            const isActive = step <= data.aqi
            return (
              <div 
                key={step} 
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  isActive ? stepColor : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
            )
          })}
        </div>
      </div>

      {/* PM Details */}
      <div className="grid grid-cols-2 gap-4 mt-2 pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <div>
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
            PM 2.5
          </p>
          <p className="text-base font-extrabold text-slate-800 dark:text-slate-100">
            {data.pm2_5} <span className="text-[10px] font-normal text-slate-400">µg/m³</span>
          </p>
          <span className={`text-[9px] font-medium ${data.pm2_5 <= 15 ? 'text-emerald-500' : 'text-amber-500'}`}>
            {data.pm2_5 <= 15 ? 'Healthy WHO limit' : 'Above WHO limit'}
          </span>
        </div>

        <div>
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
            PM 10
          </p>
          <p className="text-base font-extrabold text-slate-800 dark:text-slate-100">
            {data.pm10} <span className="text-[10px] font-normal text-slate-400">µg/m³</span>
          </p>
          <span className={`text-[9px] font-medium ${data.pm10 <= 45 ? 'text-emerald-500' : 'text-amber-500'}`}>
            {data.pm10 <= 45 ? 'Healthy WHO limit' : 'Above WHO limit'}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-4 leading-relaxed font-medium">
        {config.desc}
      </p>
    </div>
  )
}
