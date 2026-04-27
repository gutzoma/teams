import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, MapPin, Trophy, Users, X, Star, Navigation, Calendar, Clock, CheckCircle, AlertTriangle, Share2, Copy, Check, ChevronLeft, ChevronRight, ExternalLink, ImageIcon } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getTeam, getEncounters, getAdvertisements } from '../api/api'

/* ─── helpers ─────────────────────────────────────────────── */

function StarDisplay({ value, size = 14 }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(n => (
        <Star key={n} size={size} className={n <= value ? 'text-amber-400 fill-amber-400' : 'text-white/15'} />
      ))}
    </div>
  )
}

function useAnimatedNumber(target, duration = 1200) {
  const [count, setCount] = useState(0)
  const started = useRef(false)
  const ref = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true
        let start = 0
        const step = target / (duration / 16)
        const timer = setInterval(() => {
          start += step
          if (start >= target) { setCount(target); clearInterval(timer) }
          else setCount(Math.floor(start))
        }, 16)
      }
    }, { threshold: 0.3 })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target, duration])
  return [count, ref]
}

/* ─── share panel ────────────────────────────────────────── */

function SharePanel({ teamName, color }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? window.location.href : ''
  const encoded = encodeURIComponent(url)
  const text    = encodeURIComponent(`¡Mira el equipo ${teamName} en SoloBeis!`)

  const copyLink = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const socials = [
    {
      label: 'Facebook',
      href:  `https://www.facebook.com/sharer/sharer.php?u=${encoded}`,
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      ),
      bg: 'bg-[#1877f2]/10 hover:bg-[#1877f2]/25 text-[#1877f2]',
    },
    {
      label: 'WhatsApp',
      href:  `https://wa.me/?text=${text}%20${encoded}?w=1`,
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/>
        </svg>
      ),
      bg: 'bg-[#25d366]/10 hover:bg-[#25d366]/25 text-[#25d366]',
    },
  ]

  return (
    <div className="glass-card p-6">
      <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
        <Share2 size={16} /> Compartir
      </h2>

      {/* QR Code */}
      <div className="flex flex-col items-center mb-5">
        <div className="w-36 h-36 rounded-2xl overflow-hidden bg-white p-2">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?data=${encoded}&size=160x160&margin=0`}
            alt="QR Code"
            className="w-full h-full object-contain"
          />
        </div>
        <p className="text-white/30 text-xs mt-2">Escanea para abrir la página</p>
      </div>

      {/* Copy link */}
      <button
        onClick={copyLink}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors mb-4 text-sm"
      >
        <span className="text-white/50 truncate flex-1 text-left">{url}</span>
        {copied
          ? <Check size={15} className="text-green-400 flex-shrink-0" />
          : <Copy size={15} className="text-white/30 flex-shrink-0" />
        }
      </button>

      {/* Social buttons */}
      <div className="grid grid-cols-2 gap-2">
        {socials.map(s => (
          s.href
            ? (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${s.bg}`}
                title={s.tooltip}
              >
                {s.icon}
                {s.label}
              </a>
            )
            : (
              <button
                key={s.label}
                onClick={s.action}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${s.bg}`}
                title={s.tooltip}
              >
                {s.icon}
                {s.label}
              </button>
            )
        ))}
      </div>
    </div>
  )
}

/* ─── baseball card modal ────────────────────────────────── */

function BaseballCardModal({ player, teamColor, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.6, rotateY: -90, opacity: 0 }}
        animate={{ scale: 1, rotateY: 0, opacity: 1 }}
        exit={{ scale: 0.6, rotateY: 90, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        style={{ perspective: 1000 }}
        onClick={e => e.stopPropagation()}
        className="relative w-[88vw] sm:w-72 select-none"
      >
        <button onClick={onClose} className="absolute -top-3 -right-3 z-10 w-7 h-7 rounded-full bg-white/10 backdrop-blur flex items-center justify-center text-white hover:bg-white/20 transition-colors">
          <X size={14} />
        </button>

        <motion.div
          whileHover={{ rotateY: 8, rotateX: -4, scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="rounded-2xl overflow-hidden shadow-2xl"
          style={{ background: `linear-gradient(135deg, ${teamColor}cc 0%, #0a0f1e 60%)`, border: `2px solid ${teamColor}60` }}
        >
          <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #ff6b6b, #ffd93d, #6bcb77, #4d96ff, #c77dff)' }} />

          {/* Image ocupa todo, info superpuesta en el 20% inferior */}
          <div className="relative aspect-[5/7] overflow-hidden">
            {player.photo_card ? (
              <img src={player.photo_card} alt={player.name} className="absolute inset-0 w-full h-full object-cover object-top" />
            ) : player.photo ? (
              <img src={player.photo} alt={player.name} className="absolute inset-0 w-full h-full object-cover object-top" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-8xl" style={{ background: `${teamColor}20` }}>⚾</div>
            )}

            {/* Número arriba-izquierda */}
            <div className="absolute top-3 left-3 z-10 w-10 h-10 rounded-xl flex items-center justify-center font-display text-xl text-white" style={{ background: `${teamColor}cc`, backdropFilter: 'blur(4px)' }}>
              {player.number ?? '#'}
            </div>

            {/* Brillo */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />

            {/* Info overlay — cubre solo el 20% inferior de la imagen */}
            <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-10 pb-3 px-4">
              <p className="font-display text-lg text-white leading-tight truncate">{player.name.toUpperCase()}</p>
              {player.nickname && (
                <p className="text-[11px] italic font-medium truncate" style={{ color: `${teamColor}cc` }}>
                  "{player.nickname}"
                </p>
              )}
              <div className="flex items-center justify-between mt-0.5">
                <p className="text-xs font-medium" style={{ color: teamColor }}>{player.position}</p>
                {player.ranking > 0 && <StarDisplay value={player.ranking} size={12} />}
              </div>
              <div className="flex flex-wrap gap-x-2 mt-1">
                {player.nationality && <span className="text-[10px] text-white/40">N:{player.nationality}</span>}
                {player.bat_side && <span className="text-[10px] text-white/40">Bat:{player.bat_side}</span>}
                {player.height && <span className="text-[10px] text-white/40">A:{player.height}m</span>}
                {player.weight && <span className="text-[10px] text-white/40">P:{player.weight}kg</span>}
              </div>
            </div>
          </div>

          <div className="h-1 w-full opacity-60" style={{ background: 'linear-gradient(90deg, #4d96ff, #c77dff, #ff6b6b)' }} />
        </motion.div>
        <p className="text-center text-white/30 text-xs mt-3">Haz clic fuera para cerrar</p>
      </motion.div>
    </motion.div>
  )
}

/* ─── player roster card ─────────────────────────────────── */

function PlayerCard({ player, teamColor, index, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ delay: index * 0.05 }}
      whileHover={{ y: -3 }} onClick={onClick}
      className="glass-card p-4 sm:p-4 flex items-start gap-4 cursor-pointer"
    >
      {/* Photo — larger on mobile */}
      <div className="w-20 h-20 sm:w-14 sm:h-14 rounded-xl overflow-hidden flex-shrink-0">
        {player.photo
          ? <img src={player.photo} alt={player.name} className="w-full h-full object-cover object-top" />
          : <div className="w-full h-full bg-white/5 flex items-center justify-center font-display text-2xl sm:text-xl text-white/40">{player.number ?? '#'}</div>
        }
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-semibold text-white text-sm sm:text-base truncate leading-tight">{player.name}</p>
        {player.nickname && (
          <p className="text-xs font-medium italic truncate mb-0.5" style={{ color: `${teamColor}bb` }}>
            "{player.nickname}"
          </p>
        )}
        <p className="text-xs mb-1 sm:text-sm" style={{ color: `${teamColor}cc` }}>{player.position}</p>
        {player.ranking > 0 && <StarDisplay value={player.ranking} size={12} />}
        <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] sm:text-xs text-white/30">
          {player.nationality && <span>🌍 {player.nationality}</span>}
          {player.height && <span>{player.height}</span>}
          <span>#{player.number ?? '–'}</span>
        </div>
      </div>

      <div className="flex-shrink-0 text-white/20 text-xs self-center">
        {player.photo_card ? '🃏' : '→'}
      </div>
    </motion.div>
  )
}

/* ─── game of the week banner ────────────────────────────── */

const STATUS_ICONS = { scheduled: Clock, completed: CheckCircle, postponed: AlertTriangle }
const STATUS_LABELS = { scheduled: 'Programado', completed: 'Finalizado', postponed: 'Pospuesto' }
const STATUS_COLORS = { scheduled: 'text-brand-400', completed: 'text-green-400', postponed: 'text-amber-400' }

function WeekGameBanner({ enc, teamId, teamColor }) {
  const isHome   = enc.home_team_id == teamId
  const rival    = isHome ? enc.away_display : enc.home_display
  const rivalLogo = isHome ? enc.away_logo : enc.home_logo
  const myScore  = isHome ? enc.home_score : enc.away_score
  const rivScore = isHome ? enc.away_score : enc.home_score
  const hasScore = myScore !== null && rivScore !== null
  const won      = hasScore && myScore > rivScore
  const lost     = hasScore && myScore < rivScore
  const date     = new Date(enc.game_date)
  const Icon     = STATUS_ICONS[enc.status]

  const rivalXLogo = isHome ? enc.home_logo   : enc.away_logo
  const rivalXName = isHome ? enc.home_name : enc.away_name

  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border mb-8"
      style={{ borderColor: `${teamColor}40`, background: `linear-gradient(135deg, ${teamColor}18 0%, rgba(5,10,20,0.95) 70%)` }}
    >
      {/* animated background glow */}
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl pointer-events-none"
        style={{ background: teamColor }}
      />

      <div className="relative p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-white/40">Juego de la Semana</span>
            {enc.season && (
              <span className="text-xs px-2 py-0.5 rounded-full border border-white/10 text-white/30">
                Temp. {enc.season}
              </span>
            )}
          </div>
          <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${STATUS_COLORS[enc.status]}`}>
            <Icon size={13} /> {STATUS_LABELS[enc.status]}
          </span>
        </div>

        <div className="flex items-center gap-6 justify-between">
          {/* Local indicator */}
          <div className="text-center">
            <p className="text-white/30 text-xs mb-2">{isHome ? 'LOCAL' : 'VISITANTE'}</p>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-2" style={{ background: `${teamColor}30`, border: `2px solid ${teamColor}60` }}>
              {rivalXLogo
                ? <img src={rivalXLogo} className="w-10 h-10 object-contain" alt={rivalXName} />
                : <span className="text-2xl">⚾</span>
              }
            </div>
            <p className="text-white font-bold text-sm">{rivalXName}</p>
            {hasScore && (
              <p className={`font-display text-4xl mt-1 ${won ? 'text-white' : 'text-white/40'}`}>{myScore}</p>
            )}
          </div>

          {/* VS / Score center */}
          <div className="flex-1 text-center">
            {!hasScore ? (
              <>
                <p className="font-display text-4xl text-white/20">vs</p>
                <p className="text-white/40 text-sm mt-1">
                  {date.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
                <p className="text-white/30 text-xs">{date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</p>
              </>
            ) : (
              <div>
                <p className={`text-xs font-bold uppercase tracking-widest mb-1 ${won ? 'text-green-400' : lost ? 'text-red-400' : 'text-white/40'}`}>
                  {won ? '🏆 Victoria' : lost ? '💔 Derrota' : '🤝 Empate'}
                </p>
                <p className="text-white/30 text-xs">{date.toLocaleDateString('es', { day: 'numeric', month: 'short' })}</p>
              </div>
            )}
            {enc.field && (
              <div className="mt-2 flex items-center justify-center gap-1">
                {enc.field_map_url ? (
                  <a href={enc.field_map_url} target="_blank" rel="noopener noreferrer"
                     className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
                    <Navigation size={11} /> {enc.field}
                  </a>
                ) : (
                  <span className="text-xs text-white/30">📍 {enc.field}</span>
                )}
              </div>
            )}
          </div>

          {/* Rival */}
          <div className="text-center">
            <p className="text-white/30 text-xs mb-2">{isHome ? 'VISITANTE' : 'LOCAL'}</p>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-2 bg-white/5 border border-white/10">
              {rivalLogo
                ? <img src={rivalLogo} className="w-10 h-10 object-contain" alt={rival} />
                : <span className="text-2xl">⚾</span>
              }
            </div>
            <p className="text-white font-bold text-sm max-w-[100px] truncate">{rival}</p>
            {hasScore && (
              <p className={`font-display text-4xl mt-1 ${lost ? 'text-white' : 'text-white/40'}`}>{rivScore}</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

/* ─── season stats ───────────────────────────────────────── */

function SeasonStats({ encounters, teamId, teamColor, season }) {
  const completed = encounters.filter(e => e.status === 'completed')
  const wins   = completed.filter(e => {
    const isHome = e.home_team_id == teamId
    return isHome ? e.home_score > e.away_score : e.away_score > e.home_score
  }).length
  const losses = completed.filter(e => {
    const isHome = e.home_team_id == teamId
    return isHome ? e.home_score < e.away_score : e.away_score < e.home_score
  }).length
  const ties    = completed.length - wins - losses
  const winPct  = completed.length > 0 ? Math.round((wins / completed.length) * 1000) / 10 : 0

  const [wCount, wRef]   = useAnimatedNumber(wins)
  const [lCount, lRef]   = useAnimatedNumber(losses)
  const [pctCount, pctRef] = useAnimatedNumber(Math.round(winPct))

  return (
    <div className="glass-card p-6 mb-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Trophy size={16} className="text-amber-400" />
          Temporada {season}
        </h3>
        <span className="text-white/30 text-sm">{completed.length} juegos jugados</span>
      </div>

      {/* Animated counters */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        <div ref={wRef} className="text-center">
          <p className="font-display text-5xl text-green-400">{wCount}</p>
          <p className="text-white/40 text-xs uppercase tracking-wider mt-1">Victorias</p>
        </div>
        <div ref={pctRef} className="text-center">
          <p className="font-display text-5xl" style={{ color: teamColor }}>{pctCount}%</p>
          <p className="text-white/40 text-xs uppercase tracking-wider mt-1">% Victorias</p>
        </div>
        <div ref={lRef} className="text-center">
          <p className="font-display text-5xl text-red-400">{lCount}</p>
          <p className="text-white/40 text-xs uppercase tracking-wider mt-1">Derrotas</p>
        </div>
      </div>

      {/* Win / loss bar */}
      {completed.length > 0 && (
        <div className="h-2.5 rounded-full bg-white/5 overflow-hidden flex">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: `${winPct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${teamColor}, #22c55e)` }}
          />
        </div>
      )}
      {ties > 0 && <p className="text-white/30 text-xs text-right mt-1">{ties} empate{ties !== 1 ? 's' : ''}</p>}
    </div>
  )
}

/* ─── season games list ──────────────────────────────────── */

function SeasonGameRow({ enc, teamId, index }) {
  const isHome   = enc.home_team_id == teamId
  const rival    = isHome ? enc.away_display : enc.home_display
  const rivalLogo = isHome ? enc.away_logo   : enc.home_logo
  const myScore  = isHome ? enc.home_score   : enc.away_score
  const rivScore = isHome ? enc.away_score   : enc.home_score
  const hasScore = myScore !== null && rivScore !== null
  const won      = hasScore && myScore > rivScore
  const lost     = hasScore && myScore < rivScore
  const date     = new Date(enc.game_date)
  const Icon     = STATUS_ICONS[enc.status]

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.04 }}
      className="flex items-center gap-4 py-3 px-4 rounded-xl hover:bg-white/5 transition-colors"
    >
      {/* result indicator */}
      <div className={`w-1.5 h-8 rounded-full flex-shrink-0 ${won ? 'bg-green-400' : lost ? 'bg-red-400' : enc.status === 'postponed' ? 'bg-amber-400' : 'bg-white/20'}`} />

      {/* date */}
      <div className="text-center w-12 flex-shrink-0">
        <p className="text-white/30 text-xs">{date.toLocaleDateString('es', { month: 'short' })}</p>
        <p className="text-white font-display text-lg leading-none">{date.getDate()}</p>
      </div>

      {/* rival */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {rivalLogo
          ? <img src={rivalLogo} className="w-7 h-7 object-contain flex-shrink-0" alt="" />
          : <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-sm flex-shrink-0">⚾</div>
        }
        <div className="min-w-0">
          <p className="text-white text-sm font-medium truncate">{rival}</p>
          <p className="text-white/30 text-xs">{isHome ? 'Local' : 'Visitante'}{enc.field ? ` · ${enc.field}` : ''}</p>
        </div>
      </div>

      {/* score / status */}
      <div className="text-right flex-shrink-0">
        {hasScore ? (
          <>
            <p className={`font-display text-xl ${won ? 'text-green-400' : lost ? 'text-red-400' : 'text-white/50'}`}>
              {myScore}–{rivScore}
            </p>
            <p className={`text-xs ${won ? 'text-green-400/70' : lost ? 'text-red-400/70' : 'text-white/30'}`}>
              {won ? 'W' : lost ? 'L' : 'E'}
            </p>
          </>
        ) : (
          <span className={`inline-flex items-center gap-1 text-xs ${STATUS_COLORS[enc.status]}`}>
            <Icon size={11} /> {STATUS_LABELS[enc.status]}
          </span>
        )}
      </div>
    </motion.div>
  )
}

/* ─── banner carousel ────────────────────────────────────── */

function BannerCarousel({ banners }) {
  const [idx, setIdx] = useState(0)
  const n = banners.length

  useEffect(() => {
    if (n <= 1) return
    const timer = setInterval(() => setIdx(i => (i + 1) % n), 5000)
    return () => clearInterval(timer)
  }, [n])

  const banner = banners[idx]

  return (
    <div className="relative mb-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.35 }}
          className="relative h-44 md:h-60 w-full overflow-hidden rounded-2xl border border-white/8"
        >
          {/* Desktop image */}
          {banner.image && (
            <img
              src={banner.image}
              alt={banner.text ?? ''}
              className={`absolute inset-0 w-full h-full object-cover ${banner.image_mobile ? 'hidden md:block' : 'block'}`}
            />
          )}
          {/* Mobile image */}
          {banner.image_mobile && (
            <img
              src={banner.image_mobile}
              alt={banner.text ?? ''}
              className="absolute inset-0 w-full h-full object-cover md:hidden"
            />
          )}
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent pointer-events-none" />

          {/* Bottom content */}
          {(banner.text || banner.link) && (
            <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between gap-4">
              {banner.text && (
                <p className="text-white font-semibold text-sm md:text-base drop-shadow flex-1">{banner.text}</p>
              )}
              {banner.link && (
                <a
                  href={banner.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-white text-xs font-medium hover:bg-white/30 transition-colors"
                >
                  Ver más <ExternalLink size={11} />
                </a>
              )}
            </div>
          )}

          {/* Clickable overlay when only link, no text */}
          {banner.link && !banner.text && (
            <a href={banner.link} target="_blank" rel="noopener noreferrer" className="absolute inset-0" aria-label="Ver más" />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Nav buttons */}
      {n > 1 && (
        <>
          <button
            onClick={() => setIdx(i => (i - 1 + n) % n)}
            className="absolute left-3 top-1/2 -translate-y-5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors z-10"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => setIdx(i => (i + 1) % n)}
            className="absolute right-3 top-1/2 -translate-y-5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors z-10"
          >
            <ChevronRight size={16} />
          </button>

          {/* Dots */}
          <div className="flex gap-1.5 justify-center mt-2.5">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`rounded-full transition-all duration-300 ${i === idx ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/30 hover:bg-white/50'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

/* ─── team popup ─────────────────────────────────────────── */

function TeamPopup({ popup, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.78, opacity: 0, y: 40 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.82, opacity: 0, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        onClick={e => e.stopPropagation()}
        className="relative max-w-sm w-full rounded-2xl overflow-hidden bg-[#09111f] border border-white/10 shadow-2xl"
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/80 transition-colors"
        >
          <X size={15} />
        </button>

        {/* Image */}
        {popup.image && (
          <img src={popup.image} alt={popup.text ?? 'Publicidad'} className="w-full aspect-video object-cover" />
        )}

        {/* Body */}
        {(popup.text || popup.link) && (
          <div className="p-5">
            {popup.text && <p className="text-white/90 text-sm leading-relaxed mb-4">{popup.text}</p>}
            {popup.link && (
              <a
                href={popup.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium transition-colors"
              >
                Ver más <ExternalLink size={13} />
              </a>
            )}
          </div>
        )}

        <p className="text-center text-white/25 text-xs pb-3">Toca fuera para cerrar</p>
      </motion.div>
    </motion.div>
  )
}

/* ─── live stream ────────────────────────────────────────── */

function toEmbedUrl(url) {
  if (!url) return null
  // youtube.com/watch?v=ID  or  youtu.be/ID
  const yt1 = url.match(/youtube\.com\/watch\?.*v=([^&]+)/)
  if (yt1) return `https://www.youtube.com/embed/${yt1[1]}?autoplay=1`
  const yt2 = url.match(/youtu\.be\/([^?]+)/)
  if (yt2) return `https://www.youtube.com/embed/${yt2[1]}?autoplay=1`
  // YouTube live or already an embed
  if (url.includes('youtube.com/embed') || url.includes('youtube.com/live')) return url
  // Facebook — convert to official embed plugin (public videos only)
  if (url.includes('facebook.com')) {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&width=800&show_text=false&autoplay=true`
  }
  // Twitch channel: twitch.tv/channelname
  const tw = url.match(/twitch\.tv\/([^/?]+)/)
  if (tw) return `https://player.twitch.tv/?channel=${tw[1]}&parent=${window.location.hostname}`
  // Already an embed or unknown provider
  return url
}

function LiveStream({ url, color }) {
  const [loaded, setLoaded] = useState(false)
  const embedUrl = toEmbedUrl(url)

  const header = (
    <div className="flex items-center gap-3 mb-4">
      <motion.span
        animate={{ opacity: [1, 0.15, 1] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        className="w-3 h-3 rounded-full bg-red-500 flex-shrink-0"
      />
      <h2 className="font-display text-3xl text-white">EN VIVO</h2>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-auto flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 transition-colors"
      >
        Abrir en nueva pestaña <ExternalLink size={12} />
      </a>
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="mt-10"
    >
      {header}

      {embedUrl ? (
        <div
          className="relative w-full rounded-2xl overflow-hidden border"
          style={{ aspectRatio: '16/9', borderColor: `${color}40`, background: `${color}10` }}
        >
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-10 h-10 border-2 border-t-transparent rounded-full"
                style={{ borderColor: `${color}60`, borderTopColor: 'transparent' }}
              />
            </div>
          )}
          <iframe
            src={embedUrl}
            title="EN VIVO"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            onLoad={() => setLoaded(true)}
            className="absolute inset-0 w-full h-full"
            style={{ border: 'none' }}
          />
        </div>
      ) : (
        /* Fallback card for providers that block embedding */
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-4 w-full rounded-2xl border py-16 transition-colors hover:bg-white/5"
          style={{ borderColor: `${color}40`, background: `${color}08` }}
        >
          <motion.span
            animate={{ opacity: [1, 0.15, 1] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
            className="w-4 h-4 rounded-full bg-red-500"
          />
          <p className="text-white font-semibold">Ver transmisión en vivo</p>
          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-white border border-white/20 hover:border-white/40 transition-colors">
            Abrir en nueva pestaña <ExternalLink size={14} />
          </span>
        </a>
      )}
    </motion.div>
  )
}

/* ─── gallery lightbox ───────────────────────────────────── */

function GalleryLightbox({ items, startIndex, onClose }) {
  const [current, setCurrent] = useState(startIndex)
  const n = items.length

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape')      onClose()
      if (e.key === 'ArrowRight')  setCurrent(c => Math.min(c + 1, n - 1))
      if (e.key === 'ArrowLeft')   setCurrent(c => Math.max(c - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n, onClose])

  // Touch swipe
  const touchStart = useRef(null)
  const onTouchStart = (e) => { touchStart.current = e.touches[0].clientX }
  const onTouchEnd   = (e) => {
    if (touchStart.current === null) return
    const dx = e.changedTouches[0].clientX - touchStart.current
    if (dx < -50)  setCurrent(c => Math.min(c + 1, n - 1))
    if (dx >  50)  setCurrent(c => Math.max(c - 1, 0))
    touchStart.current = null
  }

  const item = items[current]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/95 backdrop-blur-xl z-50 flex flex-col select-none"
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4 flex-shrink-0"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <ImageIcon size={15} className="text-white/40" />
          <span className="text-white/40 text-sm tabular-nums">{current + 1} / {n}</span>
        </div>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Image area */}
      <div
        className="flex-1 flex items-center justify-center relative px-14 min-h-0"
        onClick={e => e.stopPropagation()}
      >
        {current > 0 && (
          <button
            onClick={() => setCurrent(c => c - 1)}
            className="absolute left-2 sm:left-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur flex items-center justify-center text-white transition-colors"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <AnimatePresence mode="wait">
          <motion.img
            key={current}
            src={item.image}
            alt={item.caption ?? ''}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.18 }}
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
            style={{ maxHeight: 'calc(100dvh - 180px)' }}
            draggable={false}
          />
        </AnimatePresence>

        {current < n - 1 && (
          <button
            onClick={() => setCurrent(c => c + 1)}
            className="absolute right-2 sm:right-4 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur flex items-center justify-center text-white transition-colors"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      {/* Caption + dots */}
      <div className="px-5 py-4 flex-shrink-0 text-center" onClick={e => e.stopPropagation()}>
        <AnimatePresence mode="wait">
          {item.caption && (
            <motion.p
              key={current}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="text-white/70 text-sm mb-3 leading-relaxed"
            >
              {item.caption}
            </motion.p>
          )}
        </AnimatePresence>
        {n > 1 && (
          <div className="flex gap-1.5 justify-center">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`rounded-full transition-all duration-300 ${
                  i === current ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}

/* ─── team gallery ───────────────────────────────────────── */

function TeamGallery({ gallery, color }) {
  const [lightboxIndex, setLightboxIndex] = useState(null)
  if (!gallery || gallery.length === 0) return null

  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="mt-12"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1 h-7 rounded-full" style={{ background: color }} />
        <h2 className="font-display text-3xl text-white">GALERÍA</h2>
        <span className="text-white/30 text-sm font-normal">({gallery.length})</span>
      </div>

      {/* Masonry grid — mobile-first 2 cols, md 3 cols */}
      <div className="columns-2 md:columns-3 gap-2.5 sm:gap-3 [column-fill:_balance]">
        {gallery.map((item, i) => (
          <motion.button
            key={item.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04, duration: 0.4 }}
            onClick={() => setLightboxIndex(i)}
            className="break-inside-avoid mb-2.5 sm:mb-3 relative group w-full overflow-hidden rounded-2xl block cursor-zoom-in"
            style={{ border: `1px solid rgba(255,255,255,0.07)` }}
          >
            <img
              src={item.image}
              alt={item.caption ?? ''}
              className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105 group-active:scale-100"
              loading="lazy"
            />
            {/* Caption overlay — slides up on hover/focus */}
            {item.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 py-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out">
                <p className="text-white text-xs leading-snug line-clamp-2 text-left">{item.caption}</p>
              </div>
            )}
            {/* Tap ripple hint */}
            <div
              className="absolute inset-0 rounded-2xl opacity-0 group-active:opacity-100 transition-opacity duration-150"
              style={{ background: `${color}20` }}
            />
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <GalleryLightbox
            items={gallery}
            startIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
          />
        )}
      </AnimatePresence>
    </motion.section>
  )
}

/* ─── main page ──────────────────────────────────────────── */

export default function TeamDetail() {
  const { slug } = useParams()
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [showPopup, setShowPopup] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['team-detail', slug],
    queryFn:  () => getTeam(slug),
  })
  const team = data?.data

  const teamId = team?.id

  // Encounters: game of the week for this team
  const { data: weekData } = useQuery({
    queryKey: ['team-week-game', teamId],
    queryFn:  () => getEncounters({ week: 'current', team_id: teamId }),
    enabled:  !!teamId,
  })

  // Encounters: all season games
  const currentSeason = new Date().getFullYear().toString()
  const { data: seasonData } = useQuery({
    queryKey: ['team-season', teamId, currentSeason],
    queryFn:  () => getEncounters({ week: 'all', team_id: teamId, season: currentSeason }),
    enabled:  !!teamId,
  })

  // Advertisements (banners + popup) for this team — includes global ads (team_id IS NULL)
  const { data: adsData } = useQuery({
    queryKey: ['team-ads', teamId],
    queryFn:  () => getAdvertisements({ team_id: teamId, include_global: 1 }),
    enabled:  !!teamId,
  })
  const ads     = adsData?.data ?? []
  const banners = ads.filter(a => a.type === 'banner').sort((a, b) => a.sort_order - b.sort_order)
  const popup   = ads.find(a => a.type === 'popup') ?? null

  // Show popup once per session per team
  useEffect(() => {
    if (!popup || !teamId) return
    const key = `popup-shown-${teamId}`
    if (!sessionStorage.getItem(key)) {
      setShowPopup(true)
      sessionStorage.setItem(key, '1')
    }
  }, [popup, teamId])

  const weekEncounters   = Object.values(weekData?.data?.grouped   ?? {}).flat()
  const seasonEncounters = Object.values(seasonData?.data?.grouped ?? {}).flat()
  const weekGame = weekEncounters[0] ?? null

  if (isLoading) return (
    <div className="min-h-screen bg-[#0d0419] flex items-center justify-center"><div className="spinner" /></div>
  )

  if (!team) return (
    <div className="min-h-screen bg-[#0d0419] flex flex-col items-center justify-center gap-4">
      <p className="text-6xl">⚾</p>
      <p className="text-white/50">Equipo no encontrado</p>
      <Link to="/equipos" className="btn-primary">Ver Equipos</Link>
    </div>
  )

  const venue   = team.venues?.[0]
  const players = team.players ?? []
  const gallery = team.gallery ?? []
  const color   = team.primary_color ?? '#003087'

  return (
    <div className="min-h-screen bg-[#0d0419]">
      <Navbar />

      {/* ── Hero ── */}
      <div className="relative pt-28 pb-20 overflow-hidden" style={{ background: `linear-gradient(135deg, ${color}20 0%, #0d0419 60%)` }}>
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full opacity-10 blur-3xl" style={{ background: color }} />
        <div className="absolute inset-0 field-lines" />

        <div className="max-w-7xl mx-auto px-6 relative">
          <Link to="/equipos" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-8 transition-colors">
            <ArrowLeft size={16} /> Todos los Equipos
          </Link>

          <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl flex items-center justify-center flex-shrink-0 text-5xl"
                 style={{ background: `${color}20`, border: `2px solid ${color}40` }}>
              {team.logo
                ? <img src={team.logo} alt={team.name} className="w-20 h-20 object-contain" />
                : team.name.charAt(0)}
            </div>
            <div>
              <div className="w-12 h-1 rounded-full mb-3" style={{ background: `linear-gradient(90deg, ${color}, ${team.secondary_color})` }} />
              <h1 className="font-display text-5xl md:text-7xl text-white leading-none mb-3">{team.name.toUpperCase()}</h1>
              <div className="flex flex-wrap items-center gap-4 text-white/50 text-sm">
                <span className="flex items-center gap-1"><MapPin size={14} />{team.city}, {team.country}</span>
                {team.league && <span>{team.league} · {team.division}</span>}
                {team.founded_year && <span>Est. {team.founded_year}</span>}
                {team.championships > 0 && (
                  <span className="flex items-center gap-1 text-amber-400"><Trophy size={14} /> {team.championships} títulos</span>
                )}
              </div>

              {/* LIVE badge */}
              {team.live_url && (
                <motion.a
                  href={team.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="mt-4 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-red-500/50 bg-red-500/10 text-red-400 font-bold text-sm hover:bg-red-500/20 transition-colors"
                >
                  <motion.span
                    animate={{ opacity: [1, 0.15, 1] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0"
                  />
                  EN VIVO
                  <ExternalLink size={13} className="opacity-70" />
                </motion.a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 pb-24">

        {/* Banner carousel */}
        {banners.length > 0 && <BannerCarousel banners={banners} />}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Left column ── */}
          <div className="lg:col-span-1 space-y-6">
            {team.description && (
              <div className="glass-card p-6">
                <h2 className="font-semibold text-white mb-3 flex items-center gap-2"><Users size={16} /> Sobre el Equipo</h2>
                <p className="text-white/60 text-sm leading-relaxed">{team.description}</p>
              </div>
            )}

            {venue && (
              <div className="glass-card p-6">
                <h2 className="font-semibold text-white mb-4">🏟 Estadio</h2>
                {venue.image && <img src={venue.image} alt={venue.name} className="w-full h-36 object-cover rounded-xl mb-4" />}
                <h3 className="font-bold text-white text-lg mb-1">{venue.name}</h3>
                <p className="text-white/50 text-sm flex items-center gap-1 mb-3"><MapPin size={13} />{venue.city}, {venue.country}</p>
                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  {venue.capacity && <div className="bg-white/5 rounded-lg p-3"><p className="text-white/40 text-xs mb-1">Capacidad</p><p className="text-white font-semibold">{Number(venue.capacity).toLocaleString()}</p></div>}
                  {venue.surface  && <div className="bg-white/5 rounded-lg p-3"><p className="text-white/40 text-xs mb-1">Superficie</p><p className="text-white font-semibold capitalize">{venue.surface}</p></div>}
                  {venue.opened_year && <div className="bg-white/5 rounded-lg p-3"><p className="text-white/40 text-xs mb-1">Inaugurado</p><p className="text-white font-semibold">{venue.opened_year}</p></div>}
                </div>
                {venue.description && <p className="text-white/40 text-sm mb-4 leading-relaxed">{venue.description}</p>}
                {venue.map_url && (
                  <a href={venue.map_url} target="_blank" rel="noopener noreferrer"
                     className="flex items-center gap-2 text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors">
                    <Navigation size={15} /> Cómo llegar
                  </a>
                )}
              </div>
            )}

            <SharePanel teamName={team.name} color={color} />
          </div>

          {/* ── Right column ── */}
          <div className="lg:col-span-2">
            {/* Live stream */}
            {team.live_url && <LiveStream url={team.live_url} color={color} />}
            <br />
            {/* Game of the week */}
            {weekGame && (
              <WeekGameBanner enc={weekGame} teamId={team.id} teamColor={color} />
            )}

            {/* Season stats */}
            {seasonEncounters.length > 0 && (
              <SeasonStats
                encounters={seasonEncounters}
                teamId={team.id}
                teamColor={color}
                season={currentSeason}
              />
            )}

            {/* Season games list */}
            {seasonEncounters.length > 0 && (
              <div className="glass-card p-4 mb-8">
                <h3 className="font-semibold text-white px-2 mb-3 flex items-center gap-2">
                  <Calendar size={15} className="text-brand-400" />
                  Juegos Temporada {currentSeason}
                  <span className="text-white/30 text-sm font-normal">({seasonEncounters.length})</span>
                </h3>
                <div className="divide-y divide-white/5">
                  {seasonEncounters.map((enc, i) => (
                    <SeasonGameRow key={enc.id} enc={enc} teamId={team.id} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Roster */}
            <h2 className="font-display text-3xl text-white mb-1">ROSTER ({players.length})</h2>
            <p className="text-white/30 text-sm mb-6">Haz clic en un jugador para ver su tarjeta de béisbol</p>

            {players.length === 0 ? (
              <div className="glass-card p-12 text-center text-white/30">
                <p className="text-4xl mb-3">⚾</p>
                <p>No hay jugadores registrados</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {players.map((p, i) => (
                  <PlayerCard key={p.id} player={p} teamColor={color} index={i} onClick={() => setSelectedPlayer(p)} />
                ))}
              </div>
            )}

            {/* Gallery — below roster */}
            <TeamGallery gallery={gallery} color={color} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedPlayer && (
          <BaseballCardModal player={selectedPlayer} teamColor={color} onClose={() => setSelectedPlayer(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPopup && popup && (
          <TeamPopup popup={popup} onClose={() => setShowPopup(false)} />
        )}
      </AnimatePresence>

      <Footer />
    </div>
  )
}
