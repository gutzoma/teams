import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock, Eye, ArrowRight } from 'lucide-react'

const categoryLabels = {
  noticias:   { label: 'Noticias',   cls: 'badge-news' },
  analisis:   { label: 'Análisis',   cls: 'badge-analisis' },
  historia:   { label: 'Historia',   cls: 'badge-historia' },
  prospectos: { label: 'Prospectos', cls: 'badge-news' },
  juegos:     { label: 'Juegos',     cls: 'badge-juego' },
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('es', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function NewsCard({ item, index = 0, large = false }) {
  const cardRef = useRef(null)
  const cat     = categoryLabels[item.category] ?? categoryLabels.noticias

  const handleMouseMove = (e) => {
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 20
    const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -20
    card.style.transform = `perspective(800px) rotateX(${y}deg) rotateY(${x}deg) scale(1.02)`
  }

  const handleMouseLeave = () => {
    if (cardRef.current) cardRef.current.style.transform = ''
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`glass-card overflow-hidden group cursor-pointer ${large ? 'h-full' : ''}`}
      style={{ transition: 'transform 0.15s ease, box-shadow 0.3s ease, border-color 0.3s ease' }}
    >
      <Link to={`/noticias/${item.slug}`} className="block h-full">
        {/* Image */}
        <div className={`relative overflow-hidden ${large ? 'h-56' : 'h-44'}`}>
          {item.image ? (
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-brand-900 to-brand-700 flex items-center justify-center">
              <span className="text-5xl opacity-30">⚾</span>
            </div>
          )}
          {/* Category badge */}
          <div className="absolute top-3 left-3">
            <span className={`badge ${cat.cls}`}>{cat.label}</span>
          </div>
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className={`font-bold text-white leading-tight mb-2 group-hover:text-brand-300 transition-colors
                          ${large ? 'text-xl' : 'text-base'}`}>
            {item.title}
          </h3>
          {item.excerpt && (
            <p className="text-white/50 text-sm line-clamp-2 mb-4 leading-relaxed">{item.excerpt}</p>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-white/30 text-xs">
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {formatDate(item.created_at)}
              </span>
              {item.views > 0 && (
                <span className="flex items-center gap-1">
                  <Eye size={12} />
                  {item.views.toLocaleString()}
                </span>
              )}
            </div>
            <ArrowRight
              size={16}
              className="text-brand-400 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"
            />
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
