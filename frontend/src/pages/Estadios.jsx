import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Search, X, MapPin, Users, Calendar, Layers, ExternalLink, Landmark } from 'lucide-react'
import ShareButton from '../components/ShareButton'
import { getTeams } from '../api/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function VenueCard({ venue, teams, index }) {
  const teamsList = teams.filter(t => t.venue?.name?.toLowerCase() === venue.name.toLowerCase())

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      className="glass-card overflow-hidden group"
    >
      {/* Image */}
      <div className="relative h-52 bg-white/5 overflow-hidden">
        {venue.image ? (
          <img
            src={venue.image}
            alt={venue.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={e => { e.target.style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Landmark size={52} className="text-white/10" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0419] via-[#0d0419]/30 to-transparent" />

        {/* Team logos overlaid on image */}
        {teamsList.length > 0 && (
          <div className="absolute bottom-3 left-4 flex -space-x-2">
            {teamsList.map(t => (
              <Link
                key={t.id}
                to={`/${t.slug}`}
                title={t.name}
                className="w-9 h-9 rounded-full border-2 border-[#0d0419] bg-white/10 flex items-center justify-center flex-shrink-0 hover:z-10 hover:scale-110 transition-transform"
                style={{ background: `${t.primary_color}30` }}
              >
                {t.logo
                  ? <img src={t.logo} alt={t.name} className="w-5 h-5 object-contain" />
                  : <span className="text-white text-xs font-bold">{t.name.charAt(0)}</span>
                }
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h2 className="text-white font-display text-xl leading-tight">{venue.name}</h2>
          {venue.map_url && (
            <a
              href={venue.map_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 p-1.5 rounded-lg text-white/30 hover:text-brand-400 hover:bg-brand-600/10 transition-colors"
              title="Ver en Google Maps"
            ><span className='span-custom'>Ubicacion <ExternalLink size={15} /></span> 
            </a>
          )}
        </div>

        {/* Meta chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {(venue.city || venue.country) && (
            <span className="inline-flex items-center gap-1 text-white/50 text-xs">
              <MapPin size={11} className="text-brand-400" />
              {[venue.city, venue.country].filter(Boolean).join(', ')}
            </span>
          )}
          {venue.capacity && (
            <span className="inline-flex items-center gap-1 text-white/50 text-xs">
              <Users size={11} className="text-brand-400" />
              {Number(venue.capacity).toLocaleString()} cap.
            </span>
          )}
          {venue.opened_year && (
            <span className="inline-flex items-center gap-1 text-white/50 text-xs">
              <Calendar size={11} className="text-brand-400" />
              {venue.opened_year}
            </span>
          )}
          {venue.surface && (
            <span className="inline-flex items-center gap-1 text-white/50 text-xs">
              <Layers size={11} className="text-brand-400" />
              {venue.surface === 'natural' ? 'Césped natural' : 'Césped artificial'}
            </span>
          )}
        </div>

        {venue.description && (
          <p className="text-white/40 text-sm leading-relaxed line-clamp-3 mb-4">
            {venue.description}
          </p>
        )}

        {/* Teams using this venue */}
        {teamsList.length > 0 && (
          <div className="border-t border-white/5 pt-3">
            <p className="text-white/25 text-[11px] uppercase tracking-wider mb-2">
              {teamsList.length === 1 ? 'Equipo' : 'Equipos'}
            </p>
            <div className="flex flex-col gap-1.5">
              {teamsList.map(t => (
                <Link
                  key={t.id}
                  to={`/${t.slug}`}
                  className="flex items-center gap-2 group/team"
                >
                  <div
                    className="w-1 h-4 rounded-full flex-shrink-0"
                    style={{ background: t.primary_color }}
                  />
                  {t.logo && (
                    <img src={t.logo} alt="" className="w-5 h-5 object-contain flex-shrink-0" />
                  )}
                  <span className="text-white/60 text-sm group-hover/team:text-white transition-colors truncate">
                    {t.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default function Estadios() {
  const [query, setQuery] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['teams-home'],
    queryFn: getTeams,
    staleTime: 1000 * 60 * 5,
  })

  const teams = data?.data ?? []

  // Deduplicate venues by name (case-insensitive), keep one representative venue object per name
  const uniqueVenues = useMemo(() => {
    const seen = new Map()
    for (const team of teams) {
      if (!team.venue?.name) continue
      const key = team.venue.name.toLowerCase()
      if (!seen.has(key)) seen.set(key, team.venue)
    }
    return Array.from(seen.values())
  }, [teams])

  const filtered = useMemo(() => {
    if (!query.trim()) return uniqueVenues
    const q = query.toLowerCase()
    return uniqueVenues.filter(v =>
      v.name?.toLowerCase().includes(q) ||
      v.city?.toLowerCase().includes(q) ||
      v.country?.toLowerCase().includes(q)
    )
  }, [uniqueVenues, query])

  return (
    <div className="min-h-screen bg-[#0d0419]">
      <Navbar />

      {/* Hero */}
      <div className="relative pt-28 pb-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-10"
          style={{ background: 'radial-gradient(ellipse at 40% 0%, #3b82f6, transparent 60%)' }}
        />
        <div className="max-w-7xl mx-auto px-6 relative">
          <div className="w-10 h-1 rounded-full bg-brand-500 mb-3" />
          <h1 className="font-display text-5xl md:text-6xl text-white leading-none mb-2">Campos</h1>
          <p className="text-white/40 text-sm mb-4">
            Sedes de los equipos de la liga
          </p>
          <div className="mb-8">
            <ShareButton title="Campos — SoloBeis" text="Mira los estadios y campos de la liga en SoloBeis" />
          </div>

          {/* Search */}
          <div className="relative max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white-custom" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar por nombre, ciudad o país..."
              className="form-input pl-9 w-full"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 pb-24">
        {isLoading ? (
          <div className="flex justify-center py-24">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full"
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Landmark size={48} className="mx-auto mb-4 text-white/15" />
            <p className="text-white/30 text-lg">
              {query ? 'Sin resultados para tu búsqueda' : 'No hay estadios registrados'}
            </p>
            {query && (
              <button
                onClick={() => setQuery('')}
                className="btn-outline text-sm mt-4"
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : (
          <>
            {query && (
              <p className="text-white/30 text-sm mb-5">
                {filtered.length} estadio{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((venue, i) => (
                <VenueCard
                  key={venue.name}
                  venue={venue}
                  teams={teams}
                  index={i}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  )
}
