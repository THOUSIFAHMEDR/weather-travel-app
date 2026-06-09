import type { TravelScore as TravelScoreType, CurrentWeather, AQIData } from '../types'
import { 
  Award, Shirt, CheckCircle, AlertCircle, Compass, 
  Sun, Umbrella, Activity
} from 'lucide-react'

interface TravelScoreProps {
  score: TravelScoreType | null
  current: CurrentWeather | null
  aqi: AQIData | null
}

export default function TravelScore({ score, current, aqi }: TravelScoreProps) {
  if (!score || !current || !aqi) return null

  // Determine styling based on total score
  let scoreColor = 'stroke-emerald-500 text-emerald-500'
  let scoreBg = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
  let scoreLabel = 'Excellent'
  let scoreVerdict = 'Perfect weather for traveling and exploring the outdoors!'

  if (score.total >= 80) {
    // defaults are good
  } else if (score.total >= 60) {
    scoreColor = 'stroke-blue-500 text-blue-500'
    scoreBg = 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
    scoreLabel = 'Good'
    scoreVerdict = 'Nice weather conditions. Enjoy your sightseeing!'
  } else if (score.total >= 40) {
    scoreColor = 'stroke-amber-500 text-amber-500'
    scoreBg = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
    scoreLabel = 'Fair'
    scoreVerdict = 'Weather is okay, but you might run into some minor rain or poor AQI.'
  } else {
    scoreColor = 'stroke-red-500 text-red-500'
    scoreBg = 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
    scoreLabel = 'Challenging'
    scoreVerdict = 'Adverse conditions. Consider indoor activities or rescheduling travel.'
  }

  // SVG Circle Constants for Gauge
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score.total / 100) * circumference

  // Dynamic travel advice
  const getSuggestions = () => {
    const list: string[] = []
    
    // Rain check
    if (score.rainScore < 15) {
      list.push('High chance of rain expected shortly. Keep an umbrella or raincoat handy.')
    } else if (score.rainScore < 22) {
      list.push('Slight rain risk. Consider scheduling outdoor walks during dry intervals.')
    } else {
      list.push('Zero rain risk. Great for hiking, picnics, and walking tours.')
    }

    // AQI check
    if (aqi.aqi >= 4) {
      list.push('Sensitive groups should wear a PM2.5 mask and limit outdoor activities.')
    } else if (aqi.aqi === 3) {
      list.push('Moderate pollution. Limit extended heavy exercise outdoors.')
    } else {
      list.push('Air quality is clean and fresh. Perfect for outdoor exercises.')
    }

    // Temp check
    if (current.temp >= 30) {
      list.push('Very warm temperature. Stay hydrated, apply SPF, and seek shade during noon.')
    } else if (current.temp <= 8) {
      list.push('Chilly temperatures. Pack hot beverages and budget for warm indoor breaks.')
    }

    return list
  }

  // Dynamic clothing recommendations
  const getClothingAdvice = () => {
    const items: { label: string; desc: string }[] = []
    const temp = current.temp
    const icon = current.icon

    // Hot
    if (temp >= 28) {
      items.push(
        { label: 'T-Shirts & Shorts', desc: 'Breathable, lightweight cotton/linen clothing.' },
        { label: 'Sun Protection', desc: 'Sunglasses, wide-brim hat, and high-SPF sunscreen.' }
      )
    } 
    // Warm / Comfortable
    else if (temp >= 18) {
      items.push(
        { label: 'Casual Layering', desc: 'Light shirts, jeans, and comfortable walking shoes.' },
        { label: 'Sunnies & Cap', desc: 'A light layer for early morning/evening breezes.' }
      )
    } 
    // Mild / Cool
    else if (temp >= 10) {
      items.push(
        { label: 'Sweaters & Jackets', desc: 'Hoodie, light sweater, or denim jacket.' },
        { label: 'Long Pants', desc: 'Chinos, jeans, or leggings.' }
      )
    } 
    // Cold
    else {
      items.push(
        { label: 'Thermal Coats', desc: 'Heavy winter coat, fleece, or down jacket.' },
        { label: 'Winter Accessories', desc: 'Beanie, scarf, gloves, and thick socks.' }
      )
    }

    // Rainy overlays
    if (icon.startsWith('09') || icon.startsWith('10') || icon.startsWith('11') || score.rainScore < 18) {
      items.push({ label: 'Rain Protection', desc: 'Windbreaker, waterproof boots, or compact umbrella.' })
    }

    return items
  }

  const suggestions = getSuggestions()
  const clothing = getClothingAdvice()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Radial Gauge Card */}
      <div className="glass-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-between text-center min-h-[300px]">
        <div className="flex items-center space-x-2 w-full justify-start pb-3 border-b border-slate-100 dark:border-slate-850">
          <Award className="w-4 h-4 text-blue-500" />
          <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Vagabond Travel Score</h3>
        </div>

        {/* Gauge */}
        <div className="relative flex items-center justify-center my-6">
          <svg className="w-36 h-36 transform -rotate-90">
            {/* Background ring */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              className="stroke-slate-200 dark:stroke-slate-800 fill-none"
              strokeWidth="10"
            />
            {/* Foreground progress indicator */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              className={`fill-none transition-all duration-1000 ease-out ${scoreColor.split(' ')[0]}`}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>

          {/* Core Text */}
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-4xl font-extrabold tracking-tight">{score.total}</span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
              Score
            </span>
          </div>
        </div>

        {/* Verdict Badge */}
        <div className="w-full">
          <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${scoreBg} mb-2`}>
            {scoreLabel}
          </span>
          <p className="text-xs text-slate-450 dark:text-slate-400 leading-relaxed max-w-[200px] mx-auto">
            {scoreVerdict}
          </p>
        </div>
      </div>

      {/* Scoring Breakdown & Suggestions */}
      <div className="glass-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between min-h-[300px]">
        <div>
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-850">
            <Compass className="w-4 h-4 text-blue-500" />
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Score Breakdown</h3>
          </div>

          {/* Breakdown sliders */}
          <div className="space-y-4 mt-5">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center text-slate-650 dark:text-slate-300">
                  <Sun className="w-3.5 h-3.5 mr-1.5 text-amber-500" /> Weather Quality
                </span>
                <span className="font-bold">{score.weatherScore} / 40</span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full" 
                  style={{ width: `${(score.weatherScore / 40) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center text-slate-650 dark:text-slate-300">
                  <Activity className="w-3.5 h-3.5 mr-1.5 text-purple-500" /> Air Quality (AQI)
                </span>
                <span className="font-bold">{score.aqiScore} / 35</span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-400 to-purple-500 rounded-full" 
                  style={{ width: `${(score.aqiScore / 35) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center text-slate-650 dark:text-slate-300">
                  <Umbrella className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> Precipitation Risk
                </span>
                <span className="font-bold">{score.rainScore} / 25</span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full" 
                  style={{ width: `${(score.rainScore / 25) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Suggestions details */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-850">
          <div className="space-y-2.5">
            {suggestions.slice(0, 2).map((item, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-[11px] font-medium leading-normal text-slate-450 dark:text-slate-400">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Clothing Recommendation Panel */}
      <div className="glass-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between min-h-[300px]">
        <div>
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-850">
            <Shirt className="w-4 h-4 text-blue-500" />
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Travel Clothing Guide</h3>
          </div>

          <div className="space-y-4 mt-5">
            {clothing.map((item, idx) => (
              <div key={idx} className="flex space-x-3 items-start">
                <div className="p-2 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-100/50 dark:border-blue-900/30 text-blue-500">
                  <Shirt className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-250">
                    {item.label}
                  </h4>
                  <p className="text-[11px] text-slate-450 dark:text-slate-400 mt-0.5 leading-normal">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-850 mt-4">
          <AlertCircle className="w-4 h-4 text-blue-500 shrink-0" />
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold leading-normal">
            Verify with latest local warnings before embarking on remote tours.
          </p>
        </div>
      </div>

    </div>
  )
}
