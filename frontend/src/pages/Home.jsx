import { useRef, useEffect, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, Calendar, MapPin, Zap } from 'lucide-react'
import Navbar          from '../components/Navbar'
import Footer          from '../components/Footer'
import HeroScene       from '../components/HeroScene'
import NewsCard        from '../components/NewsCard'
import TeamCard        from '../components/TeamCard'
import NewsTicker      from '../components/NewsTicker'
import AnimatedCounter from '../components/AnimatedCounter'
import { getNews, getTeams, getBanners, getEvents } from '../api/api'
import { useSport } from '../context/SportContext'

gsap.registerPlugin(ScrollTrigger)

function HeroBanner({ banner }) {
  if (!banner) return null
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10">
      {banner.image && (
        <img src={banner.image} alt={banner.title} className="w-full h-48 object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex items-center p-6">
        <div>
          <h3 className="font-display text-2xl text-white mb-1">{banner.title}</h3>
          {banner.subtitle && <p className="text-white/70 text-sm">{banner.subtitle}</p>}
          {banner.link && (
            <a href={banner.link} className="mt-3 btn-primary text-sm inline-flex">Ver más</a>
          )}
        </div>
      </div>
    </div>
  )
}

function UpcomingGame({ event }) {
  const date = new Date(event.event_date)
  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      className="glass-card p-5 flex items-center gap-5"
    >
      <div className="text-center min-w-[60px]">
        <p className="text-white/40 text-xs uppercase">{date.toLocaleDateString('es',{month:'short'})}</p>
        <p className="font-display text-4xl text-white leading-none">{date.getDate()}</p>
      </div>
      <div className="flex-1">
        <p className="font-semibold text-white mb-1">{event.title}</p>
        <div className="flex items-center gap-4 text-sm text-white/40">
          <span className="flex items-center gap-1"><Calendar size={12} />{date.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'})}</span>
          {event.location && <span className="flex items-center gap-1"><MapPin size={12} />{event.location}</span>}
        </div>
      </div>
      {event.home_team_name && (
        <div className="text-right text-sm">
          <p className="text-white/60">{event.home_team_name}</p>
          <p className="text-white/30 text-xs">vs</p>
          <p className="text-white/60">{event.away_team_name}</p>
        </div>
      )}
    </motion.div>
  )
}

export default function Home() {
  const heroRef   = useRef(null)
  const titleRef  = useRef(null)
  const { sport } = useSport()

  const { data: newsData }    = useQuery({ queryKey: ['news-home'], queryFn: () => getNews({ limit: 6 }) })
  const { data: featuredNews }= useQuery({ queryKey: ['news-featured'], queryFn: () => getNews({ featured: 1, limit: 3 }) })
  const { data: teamsData }   = useQuery({ queryKey: ['teams-home', sport], queryFn: () => getTeams({ sport }) })
  const { data: bannersData } = useQuery({ queryKey: ['banners-hero'], queryFn: () => getBanners({ position: 'hero' }) })
  const { data: eventsData }  = useQuery({ queryKey: ['events-home'], queryFn: () => getEvents({ upcoming: 1 }) })

  const news       = newsData?.data?.items ?? []
  const featured   = featuredNews?.data?.items ?? []
  const allTeams   = teamsData?.data ?? []
  const banners    = bannersData?.data ?? []
  const events     = eventsData?.data ?? []

  const featuredTeams = allTeams.filter(t => t.featured == 1)
  const teams = featuredTeams.length > 0 ? featuredTeams : allTeams

  useEffect(() => {
    // GSAP hero text reveal
    if (titleRef.current) {
      gsap.from(titleRef.current.children, {
        y: 100,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: 'power3.out',
        delay: 0.5,
      })
    }

    // Scroll-triggered section reveals
    gsap.utils.toArray('.gsap-reveal').forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 50,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
      })
    })

    return () => ScrollTrigger.getAll().forEach(t => t.kill())
  }, [])

  return (
    <div className="min-h-screen bg-[#0d0419]">
      <Navbar />

      {/* ── HERO ────────────────────────────────────────── */}
      <section ref={heroRef} className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* 3D Canvas */}
        <Suspense fallback={null}>
          <HeroScene />
        </Suspense>

        {/* Vignette */}
        <div className="absolute inset-0 hero-vignette pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0419]/30 via-transparent to-[#0d0419] pointer-events-none" />

        {/* Hero text */}
        <div ref={titleRef} className="relative z-10 text-center px-6 max-w-5xl">
          <div className="overflow-hidden mb-2">
            <p className="section-sub text-brand-400 mb-4">⚾ Temporada 2026</p>
          </div>
          <div className="overflow-hidden">
            <h1 className="font-display text-[clamp(3rem,12vw,9rem)] leading-none tracking-wider text-white
                           drop-shadow-[0_0_40px_rgba(0,96,230,0.4)]">
              SOLO<span className="text-brand-400">BEIS</span>
            </h1>
          </div>
          <div className="overflow-hidden">
            <p className="text-white/60 text-lg md:text-xl mt-4 font-light tracking-wide">
              Tu portal definitivo de noticias y eventos del béisbol
            </p>
          </div>
          <div className="overflow-hidden mt-8 flex items-center justify-center gap-4">
            <Link to="/noticias" className="btn-primary">
              <Zap size={18} />
              Ver Noticias
            </Link>
            <Link to="/equipos" className="btn-outline">
              Los Equipos
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <ChevronDown size={20} />
        </motion.div>
      </section>

      {/* ── NEWS TICKER ─────────────────────────────────── */}
      <NewsTicker />

      {/* ── FEATURED BANNERS ────────────────────────────── */}
      {banners.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 gsap-reveal">
            {banners.slice(0, 2).map(b => <HeroBanner key={b.id} banner={b} />)}
          </div>
        </section>
      )}

      {/* ── LATEST NEWS ─────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="flex items-end justify-between mb-10 gsap-reveal">
          <div>
            <p className="section-sub text-brand-400 mb-2">Lo último</p>
            <h2 className="section-title">NOTICIAS</h2>
          </div>
          <Link to="/noticias" className="btn-outline text-sm hidden sm:inline-flex">
            Ver todas
          </Link>
        </div>

        {/* Featured large + grid */}
        {featured.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2">
              <NewsCard item={featured[0]} large />
            </div>
            <div className="flex flex-col gap-6">
              {featured.slice(1, 3).map((item, i) => (
                <NewsCard key={item.id} item={item} index={i + 1} />
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item, i) => (
            <NewsCard key={item.id} item={item} index={i} />
          ))}
        </div>

        <div className="text-center mt-10 sm:hidden">
          <Link to="/noticias" className="btn-outline">Ver todas las noticias</Link>
        </div>
      </section>

      {/* ── STATS STRIP ─────────────────────────────────── */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-900/20 via-brand-800/10 to-brand-900/20" />
        <div className="absolute inset-0 field-lines" />
        <div className="glow-line absolute top-0 left-0 right-0" />
        <div className="glow-line absolute bottom-0 left-0 right-0" />

        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            <AnimatedCounter end={100}    label="Equipos Zumpango" suffix="+" />
            <AnimatedCounter end={1000}   label="Juegos por Temporada" />
            {/* <AnimatedCounter end={27}    label="Series Mundiales NYY" /> */}
            <AnimatedCounter end={2026}  label="Temporada Actual" />
          </div>
        </div>
      </section>

      {/* ── TEAMS ───────────────────────────────────────── */}
      {teams.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-14 gsap-reveal">
            <p className="section-sub text-brand-400 mb-2">La Gran Carpa</p>
            <h2 className="section-title">EQUIPOS</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {teams.slice(0, 6).map((team, i) => (
              <TeamCard key={team.id} team={team} index={i} />
            ))}
          </div>
          {allTeams.length > 6 && (
            <div className="text-center">
              <Link to="/equipos" className="btn-outline">Ver todos los equipos</Link>
            </div>
          )}
        </section>
      )}

      {/* ── UPCOMING EVENTS ─────────────────────────────── */}
      {events.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 pb-24">
          <div className="flex items-end justify-between mb-10 gsap-reveal">
            <div>
              <p className="section-sub text-brand-400 mb-2">Agenda</p>
              <h2 className="section-title">NO TE PIERDAS</h2>
            </div>
          </div>
          <div className="flex flex-col gap-4 max-w-3xl">
            {events.slice(0, 5).map(ev => (
              <UpcomingGame key={ev.id} event={ev} />
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  )
}
