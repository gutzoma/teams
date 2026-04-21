import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, Eye, User } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getNewsItem, getNews } from '../api/api'

export default function NewsDetail() {
  const { slug } = useParams()

  const { data, isLoading } = useQuery({
    queryKey: ['news-detail', slug],
    queryFn:  () => getNewsItem(slug),
  })

  const { data: relatedData } = useQuery({
    queryKey: ['news-related'],
    queryFn:  () => getNews({ limit: 3 }),
  })

  const item    = data?.data
  const related = relatedData?.data?.items?.filter(n => n.slug !== slug).slice(0, 3) ?? []

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050a14] flex items-center justify-center">
        <div className="spinner" />
      </div>
    )
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-[#050a14] flex flex-col items-center justify-center gap-4">
        <p className="text-6xl">⚾</p>
        <p className="text-white/50">Noticia no encontrada</p>
        <Link to="/noticias" className="btn-primary">Volver a Noticias</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050a14]">
      <Navbar />

      {/* Hero image */}
      <div className="relative h-[50vh] min-h-[300px] overflow-hidden">
        {item.image ? (
          <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-brand-900 to-[#050a14] flex items-center justify-center">
            <span className="text-8xl opacity-20">⚾</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050a14] via-[#050a14]/50 to-transparent" />
      </div>

      <div className="max-w-4xl mx-auto px-6 -mt-32 relative pb-24">
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Link to="/noticias" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-8 transition-colors">
            <ArrowLeft size={16} />
            Volver a Noticias
          </Link>
        </motion.div>

        <motion.article
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Category */}
          <span className="badge badge-news mb-4 inline-flex">{item.category}</span>

          {/* Title */}
          <h1 className="font-bold text-white text-3xl md:text-4xl lg:text-5xl leading-tight mb-6">
            {item.title}
          </h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-5 text-white/40 text-sm mb-8 pb-8 border-b border-white/10">
            {item.author_name && (
              <span className="flex items-center gap-1.5">
                <User size={14} />
                {item.author_name}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock size={14} />
              {new Date(item.created_at).toLocaleDateString('es', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            <span className="flex items-center gap-1.5">
              <Eye size={14} />
              {(item.views ?? 0).toLocaleString()} lecturas
            </span>
          </div>

          {/* Content */}
          <div
            className="prose prose-invert prose-lg max-w-none
                       prose-headings:font-bold prose-headings:text-white
                       prose-p:text-white/70 prose-p:leading-relaxed
                       prose-a:text-brand-400 prose-a:no-underline hover:prose-a:underline
                       prose-strong:text-white prose-blockquote:border-brand-500
                       prose-blockquote:text-white/60"
            dangerouslySetInnerHTML={{ __html: item.content }}
          />
        </motion.article>

        {/* Related news */}
        {related.length > 0 && (
          <div className="mt-20">
            <div className="glow-line mb-10" />
            <h2 className="font-display text-3xl text-white mb-8">MÁS NOTICIAS</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {related.map((n) => (
                <Link key={n.id} to={`/noticias/${n.slug}`} className="glass-card overflow-hidden group block">
                  {n.image && (
                    <img src={n.image} alt={n.title} className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-500" />
                  )}
                  <div className="p-4">
                    <p className="text-white/80 text-sm font-medium group-hover:text-brand-300 transition-colors line-clamp-2">{n.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
