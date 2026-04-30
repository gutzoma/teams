import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Trophy, ChevronDown, ChevronUp, MapPin, Ghost } from 'lucide-react'
import Navbar  from '../components/Navbar'
import Footer  from '../components/Footer'
import { getStandings, getEncounters } from '../api/api'
import { useSport } from '../context/SportContext'
import ShareButton from '../components/ShareButton'

function PctBar({ pct }) {
  const pctInt = Math.round(pct * 100)
  const color  = pct >= 0.6 ? 'bg-green-500' : pct >= 0.45 ? 'bg-brand-500' : 'bg-red-500/70'
  return (
    <div className="flex items-center gap-2 min-w-[90px]">
      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pctInt}%` }} />
      </div>
      <span className={`text-xs font-bold tabular-nums w-9 text-right ${
        pct >= 0.6 ? 'text-green-400' : pct >= 0.45 ? 'text-brand-400' : 'text-red-400'
      }`}>
        {pct.toFixed(3).replace('0.', '.')}
      </span>
    </div>
  )
}

function TeamGamesRow({ team, sport }) {
  const { data, isLoading } = useQuery({
    queryKey: ['team-games', team.team_id, sport],
    queryFn:  () => getEncounters({ team_id: team.team_id, week: 'all', sport }),
    enabled:  !!team.team_id,
  })

  const games = useMemo(() => {
    const grouped = data?.data?.grouped ?? {}
    return Object.values(grouped)
      .flat()
      .sort((a, b) => new Date(a.game_date) - new Date(b.game_date))
  }, [data])

  const getResult = (game) => {
    const isHome = String(game.home_team_id) === String(team.team_id)
    if (game.status === 'postponed') return { label: 'Pospuesto', cls: 'text-amber-400 bg-amber-400/10 border-amber-400/20' }
    if (game.status === 'scheduled') return { label: 'Pendiente', cls: 'text-white/30 bg-white/5 border-white/10' }
    if (game.status === 'completed') {
      const hs = Number(game.home_score), as = Number(game.away_score)
      const won = isHome ? hs > as : as > hs
      return won
        ? { label: 'Victoria', cls: 'text-green-400 bg-green-400/10 border-green-400/20' }
        : { label: 'Derrota',  cls: 'text-red-400  bg-red-400/10  border-red-400/20'  }
    }
    return { label: game.status, cls: 'text-white/30 bg-white/5 border-white/10' }
  }

  const fmtDate = (d) => new Date(d).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' })
  const fmtTime = (d) => new Date(d).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })

  return (
    <tr>
      <td colSpan={7} className="p-0 bg-[rgba(255,255,255,0.02)] border-b border-white/5">
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-2">
              {isLoading ? (
                <div className="flex justify-center py-5">
                  <div className="spinner" style={{ width: 20, height: 20 }} />
                </div>
              ) : games.length === 0 ? (
                <p className="text-center text-white/25 text-sm py-5">Sin juegos registrados para este equipo.</p>
              ) : (
                <div className="space-y-1.5">
                  {games.map((game) => {
                    const isHome   = String(game.home_team_id) === String(team.team_id)
                    const opponent = isHome ? (game.away_display ?? '—') : (game.home_display ?? '—')
                    const oppLogo  = isHome ? game.away_logo : game.home_logo
                    const result   = getResult(game)

                    const myScore  = game.home_score !== null && game.away_score !== null
                      ? (isHome ? game.home_score : game.away_score) : null
                    const oppScore = game.home_score !== null && game.away_score !== null
                      ? (isHome ? game.away_score : game.home_score) : null

                    return (
                      <div
                        key={game.id}
                        className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 rounded-xl bg-white/3 hover:bg-white/5 transition-colors"
                      >
                        {/* Date */}
                        <div className="min-w-[100px]">
                          <p className="text-white/60 text-xs font-medium">{fmtDate(game.game_date)}</p>
                          <p className="text-white/25 text-[10px]">{fmtTime(game.game_date)}</p>
                        </div>

                        {/* Local / Visita badge */}
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                          isHome
                            ? 'text-brand-400 bg-brand-600/15 border-brand-600/20'
                            : 'text-white/30 bg-white/5 border-white/10'
                        }`}>
                          {isHome ? 'LOCAL' : 'VISITA'}
                        </span>

                        {/* Opponent */}
                        <div className="flex items-center gap-2 flex-1 min-w-[100px]">
                          {oppLogo
                            ? <img src={oppLogo} className="w-5 h-5 object-contain flex-shrink-0" alt="" />
                            : <div className="w-5 h-5 rounded-full bg-white/10 flex-shrink-0" />
                          }
                          <span className="text-white/70 text-sm truncate">vs {opponent}</span>
                        </div>

                        {/* Field */}
                        {game.field && (
                          <div className="hidden sm:flex items-center gap-1 text-white/25 text-xs">
                            <MapPin size={10} />
                            <span className="truncate max-w-[120px]">{game.field}</span>
                          </div>
                        )}

                        {/* Score */}
                        <div className="text-right min-w-[56px]">
                          {myScore !== null
                            ? (
                              <span className={`font-display text-lg leading-none ${
                                result.label === 'Victoria' ? 'text-green-400' :
                                result.label === 'Derrota'  ? 'text-red-400'   : 'text-white/50'
                              }`}>
                                {myScore} <span className="text-white/20 text-sm">–</span> {oppScore}
                              </span>
                            )
                            : <span className="text-white/20 font-display text-lg">—</span>
                          }
                        </div>

                        {/* Result badge */}
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${result.cls} whitespace-nowrap`}>
                          {result.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </td>
    </tr>
  )
}

export default function Standing() {
  const { sport } = useSport()
  const [divSearch,    setDivSearch]    = useState('')
  const [seasonFilter, setSeasonFilter] = useState('')
  const [divFilter,    setDivFilter]    = useState('')
  const [expandedKey,  setExpandedKey]  = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['standings', sport, seasonFilter, divFilter],
    queryFn:  () => getStandings({
      sport,
      ...(seasonFilter ? { season:   seasonFilter } : {}),
      ...(divFilter    ? { division: divFilter }    : {}),
    }),
  })

  const grouped  = data?.data?.grouped   ?? {}
  const allDivs  = data?.data?.divisions ?? []

  const visibleDivs = useMemo(() => {
    const q = divSearch.trim().toLowerCase()
    return q ? allDivs.filter(d => d.toLowerCase().includes(q)) : allDivs
  }, [allDivs, divSearch])

  const clear = () => { setDivSearch(''); setDivFilter(''); setSeasonFilter(''); setExpandedKey(null) }
  const hasFilters = divSearch || divFilter || seasonFilter

  const toggleTeam = (key) => setExpandedKey(prev => prev === key ? null : key)

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Navbar />

      {/* Header */}
      <div className="relative pt-28 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/10 via-transparent to-transparent" />
        <div className="absolute inset-0 field-lines" />
        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="section-sub text-brand-400 mb-3">
            {sport === 'softball' ? '🥎 Liga Femenil' : '⚾ Liga de Baseball'}
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="section-title">
            STANDINGS
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-white/40 mt-4 text-lg max-w-xl">
            Tabla de posiciones por división. Haz clic en un equipo para ver su historial de juegos.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-5">
            <ShareButton title="Standings — SoloBeis" text="Mira la tabla de posiciones de la liga en SoloBeis" />
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-24">

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-4 mb-8 flex flex-wrap gap-3 items-center"
        >
          <div className="flex-1 min-w-[180px] relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white-custom pointer-events-none" />
            <input
              type="text" value={divSearch}
              onChange={e => { setDivSearch(e.target.value); setDivFilter('') }}
              placeholder="Buscar división..."
              className="form-input py-2 pl-8 w-full text-sm"
            />
          </div>

          {allDivs.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => { setDivFilter(''); setDivSearch('') }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${!divFilter ? 'bg-brand-600 text-white' : 'bg-white/5 text-white/40 hover:text-white'}`}
              >Todas</button>
              {allDivs.map(d => (
                <button
                  key={d}
                  onClick={() => { setDivFilter(d); setDivSearch('') }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${divFilter === d ? 'bg-brand-600 text-white' : 'bg-white/5 text-white/40 hover:text-white'}`}
                >{d}</button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            <label className="text-white/30 text-sm whitespace-nowrap">Temp.:</label>
            <input
              type="text" value={seasonFilter}
              onChange={e => setSeasonFilter(e.target.value)}
              placeholder="Todas"
              className="form-input py-2 w-24 text-sm"
            />
          </div>

          {hasFilters && (
            <button onClick={clear} className="btn-outline py-2 text-sm flex items-center gap-1">
              <X size={13} /> Limpiar
            </button>
          )}
        </motion.div>

        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center py-32"><div className="spinner" /></div>
        ) : visibleDivs.length === 0 ? (
          <div className="text-center py-32 text-white/30">
            <Trophy size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-lg">Sin datos de standings</p>
            <p className="text-sm mt-2">Agrega resultados a los encuentros completados para ver la tabla.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {visibleDivs.map((div, di) => {
              const rows = grouped[div] ?? []
              if (rows.length === 0) return null
              return (
                <motion.div
                  key={div}
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: di * 0.05 }}
                >
                  <h2 className="text-sm font-bold text-brand-400 uppercase tracking-widest mb-3 flex items-center gap-3">
                    <div className="h-px flex-1 bg-brand-400/20" />
                    {div}
                    <div className="h-px flex-1 bg-brand-400/20" />
                  </h2>

                  <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-white/5 text-white/30 text-xs uppercase tracking-wider">
                            <th className="px-4 py-3 text-left w-8">#</th>
                            <th className="px-4 py-3 text-left">Equipo</th>
                            <th className="px-4 py-3 text-center">PJ</th>
                            <th className="px-4 py-3 text-center text-green-400/70">G</th>
                            <th className="px-4 py-3 text-center text-red-400/70">P</th>
                            <th className="px-4 py-3 text-center text-amber-400/70">Posp.</th>
                            <th className="px-4 py-3 text-left">PCT</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((team, idx) => {
                            const rowKey    = `${div}||${team.team_id ?? team.team_name}`
                            const isPhantom = !!team.is_phantom
                            const isFirst   = idx === 0 && !isPhantom
                            const isOpen    = expandedKey === rowKey
                            const canExpand = !!team.team_id && !isPhantom

                            return (
                              <>
                                <tr
                                  key={rowKey}
                                  className={`border-b transition-colors ${
                                    isPhantom
                                      ? 'border-dashed border-white/5 opacity-50'
                                      : 'border-white/5'
                                  } ${isFirst ? 'bg-brand-600/5' : ''} ${
                                    canExpand ? 'cursor-pointer hover:bg-white/3' : ''
                                  } ${isOpen ? 'bg-white/5' : ''}`}
                                  onClick={() => canExpand && toggleTeam(rowKey)}
                                >
                                  {/* Position */}
                                  <td className="px-4 py-3 text-center">
                                    {isPhantom
                                      ? <Ghost size={14} className="text-white/20 mx-auto" />
                                      : isFirst
                                        ? <Trophy size={14} className="text-amber-400 mx-auto" />
                                        : <span className="text-white/30 text-xs">{idx + 1}</span>
                                    }
                                  </td>

                                  {/* Team */}
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                      {isPhantom ? (
                                        <div className="w-7 h-7 rounded-full flex-shrink-0 border border-dashed border-white/15 flex items-center justify-center">
                                          <Ghost size={13} className="text-white/20" />
                                        </div>
                                      ) : team.team_logo ? (
                                        <img src={team.team_logo} alt={team.team_name} className="w-7 h-7 object-contain flex-shrink-0" />
                                      ) : (
                                        <div
                                          className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold text-white"
                                          style={{ background: team.team_color ? `#${team.team_color}` : 'rgba(255,255,255,0.1)' }}
                                        >
                                          {team.team_name.charAt(0)}
                                        </div>
                                      )}
                                      <span className={`${isPhantom ? 'italic text-white/30' : `font-semibold ${isFirst ? 'text-white' : 'text-white/80'}`}`}>
                                        {team.team_name}
                                      </span>
                                      {isFirst && (
                                        <span className="hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20">
                                          LÍDER
                                        </span>
                                      )}
                                      {canExpand && (
                                        <span className="ml-auto text-white/20">
                                          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                        </span>
                                      )}
                                    </div>
                                  </td>

                                  <td className="px-4 py-3 text-center text-white/50">{team.played}</td>
                                  <td className="px-4 py-3 text-center font-bold text-green-400">{team.wins}</td>
                                  <td className="px-4 py-3 text-center">
                                    <div className="flex items-center justify-center gap-1">
                                      <span className="font-bold text-red-400">{team.losses}</span>
                                      {team.no_played > 0 && (
                                        <span
                                          title={`${team.no_played} juego${team.no_played !== 1 ? 's' : ''} no jugado${team.no_played !== 1 ? 's' : ''}`}
                                          className="text-[9px] font-bold px-1 py-0.5 rounded bg-white/5 border border-white/10 text-white/30 leading-none"
                                        >
                                          NJ
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-center text-amber-400/70">{team.postponed}</td>
                                  <td className="px-4 py-3"><PctBar pct={team.pct} /></td>
                                </tr>

                                {isOpen && (
                                  <TeamGamesRow key={`games-${rowKey}`} team={team} sport={sport} />
                                )}
                              </>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
