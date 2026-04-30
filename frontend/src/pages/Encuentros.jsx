import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Search, X, CheckCircle, Clock, AlertTriangle, ChevronDown, ChevronUp, Navigation } from 'lucide-react'
import Navbar  from '../components/Navbar'
import Footer  from '../components/Footer'
import { getEncounters } from '../api/api'
import { useSport } from '../context/SportContext'
import ShareButton from '../components/ShareButton'

const isDescansa = (enc) => {
  const away  = (enc.away_display  ?? enc.away_team_name  ?? '').toLowerCase().trim()
  const home  = (enc.home_display  ?? enc.home_team_name  ?? '').toLowerCase().trim()
  const field = (enc.field ?? '').toLowerCase().trim()
  return away === 'descansa' || home === 'descansa' || field === 'descansa'
}

const STATUS_LABELS = { scheduled: 'Programado', completed: 'Finalizado', postponed: 'Pospuesto' }
const STATUS_COLORS = {
  scheduled:  'text-brand-400 bg-brand-400/10 border-brand-400/30',
  completed:  'text-green-400 bg-green-400/10 border-green-400/30',
  postponed:  'text-amber-400 bg-amber-400/10 border-amber-400/30',
}
const STATUS_ICONS = { scheduled: Clock, completed: CheckCircle, postponed: AlertTriangle }

function ScoreBadge({ homeScore, awayScore, homeDisplay, awayDisplay, status }) {
  if (status === 'postponed') {
    return <span className="text-amber-400 text-sm font-medium">Pospuesto</span>
  }
  if (homeScore !== null && awayScore !== null) {
    const homeWon = homeScore > awayScore
    const awayWon = awayScore > homeScore
    return (
      <div className="flex items-center gap-1 font-display">
        <span className={`text-2xl ${homeWon ? 'text-white' : 'text-white/30'}`}>{homeScore}</span>
        <span className="text-white/30 text-lg mx-1">–</span>
        <span className={`text-2xl ${awayWon ? 'text-white' : 'text-white/30'}`}>{awayScore}</span>
      </div>
    )
  }
  return <span className="text-white/30 font-display text-xl">vs</span>
}

function TeamDisplay({ logo, name, color, won, slug }) {
  const inner = (
    <div className={`flex flex-col items-center gap-2 min-w-0 ${won === false ? 'opacity-50' : ''}`}>
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform duration-150 hover:scale-105"
        style={{ background: color ? `${color}20` : 'rgba(255,255,255,0.05)', border: `1px solid ${color || 'rgba(255,255,255,0.1)'}40` }}
      >
        {logo
          ? <img src={logo} alt={name} className="w-10 h-10 object-contain" />
          : <span className="text-2xl">⚾</span>
        }
      </div>
      <p className="text-white text-sm font-semibold text-center leading-tight max-w-[100px]">{name}</p>
      {slug && (
        <span className="text-brand-400 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          Ver equipo →
        </span>
      )}
    </div>
  )

  if (slug) {
    return (
      <Link to={`/${slug}`} className="group" onClick={e => e.stopPropagation()}>
        {inner}
      </Link>
    )
  }
  return inner
}

function DescansaRow({ enc, i }) {
  const date     = new Date(enc.game_date)
  const validDate = !isNaN(date.getTime())
  const awayIsTag = (enc.away_display ?? '').toLowerCase().trim() === 'descansa'
  const homeIsTag = (enc.home_display ?? '').toLowerCase().trim() === 'descansa'
  const teams = [
    !homeIsTag && enc.home_display,
    !awayIsTag && enc.away_display,
  ].filter(Boolean)

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: i * 0.04 }}
      className="px-6 py-4 flex flex-wrap items-center gap-3"
    >
      <span className="text-xl opacity-35 select-none">💤</span>
      <div className="flex-1 min-w-0">
        <p className="text-white/55 font-semibold text-sm truncate">
          {teams.join(' · ')}
        </p>
        <p className="text-white/25 text-xs mt-0.5">Semana de descanso</p>
      </div>
      {validDate && (
        <span className="text-white/20 text-xs whitespace-nowrap">
          {date.toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' })}
        </span>
      )}
      <span className="px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-white/5 text-white/30 border border-white/10">
        DESCANSA
      </span>
    </motion.div>
  )
}

function DivisionTable({ division, encounters }) {
  const [expanded, setExpanded] = useState(true)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
    >
      {/* Division header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-6 py-4 border-b border-white/5 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-2 h-6 rounded-full bg-brand-500" />
          <h3 className="font-display text-lg text-white tracking-wide">{division}</h3>
          <span className="text-sm text-white/30">{encounters.length} juego{encounters.length !== 1 ? 's' : ''}</span>
        </div>
        {expanded ? <ChevronUp size={18} className="text-white/30" /> : <ChevronDown size={18} className="text-white/30" />}
      </button>

      {expanded && (
        <div className="divide-y divide-white/5">
          {encounters.map((enc, i) => {
            if (isDescansa(enc)) return <DescansaRow key={enc.id} enc={enc} i={i} />

            const date    = new Date(enc.game_date)
            const hasScore = enc.home_score !== null && enc.away_score !== null
            const homeWon = hasScore ? enc.home_score > enc.away_score : null
            const awayWon = hasScore ? enc.away_score > enc.home_score : null
            const Icon    = STATUS_ICONS[enc.status]
            const showField = enc.field && enc.field.toLowerCase().trim() !== 'descansa'

            return (
              <motion.div
                key={enc.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="px-6 py-5"
              >
                {/* Mobile layout */}
                <div className="flex flex-col gap-4">
                  {/* Date + status + field row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/40">
                      <span className="capitalize">
                        {date.toLocaleDateString('es', { weekday: 'long', month: 'long', day: 'numeric' })}
                      </span>
                      <span className="text-white/20">·</span>
                      <span>{date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</span>
                      {showField && (
                        enc.field_map_url ? (
                          <a
                            href={enc.field_map_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={e => e.stopPropagation()}
                            className="flex items-center gap-1 text-brand-400 hover:text-brand-300 transition-colors"
                          >
                            <Navigation size={13} />
                            {enc.field} · Cómo llegar
                          </a>
                        ) : (
                          <span className="flex items-center gap-1">📍 {enc.field}</span>
                        )
                      )}
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[enc.status]}`}>
                      <Icon size={11} />
                      {STATUS_LABELS[enc.status]}
                    </span>
                  </div>

                  {/* Teams + score */}
                  <div className="flex items-center justify-between gap-4">
                    <TeamDisplay
                      logo={enc.home_logo}
                      name={enc.home_display}
                      color={enc.home_color}
                      won={homeWon}
                      slug={enc.home_slug}
                    />

                    <div className="flex flex-col items-center gap-1 flex-1">
                      <ScoreBadge
                        homeScore={enc.home_score}
                        awayScore={enc.away_score}
                        homeDisplay={enc.home_display}
                        awayDisplay={enc.away_display}
                        status={enc.status}
                      />
                      {hasScore && (
                        <p className="text-xs text-white/30">
                          {homeWon ? enc.home_display : awayWon ? enc.away_display : 'Empate'}
                          {!(!homeWon && !awayWon) && ' gana'}
                        </p>
                      )}
                    </div>

                    <TeamDisplay
                      logo={enc.away_logo}
                      name={enc.away_display}
                      color={enc.away_color}
                      won={awayWon}
                      slug={enc.away_slug}
                    />
                  </div>

                  {/* Notes */}
                  {enc.notes && (
                    <p className="text-xs text-white/30 italic border-t border-white/5 pt-2">{enc.notes}</p>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

export default function Encuentros() {
  const [search,    setSearch]    = useState('')
  const [dateFrom,  setDateFrom]  = useState('')
  const [dateTo,    setDateTo]    = useState('')
  const [weekMode,  setWeekMode]  = useState('current')
  const { sport } = useSport()

  const queryParams = useMemo(() => {
    const p = { sport }
    if (weekMode === 'current' && !search && !dateFrom && !dateTo) {
      p.week = 'current'
    } else {
      p.week = 'all'
      if (search)   p.search    = search
      if (dateFrom) p.date_from = dateFrom
      if (dateTo)   p.date_to   = dateTo
    }
    return p
  }, [weekMode, search, dateFrom, dateTo, sport])

  const { data, isLoading } = useQuery({
    queryKey: ['encounters-public', queryParams],
    queryFn:  () => getEncounters(queryParams),
  })

  const grouped = data?.data?.grouped ?? {}
  const total   = data?.data?.total   ?? 0

  const isSearching = search || dateFrom || dateTo

  const clearSearch = () => { setSearch(''); setDateFrom(''); setDateTo('') }

  return (
    <div className="min-h-screen bg-[#0d0419]">
      <Navbar />

      {/* Header */}
      <div className="relative pt-28 pb-16 overflow-hidden">
        <div className="absolute inset-0 field-lines opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/20 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="section-sub text-brand-400 mb-3"
          >
            Calendario de Juegos
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="section-title"
          >
            ENCUENTROS
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-white/40 mt-4 text-lg max-w-xl"
          >
            Juegos de la semana organizados por división y Resultados de juegos anteriores.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-5">
            <ShareButton title="Encuentros — SoloBeis" text="Mira el calendario de juegos de la liga en SoloBeis" />
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-24">
        {/* Week / Search mode toggle */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => {
              setWeekMode("current");
              clearSearch();
            }}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${weekMode === "current" && !isSearching ? "bg-brand-600 text-white shadow-lg shadow-brand-600/30" : "bg-white/5 text-white/50 hover:text-white"}`}
          >
            Esta Semana
          </button>
          <button
            onClick={() => setWeekMode("all")}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${weekMode === "all" || isSearching ? "bg-brand-600 text-white shadow-lg shadow-brand-600/30" : "bg-white/5 text-white/50 hover:text-white"}`}
          >
            Buscar / Historial
          </button>
        </div>

        {/* Search filters */}
        {(weekMode === "all" || isSearching) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-5 mb-8 flex flex-wrap gap-4"
          >
            {/* Team search */}
            <div className="flex-1 min-w-[200px] relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white-custom pointer-events-none"
              />
              <label className="block text-white/40 text-xs mb-1">Busqueda</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar equipo..."
                className="form-input pl-9 w-full"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Date from */}
            <div className="flex-1 min-w-[160px]">
              <label className="block text-white/40 text-xs mb-1">Desde</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="form-input w-full"
              />
            </div>

            {/* Date to */}
            <div className="flex-1 min-w-[160px]">
              <label className="block text-white/40 text-xs mb-1">Hasta</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="form-input w-full"
              />
            </div>

            {isSearching && (
              <div className="flex items-end">
                <button
                  onClick={clearSearch}
                  className="btn-outline text-sm h-10"
                >
                  <X size={14} /> Limpiar
                </button>
              </div>
            )}
          </motion.div>
        )}

        {/* Results */}
        {isLoading ? (
          <div className="flex justify-center py-32">
            <div className="spinner" />
          </div>
        ) : total === 0 ? (
          <div className="text-center py-32 text-white/30">
            <p className="text-6xl mb-4">⚾</p>
            <p className="text-lg mb-2">
              {isSearching
                ? "Sin resultados para tu búsqueda"
                : "No hay juegos programados esta semana"}
            </p>
            {isSearching ? (
              <button
                onClick={clearSearch}
                className="mt-4 btn-outline text-sm"
              >
                Limpiar búsqueda
              </button>
            ) : (
              <button
                onClick={() => setWeekMode("all")}
                className="mt-4 btn-outline text-sm"
              >
                Ver historial completo
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped)
              .sort(([a], [b]) => {
                const ORDER = ['ESP','AAA','AA','A','B','C1','C2','D','E','F','V']
                const ia = ORDER.indexOf(a), ib = ORDER.indexOf(b)
                if (ia !== -1 && ib !== -1) return ia - ib
                if (ia !== -1) return -1
                if (ib !== -1) return 1
                return a.localeCompare(b)
              })
              .map(([division, encounters]) => (
                <DivisionTable
                  key={division}
                  division={division}
                  encounters={encounters}
                />
              ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
