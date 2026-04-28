import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import Navbar   from '../components/Navbar'
import Footer   from '../components/Footer'
import TeamCard from '../components/TeamCard'
import { getTeams } from '../api/api'
import { useSport } from '../context/SportContext'
import ShareButton from '../components/ShareButton'

const PAGE_SIZE = 12

export default function Teams() {
  const [search,  setSearch]  = useState('')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const loaderRef = useRef(null)
  const { sport } = useSport()

  const { data, isLoading } = useQuery({ queryKey: ['teams-list', sport], queryFn: () => getTeams({ sport }) })
  const allTeams = data?.data ?? []

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return allTeams
    return allTeams.filter(t =>
      t.name?.toLowerCase().includes(q) ||
      t.city?.toLowerCase().includes(q)
    )
  }, [allTeams, search])

  // Reset visible count whenever search changes
  useEffect(() => { setVisible(PAGE_SIZE) }, [search])

  const shown = filtered.slice(0, visible)
  const hasMore = visible < filtered.length

  // Infinite scroll via IntersectionObserver
  const loadMore = useCallback(() => {
    setVisible(v => Math.min(v + PAGE_SIZE, filtered.length))
  }, [filtered.length])

  useEffect(() => {
    const el = loaderRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && hasMore) loadMore() },
      { rootMargin: '200px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, loadMore])

  return (
    <div className="min-h-screen bg-[#0d0419]">
      <Navbar />

      {/* Header */}
      <div className="relative pt-28 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-grass/10 via-transparent to-transparent" />
        <div className="absolute inset-0 field-lines" />
        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="section-sub text-brand-400 mb-3"
          >
            La Gran Carpa
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="section-title"
          >
            EQUIPOS
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="text-white/40 mt-4 text-lg max-w-xl"
          >
            Explora todos los equipos, su historia, estadio y roster de jugadores.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-5">
            <ShareButton title="Equipos — SoloBeis" text="Mira todos los equipos de la liga en SoloBeis" />
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-24">
        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-10"
        >
          <div className="relative max-w-md">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white-custom pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nombre o municipio..."
              className="form-input pl-11 pr-10 w-full"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
          {search && (
            <p className="mt-2 text-sm text-white/30">
              {filtered.length === 0
                ? 'Sin resultados'
                : `${filtered.length} equipo${filtered.length !== 1 ? 's' : ''} encontrado${filtered.length !== 1 ? 's' : ''}`
              }
            </p>
          )}
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-32">
            <div className="spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-32 text-white/30">
            <p className="text-6xl mb-4">🔍</p>
            <p>No se encontraron equipos{search ? ` para "${search}"` : ''}</p>
            {search && (
              <button onClick={() => setSearch('')} className="mt-4 btn-outline text-sm">
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {shown.map((team, i) => (
                <TeamCard key={team.id} team={team} index={i % PAGE_SIZE} />
              ))}
            </div>

            {/* Infinite scroll trigger */}
            <div ref={loaderRef} className="flex justify-center pt-12">
              {hasMore && (
                <div className="flex items-center gap-3 text-white/30 text-sm">
                  <div className="spinner" style={{ width: 20, height: 20 }} />
                  Cargando más equipos...
                </div>
              )}
            </div>

            {!hasMore && filtered.length > PAGE_SIZE && (
              <p className="text-center text-white/20 text-sm pt-8">
                Mostrando todos los equipos ({filtered.length})
              </p>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  )
}
