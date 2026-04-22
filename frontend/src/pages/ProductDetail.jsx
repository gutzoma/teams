import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, MessageCircle, Tag, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react'
import { getProduct, getSettings } from '../api/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function buildWhatsappUrl(phone, template, product) {
  const url = `${window.location.origin}/tienda/${product.slug}`
  const message = (template || 'Hola, quiero comprar {name} por ${price}')
    .replace('{name}', product.name)
    .replace('{price}', Number(product.price).toFixed(2))
    .replace('{url}', url)
  const clean = phone.replace(/\D/g, '')
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`
}

export default function ProductDetail() {
  const { slug } = useParams()
  const [activeImg, setActiveImg] = useState(0)

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => getProduct(slug),
    select: (d) => d.data ?? d,
    staleTime: 1000 * 60 * 5,
  })

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: getSettings,
    select: (d) => d.data ?? d,
    staleTime: 1000 * 60 * 10,
  })

  const images = product?.images?.length ? product.images : [null]

  const prev = () => setActiveImg(i => (i - 1 + images.length) % images.length)
  const next = () => setActiveImg(i => (i + 1) % images.length)

  return (
    <div className="min-h-screen bg-[#050a14] text-white">
      <Navbar />

      <div className="pt-28 pb-20 max-w-6xl mx-auto px-4 sm:px-6">
        {/* Back */}
        <Link
          to="/tienda"
          className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors mb-8 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Volver a la tienda
        </Link>

        {isLoading && (
          <div className="flex justify-center py-32">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full"
            />
          </div>
        )}

        {isError && (
          <div className="text-center py-32">
            <ShoppingBag size={48} className="mx-auto mb-4 text-white/20" />
            <p className="text-white/50 text-lg">Producto no encontrado</p>
            <Link to="/tienda" className="mt-4 inline-block text-brand-400 hover:text-brand-300 underline">
              Volver a la tienda
            </Link>
          </div>
        )}

        {product && (
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Gallery */}
            <div>
              {/* Main image */}
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-white/5 border border-white/10 mb-4">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeImg}
                    src={images[activeImg]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.25 }}
                    onError={(e) => { e.target.src = '/placeholder-product.png' }}
                  />
                </AnimatePresence>

                {images.length > 1 && (
                  <>
                    <button
                      onClick={prev}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={next}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}

                {product.featured && (
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-600/90 text-white text-xs font-semibold backdrop-blur-sm">
                    Destacado
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 flex-wrap">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                        i === activeImg
                          ? 'border-brand-500 opacity-100'
                          : 'border-white/10 opacity-50 hover:opacity-80'
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.src = '/placeholder-product.png' }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="lg:sticky lg:top-28">
              {product.category && (
                <div className="flex items-center gap-1.5 text-brand-400 text-sm font-medium mb-3">
                  <Tag size={13} />
                  {product.category}
                </div>
              )}

              <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4 leading-tight">
                {product.name}
              </h1>

              <p className="text-4xl font-bold text-brand-400 mb-6">
                ${Number(product.price).toFixed(2)}
              </p>

              {product.description && (
                <div className="prose prose-invert prose-sm max-w-none mb-8">
                  <p className="text-white/70 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}

              {/* WhatsApp button */}
              {settings?.store_whatsapp ? (
                <motion.a
                  href={buildWhatsappUrl(
                    settings.store_whatsapp,
                    settings.store_whatsapp_message,
                    product
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center justify-center gap-3 w-full px-6 py-4 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold text-lg transition-colors shadow-lg shadow-green-900/40"
                >
                  <MessageCircle size={22} />
                  Comprar por WhatsApp
                </motion.a>
              ) : (
                <div className="w-full px-6 py-4 rounded-xl bg-white/5 border border-white/10 text-center text-white/40 text-sm">
                  WhatsApp no configurado
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
