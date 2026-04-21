import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="relative bg-[#020712] border-t border-white/5 pt-16 pb-8 overflow-hidden">
      {/* Background glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px]
                      bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center">
                <span className="text-xl">⚾</span>
              </div>
              <span className="font-display text-2xl tracking-widest gradient-text">SOLOBEIS</span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed max-w-sm">
              Tu portal definitivo de noticias, estadísticas y eventos del béisbol.
              Cobertura de Grandes Ligas, ligas del Caribe y mucho más.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4">Explorar</h4>
            <ul className="space-y-2">
              {[['Inicio', '/'], ['Noticias', '/noticias'], ['Equipos', '/equipos']].map(([label, href]) => (
                <li key={href}>
                  <Link to={href} className="text-white/40 hover:text-white text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-4">Categorías</h4>
            <ul className="space-y-2">
              {['Noticias', 'Análisis', 'Historia', 'Prospectos', 'Juegos'].map(cat => (
                <li key={cat}>
                  <Link
                    to={`/noticias?category=${cat.toLowerCase()}`}
                    className="text-white/40 hover:text-white text-sm transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="glow-line mb-6" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-sm">
            © {new Date().getFullYear()} SoloBeis. Todos los derechos reservados.
          </p>
          <p className="text-white/20 text-xs">
            Hecho con ⚾ y mucho café
          </p>
        </div>
      </div>
    </footer>
  )
}
