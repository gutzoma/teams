import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Newspaper, Trophy, Users, Calendar, TrendingUp, ArrowRight } from 'lucide-react'
import { getNews, getTeams, getPlayers, getEvents } from '../api/api'

function StatCard({ label, icon: Icon, value, color, to, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Link to={to} className="glass-card p-6 block group">
        <div className="flex items-start justify-between mb-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: `${color}20`, border: `1px solid ${color}40` }}
          >
            <Icon size={22} style={{ color }} />
          </div>
          <ArrowRight
            size={16}
            className="text-white/20 group-hover:text-white/60 group-hover:translate-x-1 transition-all duration-200"
          />
        </div>
        <p className="text-3xl font-bold text-white mb-1">{value}</p>
        <p className="text-white/40 text-sm">{label}</p>
      </Link>
    </motion.div>
  )
}

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('sb_user') ?? '{}')

  const { data: newsData }    = useQuery({ queryKey: ['admin-news'],    queryFn: () => getNews({ limit: 100 }) })
  const { data: teamsData }   = useQuery({ queryKey: ['admin-teams'],   queryFn: getTeams })
  const { data: playersData } = useQuery({ queryKey: ['admin-players'], queryFn: () => getPlayers({}) })
  const { data: eventsData }  = useQuery({ queryKey: ['admin-events'],  queryFn: () => getEvents({}) })

  const newsCount    = newsData?.data?.total   ?? '–'
  const teamsCount   = teamsData?.data?.length  ?? '–'
  const playersCount = playersData?.data?.length ?? '–'
  const eventsCount  = eventsData?.data?.length  ?? '–'

  const recentNews = newsData?.data?.items?.slice(0, 5) ?? []

  return (
    <div>
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-2xl font-bold text-white">
          ¡Hola, {user.username}! 👋
        </h1>
        <p className="text-white/40 text-sm mt-1">Bienvenido al panel de SoloBeis</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard label="Noticias"  icon={Newspaper} value={newsCount}    color="#e0197a" to="/admin/noticias" delay={0}    />
        <StatCard label="Equipos"   icon={Trophy}    value={teamsCount}   color="#f5c518" to="/admin/equipos"  delay={0.05} />
        <StatCard label="Jugadores" icon={Users}      value={playersCount} color="#1a7a2e" to="/admin/jugadores"delay={0.1}  />
        <StatCard label="Eventos"   icon={Calendar}  value={eventsCount}  color="#e05c2a" to="/admin/eventos"  delay={0.15} />
      </div>

      {/* Recent news */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <TrendingUp size={18} className="text-brand-400" />
            Noticias Recientes
          </h2>
          <Link to="/admin/noticias" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">
            Ver todas →
          </Link>
        </div>

        {recentNews.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-8">No hay noticias todavía</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Título</th>
                <th>Categoría</th>
                <th>Estado</th>
                <th>Vistas</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {recentNews.map(n => (
                <tr key={n.id}>
                  <td className="font-medium text-white max-w-[200px] truncate">{n.title}</td>
                  <td><span className="badge badge-news">{n.category}</span></td>
                  <td>
                    <span className={`badge ${n.published ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-white/10 text-white/40 border-white/10'}`}>
                      {n.published ? 'Publicado' : 'Borrador'}
                    </span>
                  </td>
                  <td>{n.views ?? 0}</td>
                  <td className="text-white/40 text-xs">{new Date(n.created_at).toLocaleDateString('es')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>
    </div>
  )
}
