import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, ChevronLeft, ChevronRight, ExternalLink, ShoppingBag, SlidersHorizontal, Star } from 'lucide-react'
import ShareButton from '../components/ShareButton'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getProducts, getProductCategories, getBanners } from '../api/api'

/* ─── Banner Carousel ─────────────────────────────────────── */

function StoreBannerCarousel({ banners }) {
  const [idx, setIdx] = useState(0)
  const n = banners.length

  useEffect(() => {
    if (n <= 1) return
    const t = setInterval(() => setIdx(i => (i + 1) % n), 5000)
    return () => clearInterval(t)
  }, [n])

  const banner = banners[idx]

  return (
    <div className="relative mb-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.4 }}
          className="relative h-52 md:h-72 w-full overflow-hidden rounded-2xl"
        >
          {banner.image && (
            <img src={banner.image} alt={banner.title ?? ''} className="absolute inset-0 w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
            <div>
              {banner.title    && <h2 className="text-white font-display text-2xl md:text-3xl leading-tight">{banner.title}</h2>}
              {banner.subtitle && <p className="text-white/70 text-sm mt-1">{banner.subtitle}</p>}
            </div>
            {banner.link && (
              <a href={banner.link} target="_blank" rel="noopener noreferrer"
                 className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm text-white text-sm font-medium hover:bg-white/30 transition-colors">
                Ver más <ExternalLink size={13} />
              </a>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {n > 1 && (
        <>
          <button onClick={() => setIdx(i => (i - 1 + n) % n)}
            className="absolute left-3 top-1/2 -translate-y-5 w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors z-10">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => setIdx(i => (i + 1) % n)}
            className="absolute right-3 top-1/2 -translate-y-5 w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors z-10">
            <ChevronRight size={18} />
          </button>
          <div className="flex gap-1.5 justify-center mt-3">
            {banners.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)}
                className={`rounded-full transition-all duration-300 ${i === idx ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/30 hover:bg-white/50'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

/* ─── Product Card ────────────────────────────────────────── */

function ProductCard({ product, index }) {
  const img   = product.images?.[0]
  const price = product.price != null ? `$${parseFloat(product.price).toFixed(2)}` : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (index % 12) * 0.04 }}
    >
      <Link to={`/tienda/${product.slug}`} className="group block">
        <div className="glass-card overflow-hidden hover:border-brand-500/30 transition-all duration-300">
          {/* Image */}
          <div className="aspect-square bg-white/5 overflow-hidden relative">
            {img
              ? <img src={img} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              : <div className="w-full h-full flex items-center justify-center text-4xl opacity-20"><ShoppingBag size={40} /></div>
            }
            {product.featured == 1 && (
              <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/80 backdrop-blur-sm text-white text-[10px] font-bold">
                <Star size={9} className="fill-white" /> Destacado
              </div>
            )}
          </div>

          {/* Info */}
          <div className="p-4">
            {product.category && (
              <p className="text-brand-400 text-xs font-medium mb-1 uppercase tracking-wide">{product.category}</p>
            )}
            <h3 className="font-semibold text-white text-sm line-clamp-2 leading-snug group-hover:text-brand-300 transition-colors">
              {product.name}
            </h3>
            {price
              ? <p className="text-white font-bold mt-2 text-base">{price}</p>
              : <p className="text-white/30 text-sm mt-2">Consultar precio</p>
            }
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

/* ─── Main Page ──────────────────────────────────────────── */

const SORT_OPTIONS = [
  { value: 'featured',   label: 'Destacados' },
  { value: 'newest',     label: 'Más recientes' },
  { value: 'price_asc',  label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
]

const PRICE_RANGES = [
  { label: 'Todos los precios', min: '', max: '' },
  { label: 'Menos de $25',      min: '',  max: 25 },
  { label: '$25 – $100',        min: 25,  max: 100 },
  { label: '$100 – $500',       min: 100, max: 500 },
  { label: 'Más de $500',       min: 500, max: '' },
]

export default function Tienda() {
  const [search,      setSearch]      = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [category,    setCategory]    = useState('')
  const [priceRange,  setPriceRange]  = useState(0)  // index into PRICE_RANGES
  const [sort,        setSort]        = useState('featured')
  const [showFilters, setShowFilters] = useState(false)
  const [page,        setPage]        = useState(1)
  const [allProducts, setAllProducts] = useState([])
  const loaderRef    = useRef(null)
  const isMounted    = useRef(false)

  // Debounce search — skip on initial mount to avoid clearing products before they load
  useEffect(() => {
    if (!isMounted.current) { isMounted.current = true; return }
    const t = setTimeout(() => { setSearch(searchInput); setPage(1); setAllProducts([]) }, 400)
    return () => clearTimeout(t)
  }, [searchInput])

  // Reset on filter change
  const resetAndFilter = useCallback((fn) => { fn(); setPage(1); setAllProducts([]) }, [])

  const pr = PRICE_RANGES[priceRange]

  // Banners
  const { data: bannersData } = useQuery({
    queryKey: ['store-banners'],
    queryFn: () => getBanners({ position: 'tienda' }),
  })
  const banners = bannersData?.data ?? []

  // Categories
  const { data: catsData } = useQuery({
    queryKey: ['product-categories'],
    queryFn: getProductCategories,
  })
  const categories = catsData?.data ?? []

  // Products (paginated)
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['tienda-products', page, search, category, priceRange, sort],
    queryFn: () => getProducts({
      page,
      per_page: 12,
      search:    search || undefined,
      category:  category || undefined,
      price_min: pr.min !== '' ? pr.min : undefined,
      price_max: pr.max !== '' ? pr.max : undefined,
      sort,
      active: 1,
    }),
    staleTime: 30000,
  })

  // Accumulate products across pages
  useEffect(() => {
    const items = data?.data?.items ?? []
    if (!items.length) return
    setAllProducts(prev => page === 1 ? items : [...prev, ...items])
  }, [data, page])

  const hasMore = data?.data?.has_more ?? false
  const total   = data?.data?.total   ?? 0

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasMore && !isFetching) {
        setPage(p => p + 1)
      }
    }, { threshold: 0.1 })
    const el = loaderRef.current
    if (el) observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, isFetching])

  const activeFilters = (category ? 1 : 0) + (priceRange > 0 ? 1 : 0)

  return (
    <div className="min-h-screen bg-[#0d0419]">
      <Navbar />

      {/* Hero */}
      <div className="relative pt-28 pb-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ background: 'radial-gradient(ellipse at 60% 0%, #3b82f6, transparent 60%)' }} />
        <div className="max-w-7xl mx-auto px-6 relative">
          <div className="mb-6">
            <div className="w-10 h-1 rounded-full bg-brand-500 mb-3" />
            <h1 className="font-display text-5xl md:text-6xl text-white leading-none mb-2">TIENDA</h1>
            <p className="text-white/40 text-sm mb-4">Productos oficiales SoloBeis</p>
            <ShareButton title="Tienda — SoloBeis" text="Checa los productos oficiales de SoloBeis" />
          </div>

          {/* Banner carousel */}
          {banners.length > 0 && <StoreBannerCarousel banners={banners} />}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="max-w-7xl mx-auto px-6 mb-6">
        <div className="flex gap-3 flex-wrap">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white-custom" />
            <input
              type="text"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Buscar productos..."
              className="form-input pl-9 w-full"
            />
            {searchInput && (
              <button onClick={() => { setSearchInput(''); resetAndFilter(() => {}) }} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter toggle (mobile) / inline (desktop) */}
          <button
            onClick={() => setShowFilters(f => !f)}
            className={`md:hidden flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-colors ${
              showFilters || activeFilters > 0 ? 'border-brand-500 bg-brand-600/20 text-white' : 'border-white/10 bg-white/5 text-white/60'
            }`}
          >
            <SlidersHorizontal size={15} /> Filtros
            {activeFilters > 0 && (
              <span className="w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] flex items-center justify-center font-bold">{activeFilters}</span>
            )}
          </button>

          {/* Desktop filters inline */}
          <div className="hidden md:flex gap-2">
            <select
              value={category}
              onChange={e => resetAndFilter(() => setCategory(e.target.value))}
              className="form-select text-sm pr-8"
            >
              <option value="">Todas las categorías</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>

            <select
              value={priceRange}
              onChange={e => resetAndFilter(() => setPriceRange(Number(e.target.value)))}
              className="form-select text-sm pr-8"
            >
              {PRICE_RANGES.map((r, i) => <option key={i} value={i}>{r.label}</option>)}
            </select>

            <select
              value={sort}
              onChange={e => resetAndFilter(() => setSort(e.target.value))}
              className="form-select text-sm pr-8"
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* Mobile filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden md:hidden"
            >
              <div className="pt-3 grid grid-cols-1 gap-2">
                <select value={category} onChange={e => resetAndFilter(() => setCategory(e.target.value))} className="form-select text-sm">
                  <option value="">Todas las categorías</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={priceRange} onChange={e => resetAndFilter(() => setPriceRange(Number(e.target.value)))} className="form-select text-sm">
                  {PRICE_RANGES.map((r, i) => <option key={i} value={i}>{r.label}</option>)}
                </select>
                <select value={sort} onChange={e => resetAndFilter(() => setSort(e.target.value))} className="form-select text-sm">
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active filter chips */}
        {(category || priceRange > 0) && (
          <div className="flex flex-wrap gap-2 mt-3">
            {category && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-600/20 border border-brand-500/30 text-brand-300 text-xs">
                {category}
                <button onClick={() => resetAndFilter(() => setCategory(''))} className="hover:text-white"><X size={11} /></button>
              </span>
            )}
            {priceRange > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-600/20 border border-brand-500/30 text-brand-300 text-xs">
                {PRICE_RANGES[priceRange].label}
                <button onClick={() => resetAndFilter(() => setPriceRange(0))} className="hover:text-white"><X size={11} /></button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="max-w-7xl mx-auto px-6 mb-4">
        <p className="text-white/30 text-sm">{total > 0 ? `${total} producto${total !== 1 ? 's' : ''}` : ''}</p>
      </div>

      {/* Product grid */}
      <div className="max-w-7xl mx-auto px-6 pb-24">
        {isLoading && page === 1 ? (
          <div className="flex justify-center py-24"><div className="spinner" /></div>
        ) : allProducts.length === 0 ? (
          <div className="text-center py-24">
            <ShoppingBag size={48} className="mx-auto mb-4 text-white/15" />
            <p className="text-white/30 text-lg">No se encontraron productos</p>
            {(search || category || priceRange > 0) && (
              <button onClick={() => { setSearchInput(''); resetAndFilter(() => { setCategory(''); setPriceRange(0) }) }} className="btn-outline text-sm mt-4">
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {allProducts.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}

        {/* Infinite scroll loader */}
        <div ref={loaderRef} className="flex justify-center py-10">
          {isFetching && page > 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-white/30 text-sm">
              <div className="spinner" /> Cargando más...
            </motion.div>
          )}
          {!hasMore && allProducts.length > 0 && (
            <p className="text-white/20 text-sm">— Todos los productos —</p>
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}
