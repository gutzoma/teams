import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, Trophy, Users } from 'lucide-react'

export default function TeamCard({ team, index = 0 }) {
  const cardRef = useRef(null)

  const handleMouseMove = (e) => {
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 25
    const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -25
    card.style.transform = `perspective(600px) rotateX(${y}deg) rotateY(${x}deg) scale(1.04)`
  }

  const handleMouseLeave = () => {
    if (cardRef.current) cardRef.current.style.transform = ''
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transition: 'transform 0.15s ease' }}
      className="group"
    >
      <Link to={`/equipos/${team.slug ?? team.id}`}>
        <div className="relative glass-card overflow-hidden h-full">
          {/* Color accent top */}
          <div
            className="h-1.5 w-full"
            style={{ background: `linear-gradient(90deg, ${team.primary_color}, ${team.secondary_color})` }}
          />

          {/* Background gradient */}
          <div
            className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity duration-500"
            style={{ background: `radial-gradient(ellipse at top right, ${team.primary_color}, transparent 70%)` }}
          />

          {/* Logo watermark */}
          {team.logo && (
            <div className="absolute card-custom bottom-0 right-0 w-32 h-32 pointer-events-none select-none overflow-hidden rounded-br-2xl">
              <img
                src={team.logo}
                alt=""
                className="absolute card-custom-img bottom-[-8px] right-[-8px] w-36 h-36 object-contain opacity-[0.07] group-hover:opacity-[0.13] transition-opacity duration-500"
                style={{ filter: 'grayscale(1)' }}
              />
            </div>
          )}

          <div className="relative p-6">
            {/* Logo / Initial */}
            <div className="w-16 h-16 rounded-2xl mb-4 flex items-center justify-center text-2xl font-display"
                 style={{ background: `${team.primary_color}20`, border: `1px solid ${team.primary_color}40` }}>
              {team.logo
                ? <img src={team.logo} alt={team.name} className="w-12 h-12 object-contain" />
                : <span style={{ color: team.primary_color }}>{team.name.charAt(0)}</span>
              }
            </div>

            <h3 className="font-bold text-white text-lg leading-tight mb-1 group-hover:text-brand-300 transition-colors">
              {team.name}
            </h3>

            <div className="flex items-center gap-1 text-white/40 text-sm mb-4">
              <MapPin size={13} />
              <span>{team.city}, {team.country}</span>
            </div>

            {team.league && (
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/50">
                  {team.league}
                </span>
                {team.division && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/50">
                    {team.division}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center justify-between text-sm">
              {team.championships > 0 && (
                <span className="flex items-center gap-1.5 text-amber-400">
                  <Trophy size={14} />
                  {team.championships} títulos
                </span>
              )}
              {team.founded_year && (
                <span className="text-white/30 text-xs">Est. {team.founded_year}</span>
              )}
            </div>

            {team.venue && (
              <div className="mt-4 pt-4 border-t border-white/5">
                <p className="text-xs text-white/30">
                  🏟 {team.venue.name}
                </p>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
