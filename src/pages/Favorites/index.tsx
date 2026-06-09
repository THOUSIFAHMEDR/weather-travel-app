import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { fetchCurrentWeather } from '../../services/weatherAPI'
import type { FavoriteCity } from '../../types'
import { 
  Heart, Trash2, MapPin, Loader2, ArrowRight, ShieldAlert
} from 'lucide-react'

interface LiveWeather {
  temp: number
  description: string
  icon: string
}

export default function Favorites() {
  const { favorites, removeFavorite, setCoords, unit } = useApp()
  const navigate = useNavigate()
  
  const [weatherMap, setWeatherMap] = useState<Record<string, LiveWeather>>({})
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({})

  // Fetch live weather summary for each favorited city
  useEffect(() => {
    favorites.forEach(async (city) => {
      if (weatherMap[city.id] || loadingMap[city.id]) return

      setLoadingMap(prev => ({ ...prev, [city.id]: true }))
      try {
        const data = await fetchCurrentWeather({ lat: city.lat, lon: city.lon }, unit)
        setWeatherMap(prev => ({
          ...prev,
          [city.id]: {
            temp: data.temp,
            description: data.description,
            icon: data.icon
          }
        }))
      } catch (err) {
        console.error(`Error loading live weather for favorite ${city.name}:`, err)
      } finally {
        setLoadingMap(prev => ({ ...prev, [city.id]: false }))
      }
    })
  }, [favorites, unit])

  const handleSelectFavorite = (city: FavoriteCity) => {
    setCoords({ lat: city.lat, lon: city.lon })
    navigate('/')
  }

  const handleRemove = (e: React.MouseEvent, id: string) => {
    e.stopPropagation() // Stop card selection redirect
    removeFavorite(id)
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Saved Destinations</h2>
        <p className="text-xs text-slate-450 dark:text-slate-500 mt-1.5 font-semibold uppercase tracking-wider">
          Quickly monitor and jump to your favorite spots
        </p>
      </div>

      {favorites.length === 0 ? (
        /* Empty State */
        <div className="glass-card rounded-3xl p-10 border border-slate-200 dark:border-slate-800 text-center max-w-lg mx-auto mt-12 flex flex-col items-center">
          <div className="p-4 bg-rose-500/10 text-rose-500 rounded-full inline-block mb-4 animate-bounce">
            <Heart className="w-8 h-8 fill-rose-500/20" />
          </div>
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-350">No saved locations</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 max-w-xs leading-relaxed">
            Search for your target travel destinations on the Dashboard page and tap the heart icon to save them here.
          </p>
          <button
            onClick={() => navigate('/')}
            className="mt-6 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-500/25 flex items-center space-x-2 transition-all hover:scale-105 active:scale-95"
          >
            <span>Explore Weather Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        /* Favorites Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((city) => {
            const weather = weatherMap[city.id]
            const loading = loadingMap[city.id]

            return (
              <div
                key={city.id}
                onClick={() => handleSelectFavorite(city)}
                className="glass-card rounded-2xl p-5 border border-slate-200 dark:border-slate-800 cursor-pointer flex justify-between items-center transition-all duration-300 hover:scale-[1.03] hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xl group"
              >
                {/* Left details */}
                <div className="space-y-2.5 min-w-0 pr-4">
                  <div className="flex items-center space-x-1.5 text-xs text-slate-400 dark:text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-blue-500" />
                    <span className="font-bold uppercase tracking-wider">{city.country}</span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-blue-500 transition-colors">
                    {city.name}
                  </h3>

                  {weather ? (
                    <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 capitalize">
                      {weather.description}
                    </span>
                  ) : loading ? (
                    <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-md" />
                  ) : (
                    <span className="text-xs text-slate-400">Offline</span>
                  )}
                </div>

                {/* Right weather details / Actions */}
                <div className="flex flex-col items-end space-y-2 shrink-0">
                  
                  {/* Delete Button */}
                  <button
                    onClick={(e) => handleRemove(e, city.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-350 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100"
                    title="Delete favorite location"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  {/* Temp summary */}
                  {weather ? (
                    <div className="flex items-center space-x-1">
                      <img
                        src={`https://openweathermap.org/img/wn/${weather.icon}.png`}
                        alt={weather.description}
                        className="w-10 h-10 select-none"
                        draggable="false"
                      />
                      <span className="text-2xl font-extrabold tracking-tight">
                        {weather.temp}°
                      </span>
                    </div>
                  ) : loading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-blue-500 mr-2" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 text-slate-400" />
                  )}
                </div>

              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
