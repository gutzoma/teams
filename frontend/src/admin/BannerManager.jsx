import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import { getBanners, createBanner, updateBanner, deleteBanner, uploadFile } from '../api/api'

function BannerForm({ item, onClose }) {
  const qc = useQueryClient()
  const isEdit = !!item
  const [uploading, setUploading] = useState(false)

  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      title:      item?.title      ?? '',
      subtitle:   item?.subtitle   ?? '',
      image:      item?.image      ?? '',
      link:       item?.link       ?? '',
      position:   item?.position   ?? 'hero',
      active:     item?.active     ?? 1,
      sort_order: item?.sort_order ?? 0,
    },
  })

  const imageUrl = watch('image')

  const mutation = useMutation({
    mutationFn: (d) => isEdit ? updateBanner(item.id, d) : createBanner(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['banners-hero'] })
      toast.success(isEdit ? 'Banner actualizado' : 'Banner creado')
      onClose()
    },
    onError: (e) => toast.error(e?.message ?? 'Error'),
  })

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadFile(file)
      setValue('image', res.data.url)
      toast.success('Imagen subida')
    } catch { toast.error('Error al subir') }
    finally { setUploading(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card p-6 w-full max-w-lg"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{isEdit ? 'Editar Banner' : 'Nuevo Banner'}</h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <div>
            <label className="form-label">Título *</label>
            <input type="text" className="form-input" {...register('title', { required: true })} />
          </div>
          <div>
            <label className="form-label">Subtítulo</label>
            <input type="text" className="form-input" {...register('subtitle')} />
          </div>
          <div>
            <label className="form-label">Imagen</label>
            <div className="flex gap-2">
              <input type="text" className="form-input" placeholder="URL..." {...register('image')} />
              <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                <Upload size={14} />
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              </label>
            </div>
            {imageUrl && <img src={imageUrl} className="mt-2 h-24 rounded-lg object-cover" />}
          </div>
          <div>
            <label className="form-label">Enlace</label>
            <input type="url" className="form-input" placeholder="https://..." {...register('link')} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="form-label">Posición</label>
              <select className="form-select" {...register('position')}>
                <option value="hero">Hero</option>
                <option value="sidebar">Sidebar</option>
                <option value="footer">Footer</option>
              </select>
            </div>
            <div>
              <label className="form-label">Orden</label>
              <input type="number" className="form-input" {...register('sort_order')} />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('active')} defaultChecked />
                <span className="text-white/70 text-sm">Activo</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-50">
              {mutation.isPending ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function BannerManager() {
  const qc = useQueryClient()
  const [form, setForm] = useState(null)

  const { data, isLoading } = useQuery({ queryKey: ['banners-all'], queryFn: () => getBanners({}) })
  const banners = data?.data ?? []

  const deleteMut = useMutation({
    mutationFn: deleteBanner,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['banners-all'] }); toast.success('Eliminado') },
    onError: () => toast.error('Error al eliminar'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Banners</h1>
        <button onClick={() => setForm('new')} className="btn-primary text-sm">
          <Plus size={16} /> Nuevo Banner
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><div className="spinner" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.length === 0 ? (
            <p className="text-white/30 col-span-2 text-center py-16">No hay banners</p>
          ) : banners.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card overflow-hidden"
            >
              {b.image && (
                <img src={b.image} alt={b.title} className="w-full h-36 object-cover" />
              )}
              <div className="p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">{b.title}</p>
                  {b.subtitle && <p className="text-sm text-white/50">{b.subtitle}</p>}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="badge badge-news">{b.position}</span>
                    <span className={`badge ${b.active ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-white/10 text-white/30 border-white/10'}`}>
                      {b.active ? 'Activo' : 'Inactivo'}
                    </span>
                    <span className="text-white/30 text-xs">Orden: {b.sort_order}</span>
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => setForm(b)} className="p-2 text-white/40 hover:text-brand-400 transition-colors">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => { if(confirm('¿Eliminar?')) deleteMut.mutate(b.id) }}
                          className="p-2 text-white/40 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {form && <BannerForm item={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      </AnimatePresence>
    </div>
  )
}
