import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useSport } from '../context/SportContext'

const navLinks = [
  { label: 'Inicio',      href: '/' },
  { label: 'Noticias',    href: '/noticias' },
  { label: 'Equipos',     href: '/equipos' },
  { label: 'Encuentros',  href: '/encuentros' },
  { label: 'Estadios',    href: '/estadios' },
  { label: 'Tienda',      href: '/tienda' },
]

const SPORTS = [
  { key: 'baseball', emoji: '⚾', label: 'Baseball' },
  { key: 'softball', emoji: '🥎', label: 'Softball' },
]

function SportToggle({ mobile = false }) {
  const { sport, setSport } = useSport()

  if (mobile) {
    return (
      <div>
        <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest mb-2 px-0.5">Liga activa</p>
        <div className="grid grid-cols-2 gap-2">
          {SPORTS.map(({ key, emoji, label }) => (
            <button
              key={key}
              onClick={() => setSport(key)}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-xl font-bold transition-all duration-200 ${
                sport === key
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                  : 'bg-white/5 text-white/40 border border-white/10 hover:text-white/70'
              }`}
            >
              <span className="text-2xl leading-none">{emoji}</span>
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center p-0.5 rounded-full bg-white/5 border border-white/10" title="Cambiar liga">
      {SPORTS.map(({ key, emoji, label }) => (
        <button
          key={key}
          onClick={() => setSport(key)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${
            sport === key
              ? 'bg-brand-600 text-white shadow-lg'
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          {emoji} {label}
        </button>
      ))}
    </div>
  )
}

export { SportToggle }

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [location])

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'py-3 bg-[var(--bg)]/90 backdrop-blur-xl border-b border-white/5 shadow-2xl'
          : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center group flex-shrink-0">
          <img
            src="/logo.png"
            alt="SoloBeis"
            className="h-16 w-auto object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-lg"
          />
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-1">
          {navLinks.map(link => (
            <li key={link.href}>
              <Link
                to={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${location.pathname === link.href
                    ? 'text-white bg-brand-600/20 border border-brand-500/30'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Sport toggle — desktop */}
        <div className="hidden md:block">
          <SportToggle />
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 text-white/80 hover:text-white"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden overflow-hidden bg-[var(--bg)]/95 backdrop-blur-xl border-t border-white/5"
          >
            <div className="px-4 py-4 flex flex-col gap-2">
              {/* Sport toggle — mobile */}
              <div className="pb-3 mb-1 border-b border-white/10">
                <SportToggle mobile />
              </div>
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="px-4 py-3 rounded-lg text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
