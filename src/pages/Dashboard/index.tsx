import React from 'react'
import { useApp } from '../../context/AppContext'
import { useWeather } from '../../hooks/useWeather'
import { useAQI } from '../../hooks/useAQI'
import { useTravelScore } from '../../hooks/useTravelScore'
import AQIBadge from '../../components/AQIBadge'
import MetricCard from '../../components/MetricCard'
import TravelScore from '../../components/TravelScore'
import ForecastSection from '../../components/ForecastSection'
import { 
  Heart, Thermometer, Droplets, Wind, Umbrella, 
  MapPin, RefreshCw, AlertTriangle
} from 'lucide-react'

export default function Dashboard() {
  // Execute custom hooks to fetch data on coords/unit changes
  useWeather()
  useAQI()
  useTravelScore()

  const { 
    current, hourly, daily, aqi, travelScore, 
    loading, error, unit, favorites, 
    addFavorite, removeFavorite, coords
  } = useApp()

  const isFavorite = current && favorites.some(
    f => f.name.toLowerCase() === current.city.toLowerCase() && f.country === current.country
  )

  const handleToggleFavorite = () => {
    if (!current || !coords) return
    if (isFavorite) {
      const fav = favorites.find(
        f => f.name.toLowerCase() === current.city.toLowerCase() && f.country === current.country
      )
      if (fav) removeFavorite(fav.id)
    } else {
      addFavorite({
        id: `${coords.lat}-${coords.lon}-${Date.now()}`,
        name: current.city,
        country: current.country,
        lat: coords.lat,
        lon: coords.lon
      })
    }
  }

  // Weather condition styling helper
  const getWeatherTheme = (icon: string) => {
    if (icon.startsWith('01') || icon.startsWith('02')) {
      return 'from-amber-500/10 via-orange-500/5 to-transparent'
    }
    if (icon.startsWith('09') || icon.startsWith('10') || icon.startsWith('11')) {
      return 'from-blue-600/10 via-cyan-500/5 to-transparent'
    }
    return 'from-slate-500/10 via-slate-600/5 to-transparent'
  }

  // Beautiful Skeleton Loader
  if (loading && !current) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* Header Skeleton */}
        <div className="h-32 bg-slate-200 dark:bg-slate-900 rounded-3xl w-full" />
        
        {/* Middle row Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-48 bg-slate-200 dark:bg-slate-900 rounded-2xl" />
          <div className="h-48 bg-slate-200 dark:bg-slate-900 rounded-2xl" />
          <div className="h-48 bg-slate-200 dark:bg-slate-900 rounded-2xl" />
        </div>

        {/* Travel score & Breakdown Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-64 bg-slate-200 dark:bg-slate-900 rounded-3xl" />
          <div className="h-64 bg-slate-200 dark:bg-slate-900 rounded-3xl" />
          <div className="h-64 bg-slate-200 dark:bg-slate-900 rounded-3xl" />
        </div>
      </div>
    )
  }

  // Error State
  if (error) {
    return (
      <div className="glass-card rounded-3xl p-8 border border-red-200 dark:border-red-950/30 text-center max-w-xl mx-auto my-12">
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl inline-block mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-red-650 dark:text-red-400">Unable to load weather</h3>
        <p className="text-xs text-slate-450 dark:text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
          We encountered an error loading weather info: "{error}". Please verify your internet connection or check your OpenWeatherMap key configuration.
        </p>
        {coords && (
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/25 flex items-center space-x-2 mx-auto transition-transform active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Connection</span>
          </button>
        )}
      </div>
    )
  }

  if (!current) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500 mb-4" />
        <p className="text-sm font-semibold text-slate-400 dark:text-slate-500">
          Bootstrapping geolocation coordinates...
        </p>
      </div>
    )
  }

  // Get average rain chance from hourly
  const currentRainProb = hourly.length > 0 ? Math.round(hourly[0].pop * 100) : 0
  const bgGradient = getWeatherTheme(current.icon)

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* 1. HERO WEATHER BANNER */}
      <section className={`glass-card rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 bg-gradient-to-br ${bgGradient} relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6`}>
        
        {/* Subtle animated floating circle background */}
        <div className="absolute right-10 top-0 w-72 h-72 rounded-full bg-blue-500/5 dark:bg-blue-400/5 blur-3xl animate-glow pointer-events-none" />

        <div className="space-y-3.5 z-10">
          {/* Location details */}
          <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
            <MapPin className="w-4 h-4 text-blue-500" />
            <span className="font-semibold text-sm">{current.city}, {current.country}</span>
            <span className="text-slate-350 dark:text-slate-650">•</span>
            <span className="text-xs font-medium">
              {new Date(current.dt * 1000).toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
            </span>
          </div>

          <div className="flex items-baseline space-x-3">
            <h2 className="text-5xl md:text-6xl font-extrabold tracking-tight">
              {current.temp}°
            </h2>
            <span className="text-sm font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wide">
              {current.description}
            </span>
          </div>

          <div className="flex space-x-4 text-xs font-semibold text-slate-450 dark:text-slate-400">
            <span>Feels like: <strong className="text-slate-700 dark:text-slate-250">{current.feelsLike}°</strong></span>
            {daily.length > 0 && (
              <>
                <span>•</span>
                <span>High: <strong className="text-slate-700 dark:text-slate-250">{daily[0].tempMax}°</strong></span>
                <span>•</span>
                <span>Low: <strong className="text-slate-700 dark:text-slate-250">{daily[0].tempMin}°</strong></span>
              </>
            )}
          </div>
        </div>

        {/* Action Button + Weather Icon */}
        <div className="flex items-center space-x-4 self-end md:self-center z-10 shrink-0">
          {/* Favorites Heart Toggle */}
          <button
            onClick={handleToggleFavorite}
            className={`p-3.5 rounded-2xl border transition-all duration-200 ${
              isFavorite 
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 scale-105 shadow-md shadow-rose-500/5' 
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800/80 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500'
            }`}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500' : ''}`} />
          </button>

          {/* Large Icon */}
          <img
            src={`https://openweathermap.org/img/wn/${current.icon}@4x.png`}
            alt={current.description}
            className="w-24 h-24 select-none drop-shadow-md"
            draggable="false"
          />
        </div>
      </section>

      {/* 2. AIR QUALITY & CORE WEATHER METRICS */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Column 1: AQIBadge */}
        <div className="lg:col-span-1">
          <AQIBadge data={aqi} />
        </div>

        {/* Column 2 & 3: Reusable Metric Cards (2x2 grid) */}
        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          <MetricCard
            title="Feels Like"
            value={current.feelsLike}
            unit="°"
            icon={Thermometer}
            description="Adjusted for wind chill and relative humidity."
            accentClass="from-amber-500/15 to-orange-500/5"
          />
          <MetricCard
            title="Precipitation"
            value={currentRainProb}
            unit="%"
            icon={Umbrella}
            description="Likelihood of precipitation in the next hour."
            accentClass="from-blue-500/15 to-teal-500/5"
          />
          <MetricCard
            title="Humidity"
            value={current.humidity}
            unit="%"
            icon={Droplets}
            description="Amount of water vapor in the atmosphere."
            accentClass="from-indigo-500/15 to-purple-500/5"
          />
          <MetricCard
            title="Wind Speed"
            value={current.windSpeed}
            unit={unit === 'metric' ? ' m/s' : ' mph'}
            icon={Wind}
            description={`Speed of wind airflow. Measured in ${unit === 'metric' ? 'meters per second' : 'miles per hour'}.`}
            accentClass="from-emerald-500/15 to-teal-500/5"
          />
        </div>
      </section>

      {/* 3. TRAVEL SCORE INTEL */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-200">Travel Intelligence</h3>
        <TravelScore score={travelScore} current={current} aqi={aqi} />
      </section>

      {/* 4. DETAILS FORECAST */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-200">Forecast Panel</h3>
        <ForecastSection hourly={hourly} daily={daily} />
      </section>

    </div>
  )
}

// Inline Loader helper
function Loader2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}
