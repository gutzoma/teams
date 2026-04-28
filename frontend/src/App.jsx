import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import Lenis from 'lenis'
import Home       from './pages/Home'
import News       from './pages/News'
import NewsDetail from './pages/NewsDetail'
import Teams      from './pages/Teams'
import TeamDetail   from './pages/TeamDetail'
import Encuentros   from './pages/Encuentros'
import Estadios     from './pages/Estadios'
import Standing     from './pages/Standing'
import Login        from './admin/Login'
import Dashboard  from './admin/Dashboard'
import NewsManager   from './admin/NewsManager'
import BannerManager from './admin/BannerManager'
import TeamManager   from './admin/TeamManager'
import PlayerManager from './admin/PlayerManager'
import EventManager       from './admin/EventManager'
import EncounterManager       from './admin/EncounterManager'
import AdvertisementManager   from './admin/AdvertisementManager'
import StoreManager           from './admin/StoreManager'
import Tienda                 from './pages/Tienda'
import ProductDetail          from './pages/ProductDetail'
import AdminLayout            from './admin/AdminLayout'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('sb_token')
  return token ? children : <Navigate to="/admin/login" replace />
}

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.08, smoothWheel: true })
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf) }
    requestAnimationFrame(raf)
    return () => lenis.destroy()
  }, [])

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#0c1a2e', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' },
        }}
      />

      <Routes>
        {/* Public */}
        <Route path="/"           element={<Home />} />
        <Route path="/noticias"   element={<News />} />
        <Route path="/noticias/:slug" element={<NewsDetail />} />
        <Route path="/equipos"       element={<Teams />} />
        <Route path="/:slug" element={<TeamDetail />} />
        <Route path="/encuentros"    element={<Encuentros />} />
        <Route path="/estadios"      element={<Estadios />} />
        <Route path="/standings"     element={<Standing />} />
        <Route path="/tienda"        element={<Tienda />} />
        <Route path="/tienda/:slug"  element={<ProductDetail />} />

        {/* Admin */}
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index                element={<Dashboard />} />
          <Route path="noticias"      element={<NewsManager />} />
          <Route path="banners"       element={<BannerManager />} />
          <Route path="equipos"       element={<TeamManager />} />
          <Route path="jugadores"     element={<PlayerManager />} />
          <Route path="eventos"       element={<EventManager />} />
          <Route path="encuentros"    element={<EncounterManager />} />
          <Route path="publicidad"    element={<AdvertisementManager />} />
          <Route path="tienda"        element={<StoreManager />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
