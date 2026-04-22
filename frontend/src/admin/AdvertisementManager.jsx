import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Upload, ExternalLink, ChevronDown, Image as ImageIcon, Megaphone } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTeams, getAdvertisements, createAdvertisement, updateAdvertisement, deleteAdvertisement, uploadFile } from '../api/api'

/* ─── Advertisement Form Modal ─────────────────────────────── */

function AdvertisementForm({ item, teamId, type, onClose }) {
  const qc = useQueryClient()
  const isEdit = !!item
  const [uploading, setUploading] = useState(false)

  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      team_id:      item?.team_id      ?? teamId,
      type:         item?.type         ?? type,
      text:         item?.text         ?? '',
      image:        item?.image        ?? '',
      image_mobile: item?.image_mobile ?? '',
      link:         item?.link         ?? '',
      active:       item?.active       ?? 1,
      sort_order:   item?.sort_order   ?? 0,
    },
  })

  const imageUrl       = watch('image')
  const imageMobileUrl = watch('image_mobile')
  const active         = watch('active')

  const mutation = useMutation({
    mutationFn: (d) => {
      // 'global' key means team_id = null (applies to all teams)
      const resolvedTeamId = (d.team_id === 'global' || d.team_id === '' || d.team_id == null)
        ? null
        : parseInt(d.team_id)
      const body = {
        team_id:      resolvedTeamId,
        type:         d.type,
        text:         d.text || null,
        image:        d.image || null,
        image_mobile: type === 'banner' ? (d.image_mobile || null) : null,
        link:         d.link || null,
        active:       d.active ? 1 : 0,
        sort_order:   parseInt(d.sort_order ?? 0),
      }
      return isEdit ? updateAdvertisement(item.id, body) : createAdvertisement(body)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-ads', teamId] })
      toast.success(isEdit ? 'Publicidad actualizada' : 'Publicidad creada')
      onClose()
    },
    onError: (e) => toast.error(e?.message ?? 'Error'),
  })

  const handleUpload = async (e, field) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadFile(file)
      setValue(field, res.data.url)
      toast.success('Imagen subida')
    } catch { toast.error('Error al subir imagen') }
    finally { setUploading(false) }
  }

  const typeLabel = type === 'popup' ? 'Pop-up' : 'Banner'

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card p-6 w-full max-w-lg my-8"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">
            {isEdit ? 'Editar' : 'Nuevo'} {typeLabel}
          </h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">

          {/* Active toggle */}
          <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 cursor-pointer select-none">
            <input type="checkbox" {...register('active')} className="hidden" />
            <div
              onClick={() => setValue('active', active ? 0 : 1)}
              className={`w-12 h-6 rounded-full transition-colors relative ${active ? 'bg-green-600' : 'bg-white/10'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${active ? 'left-7' : 'left-1'}`} />
            </div>
            <p className="text-white text-sm font-medium">{active ? 'Activo' : 'Inactivo'}</p>
          </label>

          {/* Text */}
          <div>
            <label className="form-label">Texto / Descripción</label>
            <textarea rows={2} className="form-input resize-none" placeholder="Texto que aparece sobre el banner..." {...register('text')} />
          </div>

          {/* Image desktop (or only image for popup) */}
          <div>
            <label className="form-label">{type === 'banner' ? 'Imagen Desktop' : 'Imagen'}</label>
            <div className="flex gap-2">
              <input type="text" className="form-input" placeholder="URL de imagen..." {...register('image')} />
              <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                <Upload size={14} />
                <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'image')} />
              </label>
            </div>
            {imageUrl && (
              <img src={imageUrl} className="mt-2 h-24 rounded-lg object-cover w-full" alt="preview desktop" />
            )}
          </div>

          {/* Image mobile — only for banners */}
          {type === 'banner' && (
            <div>
              <label className="form-label">Imagen Mobile</label>
              <p className="text-white/30 text-xs mb-1">Opcional. Si no se carga, se usará la imagen desktop en mobile.</p>
              <div className="flex gap-2">
                <input type="text" className="form-input" placeholder="URL de imagen mobile..." {...register('image_mobile')} />
                <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                  <Upload size={14} />
                  <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'image_mobile')} />
                </label>
              </div>
              {imageMobileUrl && (
                <img src={imageMobileUrl} className="mt-2 h-24 rounded-lg object-cover w-full" alt="preview mobile" />
              )}
            </div>
          )}

          {/* Link */}
          <div>
            <label className="form-label">Link (URL destino)</label>
            <div className="flex gap-2 items-center">
              <ExternalLink size={15} className="text-white/30 flex-shrink-0" />
              <input type="url" className="form-input" placeholder="https://..." {...register('link')} />
            </div>
          </div>

          {/* Sort order — only for banners */}
          {type === 'banner' && (
            <div>
              <label className="form-label">Orden de visualización</label>
              <input type="number" className="form-input" min={0} {...register('sort_order')} />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
            <button type="submit" disabled={mutation.isPending || uploading} className="btn-primary disabled:opacity-50">
              {mutation.isPending ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

/* ─── Ad Card ───────────────────────────────────────────────── */

function AdCard({ ad, onEdit, onDelete, onToggle }) {
  const isBanner = ad.type === 'banner'
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
    >
      {/* Thumbnail */}
      {ad.image ? (
        <div className="relative h-32 overflow-hidden">
          <img src={ad.image} className="w-full h-full object-cover" alt="" />
          {ad.image_mobile && (
            <span className="absolute top-2 right-2 text-[10px] bg-black/60 text-white px-1.5 py-0.5 rounded">+mobile</span>
          )}
        </div>
      ) : (
        <div className="h-20 bg-white/5 flex items-center justify-center">
          <ImageIcon size={24} className="text-white/20" />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            {ad.text && <p className="text-white text-sm font-medium truncate">{ad.text}</p>}
            {ad.link && (
              <a href={ad.link} target="_blank" rel="noopener noreferrer"
                 className="text-brand-400 text-xs hover:text-brand-300 flex items-center gap-1 truncate">
                <ExternalLink size={10} /> {ad.link}
              </a>
            )}
            {isBanner && (
              <p className="text-white/30 text-xs mt-0.5">Orden: {ad.sort_order}</p>
            )}
          </div>
          <span className={`flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${ad.active ? 'bg-green-500/15 text-green-400' : 'bg-white/10 text-white/40'}`}>
            {ad.active ? 'Activo' : 'Inactivo'}
          </span>
        </div>

        <div className="flex items-center gap-1 mt-3">
          <button
            onClick={() => onToggle(ad)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              ad.active ? 'bg-white/5 hover:bg-white/10 text-white/50' : 'bg-green-500/10 hover:bg-green-500/20 text-green-400'
            }`}
          >
            {ad.active ? 'Desactivar' : 'Activar'}
          </button>
          <button onClick={() => onEdit(ad)} className="p-1.5 text-white/40 hover:text-brand-400 transition-colors">
            <Pencil size={15} />
          </button>
          <button
            onClick={() => { if (confirm('¿Eliminar esta publicidad?')) onDelete(ad.id) }}
            className="p-1.5 text-white/40 hover:text-red-400 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

/* ─── Main Page ─────────────────────────────────────────────── */

export default function AdvertisementManager() {
  const qc = useQueryClient()
  const [selectedTeamId, setSelectedTeamId] = useState('')   // '' | 'global' | '5' (numeric string)
  const [tab, setTab] = useState('popup')
  const [form, setForm] = useState(null) // null | { type, item? }

  const { data: teamsData } = useQuery({ queryKey: ['admin-teams'], queryFn: getTeams })
  const teams = teamsData?.data ?? []

  const { data: adsData, isLoading } = useQuery({
    queryKey: ['admin-ads', selectedTeamId],
    queryFn: () => getAdvertisements({ team_id: selectedTeamId }),
    enabled: !!selectedTeamId,
  })
  const ads     = adsData?.data ?? []
  const popups  = ads.filter(a => a.type === 'popup')
  const banners = ads.filter(a => a.type === 'banner').sort((a, b) => a.sort_order - b.sort_order)

  const isGlobal = selectedTeamId === 'global'

  const deleteMut = useMutation({
    mutationFn: deleteAdvertisement,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-ads', selectedTeamId] })
      toast.success('Eliminado')
    },
    onError: () => toast.error('Error al eliminar'),
  })

  const toggleMut = useMutation({
    mutationFn: ({ id, active }) => updateAdvertisement(id, { active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-ads', selectedTeamId] }),
    onError: () => toast.error('Error'),
  })

  const currentItems = tab === 'popup' ? popups : banners

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Megaphone size={22} className="text-brand-400" />
          <h1 className="text-2xl font-bold text-white">Publicidad</h1>
        </div>
        {selectedTeamId && (
          <button
            onClick={() => setForm({ type: tab })}
            className="btn-primary text-sm"
          >
            <Plus size={16} /> Nuevo {tab === 'popup' ? 'Pop-up' : 'Banner'}
          </button>
        )}
      </div>

      {/* Team selector */}
      <div className="glass-card p-5 mb-6">
        <label className="form-label mb-2">Selecciona un equipo o crea publicidad global</label>
        <div className="relative">
          <select
            value={selectedTeamId}
            onChange={e => setSelectedTeamId(e.target.value)}
            className="form-select w-full appearance-none pr-10"
          >
            <option value="">— Elige una opción —</option>
            <option value="global">🌐 Todos los equipos (Global)</option>
            {teams.map(t => (
              <option key={t.id} value={String(t.id)}>{t.name}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
        </div>
        {isGlobal && (
          <p className="text-white/40 text-xs mt-2">
            La publicidad global aparece en la página de <strong className="text-white/60">todos los equipos</strong>, combinada con la publicidad específica de cada uno.
          </p>
        )}
      </div>

      {!selectedTeamId ? (
        <div className="glass-card p-16 text-center text-white/30">
          <Megaphone size={40} className="mx-auto mb-3 opacity-30" />
          <p>Selecciona un equipo para gestionar su publicidad</p>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-white/5 p-1 rounded-xl w-fit">
            {[['popup', '📢 Pop-up'], ['banner', '🖼 Banners']].map(([key, label]) => (
              <button
                key={key} type="button"
                onClick={() => setTab(key)}
                className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                  tab === key ? 'bg-brand-600 text-white' : 'text-white/40 hover:text-white'
                }`}
              >
                {label}
                {key === 'popup' && popups.length > 0 && (
                  <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                )}
                {key === 'banner' && banners.length > 0 && (
                  <span className="ml-1.5 text-white/30 text-xs">({banners.length})</span>
                )}
              </button>
            ))}
          </div>

          {/* Description */}
          <div className="mb-5 p-4 rounded-xl bg-white/3 border border-white/5 text-white/40 text-sm">
            {tab === 'popup'
              ? '📢 El pop-up aparece al abrir la página del equipo. Solo se muestra una vez por sesión. Si hay varios, se muestra el primero activo.'
              : '🖼 Los banners aparecen en un carrusel en la parte superior de la página del equipo, ordenados por el número de orden.'}
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16"><div className="spinner" /></div>
          ) : currentItems.length === 0 ? (
            <div className="glass-card p-16 text-center text-white/30">
              <p className="text-4xl mb-3">{tab === 'popup' ? '📢' : '🖼'}</p>
              <p>No hay {tab === 'popup' ? 'pop-ups' : 'banners'} para este equipo</p>
              <button
                onClick={() => setForm({ type: tab })}
                className="btn-primary text-sm mt-4"
              >
                <Plus size={14} /> Crear {tab === 'popup' ? 'Pop-up' : 'Banner'}
              </button>
            </div>
          ) : (
            <div className={`grid gap-4 ${tab === 'banner' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'}`}>
              {currentItems.map(ad => (
                <AdCard
                  key={ad.id}
                  ad={ad}
                  onEdit={ad => setForm({ type: tab, item: ad })}
                  onDelete={id => deleteMut.mutate(id)}
                  onToggle={ad => toggleMut.mutate({ id: ad.id, active: ad.active ? 0 : 1 })}
                />
              ))}
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {form && (
          <AdvertisementForm
            item={form.item ?? null}
            teamId={selectedTeamId}
            type={form.type}
            onClose={() => setForm(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
