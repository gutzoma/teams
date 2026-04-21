import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, MapPin, Trophy, Users, X, Star, Navigation } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getTeam } from '../api/api'

function StarDisplay({ value, size = 14 }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(n => (
        <Star key={n} size={size} className={n <= value ? 'text-amber-400 fill-amber-400' : 'text-white/15'} />
      ))}
    </div>
  )
}

function BaseballCardModal({ player, teamColor, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.6, rotateY: -90, opacity: 0 }}
        animate={{ scale: 1, rotateY: 0, opacity: 1 }}
        exit={{ scale: 0.6, rotateY: 90, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        style={{ perspective: 1000 }}
        onClick={e => e.stopPropagation()}
        className="relative w-64 select-none"
      >
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 z-10 w-7 h-7 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white hover:bg-white/20 transition-colors"
        >
          <X size={14} />
        </button>

        <motion.div
          whileHover={{ rotateY: 8, rotateX: -4, scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="rounded-2xl overflow-hidden shadow-2xl"
          style={{
            background: `linear-gradient(135deg, ${teamColor}cc 0%, #0a0f1e 60%)`,
            border: `2px solid ${teamColor}60`,
          }}
        >
          {/* Holographic top strip */}
          <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcb77, #4d96ff, #c77dff)' }} />

          {/* Card image — uses photo_card if available, falls back to photo */}
          <div className="relative h-52 overflow-hidden">
            {player.photo_card ? (
              <img src={player.photo_card} alt={player.name} className="w-full h-full object-cover object-top" />
            ) : player.photo ? (
              <img src={player.photo} alt={player.name} className="w-full h-full object-cover object-top" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl" style={{ background: `${teamColor}20` }}>
                ⚾
              </div>
            )}
            {/* Number badge */}
            <div
              className="absolute top-3 left-3 w-10 h-10 rounded-xl flex items-center justify-center font-display text-xl text-white"
              style={{ background: `${teamColor}cc`, backdropFilter: 'blur(4px)' }}
            >
              {player.number ?? '#'}
            </div>
            {/* Gloss overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Card info */}
          <div className="p-4">
            <p className="font-display text-xl text-white leading-tight">{player.name.toUpperCase()}</p>
            <p className="text-sm font-medium mb-2" style={{ color: teamColor }}>
              {player.position}
            </p>

            {player.ranking > 0 && (
              <div className="mb-3">
                <StarDisplay value={player.ranking} size={16} />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs">
              {player.nationality && (
                <div className="bg-white/5 rounded-lg p-2">
                  <p className="text-white/40 mb-0.5">Nac.</p>
                  <p className="text-white font-medium truncate">{player.nationality}</p>
                </div>
              )}
              {player.bat_side && (
                <div className="bg-white/5 rounded-lg p-2">
                  <p className="text-white/40 mb-0.5">Bat / Tiro</p>
                  <p className="text-white font-medium">{player.bat_side} / {player.throw_side}</p>
                </div>
              )}
              {player.height && (
                <div className="bg-white/5 rounded-lg p-2">
                  <p className="text-white/40 mb-0.5">Altura</p>
                  <p className="text-white font-medium">{player.height}</p>
                </div>
              )}
              {player.weight && (
                <div className="bg-white/5 rounded-lg p-2">
                  <p className="text-white/40 mb-0.5">Peso</p>
                  <p className="text-white font-medium">{player.weight}</p>
                </div>
              )}
            </div>

            {player.stats && Object.keys(player.stats).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {Object.entries(player.stats).slice(0, 4).map(([k, v]) => (
                  <span key={k} className="px-2 py-0.5 rounded text-xs" style={{ background: `${teamColor}30`, color: 'rgba(255,255,255,0.7)' }}>
                    {k}: <strong className="text-white">{v}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Bottom holographic strip */}
          <div className="h-1 w-full opacity-60" style={{ background: 'linear-gradient(90deg, #4d96ff, #c77dff, #ff6b6b)' }} />
        </motion.div>

        <p className="text-center text-white/30 text-xs mt-3">Haz clic fuera para cerrar</p>
      </motion.div>
    </motion.div>
  )
}

function PlayerCard({ player, teamColor, index, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -3 }}
      onClick={onClick}
      className="glass-card p-4 flex items-start gap-4 cursor-pointer"
    >
      {/* Profile photo (always shown here) */}
      <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
        {player.photo ? (
          <img src={player.photo} alt={player.name} className="w-full h-full object-cover object-top" />
        ) : (
          <div className="w-full h-full bg-white/5 flex items-center justify-center font-display text-xl text-white/40">
            {player.number ?? '#'}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-white truncate">{player.name}</p>
        <p className="text-sm mb-1" style={{ color: `${teamColor}cc` }}>{player.position}</p>

        {player.ranking > 0 && <StarDisplay value={player.ranking} />}

        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-white/30">
          {player.nationality && <span>🌍 {player.nationality}</span>}
          {player.height && <span>{player.height}</span>}
          <span>#{player.number ?? '–'}</span>
        </div>
      </div>

      {/* Card hint */}
      <div className="flex-shrink-0 text-white/20 text-xs self-center">
        {player.photo_card ? '🃏' : '→'}
      </div>
    </motion.div>
  )
}

export default function TeamDetail() {
  const { id } = useParams()
  const [selectedPlayer, setSelectedPlayer] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['team-detail', id],
    queryFn:  () => getTeam(id),
  })

  const team = data?.data

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050a14] flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  if (!team) {
    return (
      <div className="min-h-screen bg-[#050a14] flex flex-col items-center justify-center gap-4">
        <p className="text-6xl">⚾</p>
        <p className="text-white/50">Equipo no encontrado</p>
        <Link to="/equipos" className="btn-primary">Ver Equipos</Link>
      </div>
    )
  }

  const venue   = team.venues?.[0]
  const players = team.players ?? []
  const color   = team.primary_color ?? '#003087'

  return (
    <div className="min-h-screen bg-[#050a14]">
      <Navbar />

      {/* Team hero */}
      <div
        className="relative pt-28 pb-20 overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${color}20 0%, #050a14 60%)` }}
      >
        <div
          className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-10 blur-3xl"
          style={{ background: color }}
        />
        <div className="absolute inset-0 field-lines" />

        <div className="max-w-7xl mx-auto px-6 relative">
          <Link to="/equipos" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-8 transition-colors">
            <ArrowLeft size={16} /> Todos los Equipos
          </Link>

          <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
            <div
              className="w-24 h-24 md:w-32 md:h-32 rounded-3xl flex items-center justify-center flex-shrink-0 text-5xl"
              style={{ background: `${color}20`, border: `2px solid ${color}40` }}
            >
              {team.logo
                ? <img src={team.logo} alt={team.name} className="w-20 h-20 object-contain" />
                : team.name.charAt(0)
              }
            </div>

            <div>
              <div className="w-12 h-1 rounded-full mb-3" style={{ background: `linear-gradient(90deg, ${color}, ${team.secondary_color})` }} />
              <h1 className="font-display text-5xl md:text-7xl text-white leading-none mb-3">
                {team.name.toUpperCase()}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-white/50 text-sm">
                <span className="flex items-center gap-1"><MapPin size={14} />{team.city}, {team.country}</span>
                {team.league  && <span>{team.league} · {team.division}</span>}
                {team.founded_year && <span>Est. {team.founded_year}</span>}
                {team.championships > 0 && (
                  <span className="flex items-center gap-1 text-amber-400">
                    <Trophy size={14} /> {team.championships} títulos
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Info + Venue */}
          <div className="lg:col-span-1 space-y-6">
            {team.description && (
              <div className="glass-card p-6">
                <h2 className="font-semibold text-white mb-3 flex items-center gap-2">
                  <Users size={16} /> Sobre el Equipo
                </h2>
                <p className="text-white/60 text-sm leading-relaxed">{team.description}</p>
              </div>
            )}

            {venue && (
              <div className="glass-card p-6">
                <h2 className="font-semibold text-white mb-4">🏟 Estadio</h2>
                {venue.image && (
                  <img src={venue.image} alt={venue.name} className="w-full h-36 object-cover rounded-xl mb-4" />
                )}
                <h3 className="font-bold text-white text-lg mb-1">{venue.name}</h3>
                <p className="text-white/50 text-sm flex items-center gap-1 mb-3">
                  <MapPin size={13} />{venue.city}, {venue.country}
                </p>
                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  {venue.capacity && (
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-white/40 text-xs mb-1">Capacidad</p>
                      <p className="text-white font-semibold">{Number(venue.capacity).toLocaleString()}</p>
                    </div>
                  )}
                  {venue.surface && (
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-white/40 text-xs mb-1">Superficie</p>
                      <p className="text-white font-semibold capitalize">{venue.surface}</p>
                    </div>
                  )}
                  {venue.opened_year && (
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-white/40 text-xs mb-1">Inaugurado</p>
                      <p className="text-white font-semibold">{venue.opened_year}</p>
                    </div>
                  )}
                </div>
                {venue.description && (
                  <p className="text-white/40 text-sm mb-4 leading-relaxed">{venue.description}</p>
                )}
                {venue.map_url && (
                  <a
                    href={venue.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors"
                  >
                    <Navigation size={15} />
                    Cómo llegar
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Right: Players roster */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-3xl text-white mb-1">
              ROSTER ({players.length})
            </h2>
            <p className="text-white/30 text-sm mb-6">
              Haz clic en un jugador para ver su tarjeta de béisbol
            </p>

            {players.length === 0 ? (
              <div className="glass-card p-12 text-center text-white/30">
                <p className="text-4xl mb-3">⚾</p>
                <p>No hay jugadores registrados</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {players.map((p, i) => (
                  <PlayerCard
                    key={p.id}
                    player={p}
                    teamColor={color}
                    index={i}
                    onClick={() => setSelectedPlayer(p)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedPlayer && (
          <BaseballCardModal
            player={selectedPlayer}
            teamColor={color}
            onClose={() => setSelectedPlayer(null)}
          />
        )}
      </AnimatePresence>

      <Footer />
    </div>
  )
}
