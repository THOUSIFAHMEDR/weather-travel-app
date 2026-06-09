import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { 
  Sun, Moon, Search, CloudSun, Heart, Map, Bell, 
  MapPin, Compass, Loader2
} from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
}

interface GeocodeSuggestion {
  name: string
  lat: number
  lon: number
  country?: string
  state?: string
}

export default function Layout({ children }: LayoutProps) {
  const { 
    unit, toggleUnit, current, setCoords 
  } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  })
  
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Sync theme to document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  // Handle clicking outside geocomplete dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Geocoding API fetch
  useEffect(() => {
    if (searchQuery.trim().length < 3) {
      setSuggestions([])
      return
    }

    const timer = setTimeout(async () => {
      setIsSearching(true)
      const key = import.meta.env.VITE_OWM_KEY
      
      if (!key || key === 'your_api_key_here') {
        setSuggestions([])
        setIsSearching(false)
        return
      }

      try {
        const res = await fetch(
          `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(searchQuery)}&limit=5&appid=${key}`
        )
        if (res.ok) {
          const data = (await res.json()) as GeocodeSuggestion[]
          setSuggestions(data)
          setShowDropdown(true)
        }
      } catch (err) {
        console.error('Error fetching geocoding suggestion:', err)
      } finally {
        setIsSearching(false)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleSelectCity = (city: GeocodeSuggestion) => {
    setCoords({ lat: city.lat, lon: city.lon })
    setSearchQuery('')
    setShowDropdown(false)
    if (location.pathname !== '/') {
      navigate('/')
    }
  }

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Compass },
    { path: '/favorites', label: 'Favorites', icon: Heart },
    { path: '/map', label: 'Weather Map', icon: Map },
    { path: '/alerts', label: 'Alerts', icon: Bell },
  ]

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 glass-nav border-r border-slate-200 dark:border-slate-800 p-6 space-y-8 z-30 shrink-0">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-600 dark:bg-blue-500 rounded-xl text-white shadow-lg shadow-blue-500/30">
            <CloudSun className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-blue-600 via-indigo-500 to-teal-400 bg-clip-text text-transparent">
              Vagabond Sky
            </h1>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold tracking-wider uppercase">
              Weather & Travel
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : ''}`} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Footer info / Settings toggle */}
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800/80">
          {current && (
            <div className="flex items-center space-x-2 text-xs text-slate-400 dark:text-slate-500">
              <MapPin className="w-3.5 h-3.5" />
              <span className="truncate">{current.city}, {current.country}</span>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-20 md:pb-0 h-screen">
        
        {/* Header bar */}
        <header className="glass-nav border-b border-slate-200 dark:border-slate-800 sticky top-0 px-6 py-4 flex items-center justify-between z-20 gap-4">
          
          {/* Left info (mobile logo) */}
          <div className="flex items-center md:hidden space-x-2">
            <CloudSun className="w-6 h-6 text-blue-500" />
            <span className="font-bold text-sm tracking-tight">Vagabond Sky</span>
          </div>

          {/* Search bar */}
          <div ref={dropdownRef} className="relative flex-1 max-w-md">
            <div className="relative">
              <input
                type="text"
                placeholder="Search city (e.g. New York, Tokyo)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-search"
              />
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                {isSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </div>
            </div>

            {/* Suggestions dropdown */}
            {showDropdown && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-200">
                {suggestions.map((city, idx) => (
                  <button
                    key={`${city.lat}-${city.lon}-${idx}`}
                    onClick={() => handleSelectCity(city)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 last:border-b-0 transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-sm">{city.name}</span>
                      {city.state && (
                        <span className="text-xs text-slate-400 dark:text-slate-500 ml-1.5">
                          {city.state}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-md">
                      {city.country}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick actions (Theme & Unit toggle) */}
          <div className="flex items-center space-x-2">
            {/* Units Toggle */}
            <button
              onClick={toggleUnit}
              className="btn-secondary font-semibold text-xs min-w-[36px]"
              title={unit === 'metric' ? 'Switch to Fahrenheit' : 'Switch to Celsius'}
            >
              {unit === 'metric' ? '°C' : '°F'}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="btn-secondary"
              title="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>
          </div>
        </header>

        {/* Page contents */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Bottom Nav - Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 glass-nav border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-4 pb-safe z-30">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                isActive 
                  ? 'text-blue-600 dark:text-blue-400 scale-105' 
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5 stroke-[2.2px]" />
              <span className="text-[9px] mt-0.5 font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>
      
    </div>
  )
}
