import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useApp } from './context/AppContext'
import Layout from './components/Layout'

// Pages
import Dashboard from './pages/Dashboard'
import Favorites from './pages/Favorites'
import WeatherMap from './pages/Map'
import Alerts from './pages/Alerts'

function AppInner() {
  const { setCoords, coords } = useApp()
  console.log("Vite Key Check:", import.meta.env.VITE_OWM_KEY)

  useEffect(() => {
    // If coords are already set (e.g. from favorites loading click), don't force reset
    if (coords) return

    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => {
        console.warn('Geolocation failed or denied, using fallback Bengaluru coords.', err)
        setCoords({ lat: 12.9716, lon: 77.5946 }) // fallback: Bengaluru
      }
    )
  }, [setCoords, coords])

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/map" element={<WeatherMap />} />
          <Route path="/alerts" element={<Alerts />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

export default function App() {
  return <AppInner />
}