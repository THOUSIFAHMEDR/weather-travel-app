import { useEffect, useRef, useState } from 'react'
import { useApp } from '../../context/AppContext'
import L from 'leaflet'
import { MapPin, Layers, Wind, Cloud, Thermometer, Droplets, Info } from 'lucide-react'

// Overlay layers configuration
const LAYERS_CONFIG = [
  { id: 'temp_new', label: 'Temperature', icon: Thermometer, color: 'text-amber-500 bg-amber-500/10' },
  { id: 'clouds_new', label: 'Clouds', icon: Cloud, color: 'text-slate-400 bg-slate-500/10' },
  { id: 'wind_new', label: 'Wind Speed', icon: Wind, color: 'text-emerald-500 bg-emerald-500/10' },
  { id: 'precipitation_new', label: 'Precipitation', icon: Droplets, color: 'text-blue-500 bg-blue-500/10' },
]

export default function WeatherMap() {
  const { coords, current, unit } = useApp()
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  
  const [activeLayer, setActiveLayer] = useState<string>('temp_new')
  const overlayLayerRef = useRef<L.TileLayer | null>(null)
  const baseLayerRef = useRef<L.TileLayer | null>(null)
  const markerRef = useRef<L.Marker | null>(null)

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const initialLat = coords?.lat ?? 12.9716
    const initialLon = coords?.lon ?? 77.5946

    // Create Map
    const map = L.map(mapContainerRef.current, {
      zoomControl: false, // Position custom Zoom Controls
      attributionControl: true
    }).setView([initialLat, initialLon], 8)

    mapInstanceRef.current = map

    // Add standard zoom control at top-right
    L.control.zoom({ position: 'topright' }).addTo(map)

    // Base Street Layer
    const baseLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map)
    baseLayerRef.current = baseLayer

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  // Handle center coordinate changes and popup info updates
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !coords) return

    map.setView([coords.lat, coords.lon], map.getZoom() || 8)

    // Remove previous marker
    if (markerRef.current) {
      markerRef.current.remove()
    }

    // Modern glowing pulse marker
    const pulseIcon = L.divIcon({
      className: 'relative flex items-center justify-center',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      html: `
        <span class="absolute inline-flex h-6 w-6 rounded-full bg-blue-500 opacity-40 animate-ping"></span>
        <span class="relative inline-flex rounded-full h-3.5 w-3.5 bg-blue-600 border-2 border-white dark:border-slate-900 shadow-md"></span>
      `
    })

    const marker = L.marker([coords.lat, coords.lon], { icon: pulseIcon }).addTo(map)
    markerRef.current = marker

    if (current) {
      let popupContent = `Temp: <strong>${current.temp}°</strong>`

      if (activeLayer === 'clouds_new') {
        popupContent = `Condition: <strong style="text-transform: capitalize;">${current.description}</strong>`
      } else if (activeLayer === 'wind_new') {
        popupContent = `Wind: <strong>${current.windSpeed} ${unit === 'metric' ? 'm/s' : 'mph'}</strong>`
      } else if (activeLayer === 'precipitation_new') {
        popupContent = `Humidity: <strong>${current.humidity}%</strong>`
      }

      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; font-size: 11px; padding: 2px; line-height: 1.4;">
          <h4 style="margin: 0 0 2px 0; font-weight: 800; color: #3b82f6;">${current.city}</h4>
          <span style="color: #64748b;">${popupContent}</span>
        </div>
      `).openPopup()
    }

  }, [coords, current, activeLayer, unit])

  // Handle weather overlay layer changes
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    // Remove existing weather overlay layer
    if (overlayLayerRef.current) {
      overlayLayerRef.current.remove()
      overlayLayerRef.current = null
    }

    const key = import.meta.env.VITE_OWM_KEY
    if (!key || key === 'your_api_key_here') return

    // Load OWM Weather layer
    const weatherLayer = L.tileLayer(
      `https://tile.openweathermap.org/map/${activeLayer}/{z}/{x}/{y}.png?appid=${key}`,
      {
        maxZoom: 18,
        opacity: 0.65,
        attribution: 'Weather data © OpenWeatherMap'
      }
    ).addTo(map)

    overlayLayerRef.current = weatherLayer
  }, [activeLayer])

  const handleSelectLayer = (layerId: string) => {
    setActiveLayer(layerId)
  }


  return (
    <div className="space-y-6 animate-in fade-in duration-300 h-[calc(100vh-140px)] flex flex-col min-h-0">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Interactive Weather Radar</h2>
          <p className="text-xs text-slate-450 dark:text-slate-500 mt-1 font-semibold uppercase tracking-wider">
            Visualize clouds, temperature profiles, and storm patterns globally
          </p>
        </div>

        {current && (
          <div className="flex items-center space-x-2 text-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-1.5 px-3 rounded-full font-semibold">
            <MapPin className="w-3.5 h-3.5 text-blue-500" />
            <span>Map Center: {current.city}</span>
          </div>
        )}
      </div>

      {/* Main Map Container Area */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Layer Side Panel (1 Col) */}
        <div className="glass-card rounded-3xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between lg:h-full overflow-y-auto shrink-0">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-slate-150 dark:border-slate-850">
              <Layers className="w-4 h-4 text-blue-500" />
              <h3 className="font-bold text-sm">Weather Layers</h3>
            </div>

            <div className="space-y-2.5">
              {LAYERS_CONFIG.map((layer) => {
                const Icon = layer.icon
                const isActive = layer.id === activeLayer
                return (
                  <button
                    key={layer.id}
                    onClick={() => handleSelectLayer(layer.id)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                      isActive
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/25 scale-[1.02]'
                        : 'bg-slate-50/50 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-550 dark:text-slate-400'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-1.5 rounded-lg border border-transparent ${
                        isActive ? 'bg-white/10 text-white' : layer.color
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold">{layer.label}</span>
                    </div>
                  </button>
                )}
              )}
            </div>
          </div>

          {/* Key fallback warning */}
          <div className="flex items-start space-x-2.5 p-3.5 bg-blue-550/5 dark:bg-blue-500/5 border border-blue-500/20 rounded-2xl mt-6">
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-relaxed font-medium">
              OpenWeatherMap weather tiles require a configured API Key. If tiles do not render, check your <code className="bg-slate-200/50 dark:bg-slate-800/50 px-1 py-0.5 rounded">VITE_OWM_KEY</code> settings in <code className="bg-slate-200/50 dark:bg-slate-800/50 px-1 py-0.5 rounded">.env</code>.
            </p>
          </div>
        </div>

        {/* Map Canvas (3 Cols) */}
        <div className="lg:col-span-3 h-[450px] lg:h-full glass-card border border-slate-200 dark:border-slate-800 rounded-3xl p-1 relative overflow-hidden">
          <div ref={mapContainerRef} className="w-full h-full rounded-2xl relative z-10" />
        </div>

      </div>

    </div>
  )
}
