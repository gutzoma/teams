import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Newspaper, Image, Users, Trophy, Calendar,
  LogOut, Menu, X, ChevronRight, Swords, Megaphone, ShoppingBag
} from 'lucide-react'
import toast from 'react-hot-toast'

const menuItems = [
  { label: 'Dashboard',  icon: LayoutDashboard, to: '/admin' },
  { label: 'Noticias',   icon: Newspaper,        to: '/admin/noticias' },
  { label: 'Banners',    icon: Image,            to: '/admin/banners' },
  { label: 'Equipos',    icon: Trophy,           to: '/admin/equipos' },
  { label: 'Jugadores',  icon: Users,            to: '/admin/jugadores' },
  { label: 'Eventos',     icon: Calendar,   to: '/admin/eventos' },
  { label: 'Encuentros',  icon: Swords,     to: '/admin/encuentros' },
  { label: 'Publicidad',  icon: Megaphone,    to: '/admin/publicidad' },
  { label: 'Tienda',      icon: ShoppingBag,  to: '/admin/tienda' },
]

export default function AdminLayout() {
  const navigate  = useNavigate()
  const [sideOpen, setSideOpen] = useState(false)
  const user = JSON.parse(localStorage.getItem('sb_user') ?? '{}')

  const handleLogout = () => {
    localStorage.removeItem('sb_token')
    localStorage.removeItem('sb_user')
    toast.success('Sesión cerrada')
    navigate('/admin/login')
  }

  const NavItem = ({ item }) => (
    <NavLink
      to={item.to}
      end={item.to === '/admin'}
      onClick={() => setSideOpen(false)}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
         ${isActive
           ? 'bg-brand-600/20 text-white border border-brand-500/30'
           : 'text-white/50 hover:text-white hover:bg-white/5'
         }`
      }
    >
      <item.icon size={18} className="flex-shrink-0" />
      {item.label}
    </NavLink>
  )

  const Sidebar = () => (
    <div className="admin-sidebar flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-lg shadow-lg shadow-brand-600/40">
            ⚾
          </div>
          <div>
            <p className="font-display text-lg gradient-text tracking-widest">SOLOBEIS</p>
            <p className="text-xs text-white/30">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map(item => <NavItem key={item.to} item={item} />)}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-brand-600/30 flex items-center justify-center text-sm font-bold text-brand-300">
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user.username}</p>
            <p className="text-xs text-white/30 truncate">{user.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-white/50
                     hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut size={16} />
          Cerrar Sesión
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#050a14] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 flex-shrink-0 border-r border-white/5">
        <Sidebar />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sideOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSideOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-64 z-50 flex flex-col"
            >
              <Sidebar />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 flex-shrink-0">
          <button
            onClick={() => setSideOpen(true)}
            className="lg:hidden p-2 text-white/60 hover:text-white transition-colors"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2 text-white/30 text-sm">
            <span>Admin</span>
            <ChevronRight size={14} />
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
