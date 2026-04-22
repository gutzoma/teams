import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Pencil, Trash2, X, Upload, ExternalLink,
  ShoppingBag, Image as ImageIcon, Settings, Megaphone,
  Star, Phone, MessageSquare, ChevronDown, Save
} from 'lucide-react'
import toast from 'react-hot-toast'
import {
  getProducts, createProduct, updateProduct, deleteProduct,
  getBanners, createBanner, updateBanner, deleteBanner,
  getSettings, updateSettings, uploadFile
} from '../api/api'

/* ─── helpers ───────────────────────────────────────────────── */

const TABS = [
  { key: 'products', label: 'Productos',     icon: ShoppingBag },
  { key: 'banners',  label: 'Banners',        icon: ImageIcon },
  { key: 'config',   label: 'Configuración',  icon: Settings },
]

/* ─── Product Form ──────────────────────────────────────────── */

function ProductForm({ item, onClose }) {
  const qc = useQueryClient()
  const isEdit = !!item
  const [uploading, setUploading] = useState(false)
  const [images, setImages] = useState(item?.images ?? [])
  const [imgUrlInput, setImgUrlInput] = useState('')

  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      name:        item?.name        ?? '',
      category:    item?.category    ?? '',
      price:       item?.price       ?? '',
      description: item?.description ?? '',
      active:      item?.active      ?? 1,
      featured:    item?.featured    ?? 0,
      sort_order:  item?.sort_order  ?? 0,
    },
  })

  const active   = watch('active')
  const featured = watch('featured')

  const mutation = useMutation({
    mutationFn: (d) => {
      const body = {
        name:        d.name,
        category:    d.category || null,
        price:       d.price !== '' ? parseFloat(d.price) : null,
        description: d.description || null,
        active:      d.active ? 1 : 0,
        featured:    d.featured ? 1 : 0,
        sort_order:  parseInt(d.sort_order ?? 0),
        images,
      }
      return isEdit ? updateProduct(item.id, body) : createProduct(body)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] })
      toast.success(isEdit ? 'Producto actualizado' : 'Producto creado')
      onClose()
    },
    onError: (e) => toast.error(e?.message ?? 'Error'),
  })

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || images.length >= 5) return
    setUploading(true)
    try {
      const res = await uploadFile(file)
      setImages(prev => [...prev, res.data.url])
      toast.success('Imagen subida')
    } catch { toast.error('Error al subir imagen') }
    finally { setUploading(false) }
  }

  const addByUrl = () => {
    const url = imgUrlInput.trim()
    if (url && images.length < 5) {
      setImages(prev => [...prev, url])
      setImgUrlInput('')
    }
  }

  const removeImg = (i) => setImages(prev => prev.filter((_, idx) => idx !== i))

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card p-6 w-full max-w-2xl my-8"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">{isEdit ? 'Editar' : 'Nuevo'} Producto</h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">

          {/* Toggles row */}
          <div className="grid grid-cols-2 gap-3">
            {[['active', 'Activo', active], ['featured', 'Destacado', featured]].map(([field, label, val]) => (
              <label key={field} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 cursor-pointer select-none">
                <input type="checkbox" {...register(field)} className="hidden" />
                <div
                  onClick={() => setValue(field, val ? 0 : 1)}
                  className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${val ? 'bg-brand-600' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${val ? 'left-5' : 'left-0.5'}`} />
                </div>
                <span className="text-sm text-white font-medium">{label}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="form-label">Nombre *</label>
            <input type="text" className="form-input" {...register('name', { required: true })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Categoría</label>
              <input type="text" className="form-input" placeholder="Camisetas, Gorras..." {...register('category')} />
            </div>
            <div>
              <label className="form-label">Precio</label>
              <input type="number" step="0.01" min="0" className="form-input" placeholder="0.00" {...register('price')} />
            </div>
          </div>

          <div>
            <label className="form-label">Descripción</label>
            <textarea rows={3} className="form-input resize-none" {...register('description')} />
          </div>

          <div>
            <label className="form-label">Orden</label>
            <input type="number" className="form-input" min={0} {...register('sort_order')} />
          </div>

          {/* Images */}
          <div>
            <label className="form-label">Imágenes ({images.length}/5)</label>

            {/* Thumbnails */}
            {images.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {images.map((url, i) => (
                  <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden group border border-white/10">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    {i === 0 && (
                      <span className="absolute top-1 left-1 text-[9px] bg-brand-600 text-white px-1 rounded">Principal</span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImg(i)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {images.length < 5 && (
              <div className="space-y-2">
                {/* Upload button */}
                <label className={`btn-outline cursor-pointer text-sm inline-flex ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                  <Upload size={14} /> {uploading ? 'Subiendo...' : 'Subir imagen'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                </label>
                {/* URL input */}
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={imgUrlInput}
                    onChange={e => setImgUrlInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addByUrl())}
                    className="form-input text-sm"
                    placeholder="O pega una URL de imagen..."
                  />
                  <button type="button" onClick={addByUrl} className="btn-outline text-sm flex-shrink-0">
                    Agregar
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
            <button type="submit" disabled={mutation.isPending || uploading} className="btn-primary disabled:opacity-50">
              {mutation.isPending ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear Producto')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

/* ─── Banner Form (position = tienda) ───────────────────────── */

function BannerForm({ item, onClose, onSaved }) {
  const [uploading, setUploading] = useState(false)
  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      title:      item?.title      ?? '',
      subtitle:   item?.subtitle   ?? '',
      image:      item?.image      ?? '',
      link:       item?.link       ?? '',
      active:     item?.active     ?? 1,
      sort_order: item?.sort_order ?? 0,
    },
  })
  const imgUrl = watch('image')
  const active = watch('active')

  const mutation = useMutation({
    mutationFn: (d) => {
      const body = { ...d, position: 'tienda', active: d.active ? 1 : 0, sort_order: parseInt(d.sort_order ?? 0) }
      return item ? updateBanner(item.id, body) : createBanner(body)
    },
    onSuccess: () => { toast.success(item ? 'Banner actualizado' : 'Banner creado'); onSaved(); onClose() },
    onError: () => toast.error('Error'),
  })

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try { const res = await uploadFile(file); setValue('image', res.data.url); toast.success('Imagen subida') }
    catch { toast.error('Error al subir') }
    finally { setUploading(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card p-6 w-full max-w-lg my-8"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">{item ? 'Editar' : 'Nuevo'} Banner</h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 cursor-pointer select-none">
            <input type="checkbox" {...register('active')} className="hidden" />
            <div onClick={() => setValue('active', active ? 0 : 1)} className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${active ? 'bg-green-600' : 'bg-white/10'}`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${active ? 'left-5' : 'left-0.5'}`} />
            </div>
            <span className="text-sm text-white font-medium">{active ? 'Activo' : 'Inactivo'}</span>
          </label>

          <div><label className="form-label">Título</label><input type="text" className="form-input" {...register('title')} /></div>
          <div><label className="form-label">Subtítulo</label><input type="text" className="form-input" {...register('subtitle')} /></div>
          <div>
            <label className="form-label">Imagen</label>
            <div className="flex gap-2">
              <input type="text" className="form-input" placeholder="URL..." {...register('image')} />
              <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                <Upload size={14} />
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              </label>
            </div>
            {imgUrl && <img src={imgUrl} className="mt-2 h-24 rounded-lg object-cover w-full" alt="" />}
          </div>
          <div>
            <label className="form-label">Link</label>
            <div className="flex gap-2 items-center">
              <ExternalLink size={14} className="text-white/30 flex-shrink-0" />
              <input type="url" className="form-input" placeholder="https://..." {...register('link')} />
            </div>
          </div>
          <div><label className="form-label">Orden</label><input type="number" className="form-input" min={0} {...register('sort_order')} /></div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
            <button type="submit" disabled={mutation.isPending || uploading} className="btn-primary disabled:opacity-50">
              {mutation.isPending ? 'Guardando...' : (item ? 'Actualizar' : 'Crear Banner')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

/* ─── Products Tab ──────────────────────────────────────────── */

function ProductsTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => getProducts({ per_page: 100 }),
  })
  const products = data?.data?.items ?? []

  const deleteMut = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-products'] }); toast.success('Producto eliminado') },
    onError: () => toast.error('Error al eliminar'),
  })

  const toggleMut = useMutation({
    mutationFn: ({ id, active }) => updateProduct(id, { active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-products'] }),
    onError: () => toast.error('Error'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-white/40 text-sm">{products.length} productos</p>
        <button onClick={() => setForm('new')} className="btn-primary text-sm"><Plus size={15} /> Nuevo Producto</button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><div className="spinner" /></div>
      ) : products.length === 0 ? (
        <div className="glass-card p-16 text-center text-white/30">
          <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
          <p>No hay productos. ¡Crea el primero!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p, i) => {
            const img = p.images?.[0]
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="glass-card overflow-hidden">
                <div className="h-36 bg-white/5 overflow-hidden relative">
                  {img
                    ? <img src={img} alt={p.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-3xl opacity-30">🛍</div>
                  }
                  {p.featured == 1 && (
                    <span className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/80 text-white text-[10px] font-bold">
                      <Star size={9} className="fill-white" /> Destacado
                    </span>
                  )}
                  <span className={`absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full font-medium ${p.active ? 'bg-green-500/80 text-white' : 'bg-white/20 text-white/60'}`}>
                    {p.active ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <div className="p-4">
                  {p.category && <p className="text-brand-400 text-xs mb-1">{p.category}</p>}
                  <p className="font-semibold text-white truncate text-sm">{p.name}</p>
                  {p.price != null && <p className="text-white font-bold mt-1">${parseFloat(p.price).toFixed(2)}</p>}
                  <div className="flex items-center gap-1 mt-3">
                    <button
                      onClick={() => toggleMut.mutate({ id: p.id, active: p.active ? 0 : 1 })}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${p.active ? 'bg-white/5 hover:bg-white/10 text-white/50' : 'bg-green-500/10 hover:bg-green-500/20 text-green-400'}`}
                    >
                      {p.active ? 'Desactivar' : 'Activar'}
                    </button>
                    <button onClick={() => setForm(p)} className="p-1.5 text-white/40 hover:text-brand-400 transition-colors"><Pencil size={15} /></button>
                    <button onClick={() => { if (confirm(`¿Eliminar "${p.name}"?`)) deleteMut.mutate(p.id) }} className="p-1.5 text-white/40 hover:text-red-400 transition-colors"><Trash2 size={15} /></button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      <AnimatePresence>
        {form && <ProductForm item={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      </AnimatePresence>
    </div>
  )
}

/* ─── Banners Tab ───────────────────────────────────────────── */

function BannersTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-store-banners'],
    queryFn: () => getBanners({ position: 'tienda' }),
  })
  const banners = data?.data ?? []

  const deleteMut = useMutation({
    mutationFn: deleteBanner,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-store-banners'] }); toast.success('Banner eliminado') },
    onError: () => toast.error('Error'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-white/40 text-sm">{banners.length} banners · aparecen en el carrusel de la tienda</p>
        <button onClick={() => setForm('new')} className="btn-primary text-sm"><Plus size={15} /> Nuevo Banner</button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><div className="spinner" /></div>
      ) : banners.length === 0 ? (
        <div className="glass-card p-16 text-center text-white/30">
          <ImageIcon size={40} className="mx-auto mb-3 opacity-30" />
          <p>No hay banners para la tienda</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {banners.map((b, i) => (
            <motion.div key={b.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="glass-card overflow-hidden">
              <div className="h-32 bg-white/5 overflow-hidden relative">
                {b.image
                  ? <img src={b.image} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-2xl opacity-30">🖼</div>
                }
                <span className={`absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full font-medium ${b.active ? 'bg-green-500/80 text-white' : 'bg-white/20 text-white/60'}`}>
                  {b.active ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <div className="p-4">
                {b.title && <p className="font-semibold text-white text-sm truncate">{b.title}</p>}
                {b.link && <a href={b.link} target="_blank" rel="noopener noreferrer" className="text-brand-400 text-xs flex items-center gap-1 truncate mt-1"><ExternalLink size={10} /> {b.link}</a>}
                <p className="text-white/30 text-xs mt-1">Orden: {b.sort_order}</p>
                <div className="flex items-center justify-end gap-1 mt-3">
                  <button onClick={() => setForm(b)} className="p-1.5 text-white/40 hover:text-brand-400 transition-colors"><Pencil size={15} /></button>
                  <button onClick={() => { if (confirm('¿Eliminar banner?')) deleteMut.mutate(b.id) }} className="p-1.5 text-white/40 hover:text-red-400 transition-colors"><Trash2 size={15} /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {form && (
          <BannerForm
            item={form === 'new' ? null : form}
            onClose={() => setForm(null)}
            onSaved={() => qc.invalidateQueries({ queryKey: ['admin-store-banners'] })}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─── Config Tab ────────────────────────────────────────────── */

function ConfigTab() {
  const qc = useQueryClient()
  const [saving, setSaving] = useState(false)
  const [whatsapp, setWhatsapp] = useState('')
  const [message, setMessage] = useState('Hola, me interesa el producto: {name} - Precio: {price}. {url}')

  const { data } = useQuery({
    queryKey: ['store-settings'],
    queryFn: getSettings,
    onSuccess: (res) => {
      const s = res?.data ?? {}
      if (s.store_whatsapp) setWhatsapp(s.store_whatsapp)
      if (s.store_whatsapp_message) setMessage(s.store_whatsapp_message)
    },
  })

  // Load initial values
  const settings = data?.data ?? {}
  const initialLoaded = !!data

  const save = async () => {
    setSaving(true)
    try {
      await updateSettings({
        store_whatsapp:         whatsapp.replace(/\s/g, ''),
        store_whatsapp_message: message,
      })
      qc.invalidateQueries({ queryKey: ['store-settings'] })
      toast.success('Configuración guardada')
    } catch { toast.error('Error al guardar') }
    finally { setSaving(false) }
  }

  return (
    <div className="max-w-lg space-y-5">
      <div className="glass-card p-5">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Phone size={16} className="text-green-400" /> WhatsApp de compras
        </h3>
        <div>
          <label className="form-label">Número de WhatsApp</label>
          <p className="text-white/30 text-xs mb-2">Incluye el código de país, sin espacios. Ej: +584121234567</p>
          <input
            type="text"
            value={initialLoaded && !whatsapp ? (settings.store_whatsapp ?? '') : whatsapp}
            onChange={e => setWhatsapp(e.target.value)}
            className="form-input"
            placeholder="+584121234567"
          />
        </div>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <MessageSquare size={16} className="text-brand-400" /> Mensaje de compra
        </h3>
        <div>
          <label className="form-label">Plantilla del mensaje</label>
          <p className="text-white/30 text-xs mb-2">
            Variables disponibles: <code className="text-brand-300">{'{name}'}</code> nombre del producto,{' '}
            <code className="text-brand-300">{'{price}'}</code> precio,{' '}
            <code className="text-brand-300">{'{url}'}</code> enlace del producto
          </p>
          <textarea
            rows={4}
            value={initialLoaded && !message.includes('{') ? (settings.store_whatsapp_message ?? message) : message}
            onChange={e => setMessage(e.target.value)}
            className="form-input resize-none text-sm"
          />
        </div>

        {/* Preview */}
        <div className="mt-3 p-3 rounded-xl bg-green-500/5 border border-green-500/20">
          <p className="text-white/30 text-xs mb-1">Vista previa:</p>
          <p className="text-white/60 text-sm whitespace-pre-wrap">
            {message.replace('{name}', 'Camiseta Yankees').replace('{price}', '$29.99').replace('{url}', 'solobeis.com/tienda/camiseta-yankees')}
          </p>
        </div>
      </div>

      <button onClick={save} disabled={saving} className="btn-primary disabled:opacity-50">
        <Save size={15} /> {saving ? 'Guardando...' : 'Guardar configuración'}
      </button>
    </div>
  )
}

/* ─── Main Page ─────────────────────────────────────────────── */

export default function StoreManager() {
  const [tab, setTab] = useState('products')
  const ActiveIcon = TABS.find(t => t.key === tab)?.icon ?? ShoppingBag

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <ShoppingBag size={22} className="text-brand-400" />
        <h1 className="text-2xl font-bold text-white">Tienda</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-7 bg-white/5 p-1 rounded-xl w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === key ? 'bg-brand-600 text-white' : 'text-white/40 hover:text-white'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'products' && <ProductsTab />}
      {tab === 'banners'  && <BannersTab />}
      {tab === 'config'   && <ConfigTab />}
    </div>
  )
}
