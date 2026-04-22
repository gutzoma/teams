import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import Home       from './pages/Home'
import News       from './pages/News'
import NewsDetail from './pages/NewsDetail'
import Teams      from './pages/Teams'
import TeamDetail   from './pages/TeamDetail'
import Encuentros   from './pages/Encuentros'
import Login        from './admin/Login'
import Dashboard  from './admin/Dashboard'
import NewsManager   from './admin/NewsManager'
import BannerManager from './admin/BannerManager'
import TeamManager   from './admin/TeamManager'
import PlayerManager from './admin/PlayerManager'
import EventManager       from './admin/EventManager'
import EncounterManager   from './admin/EncounterManager'
import AdminLayout        from './admin/AdminLayout'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('sb_token')
  return token ? children : <Navigate to="/admin/login" replace />
}

export default function App() {
  const cursorRef    = useRef(null)
  const cursorDotRef = useRef(null)

  useEffect(() => {
    // Smooth scroll with Lenis
    const lenis = new Lenis({ lerp: 0.08, smoothWheel: true })
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf) }
    requestAnimationFrame(raf)

    // Custom cursor
    const cursor    = cursorRef.current
    const cursorDot = cursorDotRef.current
    let mx = 0, my = 0, cx = 0, cy = 0

    const moveCursor = (e) => {
      mx = e.clientX
      my = e.clientY
      if (cursorDot) { cursorDot.style.left = mx + 'px'; cursorDot.style.top = my + 'px' }
    }

    const animCursor = () => {
      cx += (mx - cx) * 0.12
      cy += (my - cy) * 0.12
      if (cursor) { cursor.style.left = cx + 'px'; cursor.style.top = cy + 'px' }
      requestAnimationFrame(animCursor)
    }
    animCursor()

    const addHover = () => cursor?.classList.add('hover')
    const rmHover  = () => cursor?.classList.remove('hover')

    document.addEventListener('mousemove', moveCursor)
    document.querySelectorAll('a, button, [data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', addHover)
      el.addEventListener('mouseleave', rmHover)
    })

    return () => {
      lenis.destroy()
      document.removeEventListener('mousemove', moveCursor)
    }
  }, [])

  return (
    <BrowserRouter>
      <div ref={cursorRef}    className="cursor" />
      <div ref={cursorDotRef} className="cursor-dot" />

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
        <Route path="/equipos/:id"   element={<TeamDetail />} />
        <Route path="/encuentros"    element={<Encuentros />} />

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
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
