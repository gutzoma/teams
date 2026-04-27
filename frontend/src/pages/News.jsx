import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import Navbar   from '../components/Navbar'
import Footer   from '../components/Footer'
import NewsCard from '../components/NewsCard'
import { getNews } from '../api/api'

const categories = [
  { value: '',           label: 'Todas' },
  { value: 'noticias',   label: 'Noticias' },
  { value: 'analisis',   label: 'Análisis' },
  { value: 'historia',   label: 'Historia' },
  { value: 'prospectos', label: 'Prospectos' },
  { value: 'juegos',     label: 'Juegos' },
]

export default function News() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [page, setPage] = useState(0)
  const limit = 12
  const category = searchParams.get('category') ?? ''

  const { data, isLoading } = useQuery({
    queryKey: ['news-list', category, page],
    queryFn:  () => getNews({ category: category || undefined, limit, offset: page * limit }),
  })

  const news  = data?.data?.items ?? []
  const total = data?.data?.total ?? 0
  const pages = Math.ceil(total / limit)

  const setCategory = (cat) => {
    setPage(0)
    if (cat) setSearchParams({ category: cat })
    else     setSearchParams({})
  }

  return (
    <div className="min-h-screen bg-[#0d0419]">
      <Navbar />

      {/* Page header */}
      <div className="relative pt-28 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/30 via-transparent to-transparent" />
        <div className="absolute inset-0 field-lines" />
        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="section-sub text-brand-400 mb-3"
          >
            Todo el béisbol
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="section-title"
          >
            NOTICIAS
          </motion.h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-24">
        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map(cat => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                category === cat.value
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                  : 'bg-white/5 border border-white/10 text-white/60 hover:border-brand-500/50 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* News grid */}
        {isLoading ? (
          <div className="flex justify-center py-32">
            <div className="spinner" />
          </div>
        ) : news.length === 0 ? (
          <div className="text-center py-32 text-white/30">
            <p className="text-6xl mb-4">⚾</p>
            <p className="text-lg">No hay noticias en esta categoría</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {news.map((item, i) => (
              <NewsCard key={item.id} item={item} index={i} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex justify-center gap-2 mt-12">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${
                  page === i
                    ? 'bg-brand-600 text-white'
                    : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
