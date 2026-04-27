import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Upload, MapPin, Star, Link2, Radio, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTeams, createTeam, updateTeam, deleteTeam, uploadFile, getGallery, createGalleryItem, updateGalleryItem, deleteGalleryItem } from '../api/api'
import { useSport } from '../context/SportContext'

function TeamForm({ item, onClose, sport }) {
  const qc = useQueryClient()
  const isEdit = !!item
  const [uploading, setUploading] = useState(false)
  const [tab, setTab] = useState('team')

  // venue comes as `item.venue` from list endpoint, or `item.venues[0]` from detail endpoint
  const venue = item?.venue ?? item?.venues?.[0] ?? null

  const { data: allTeamsData } = useQuery({ queryKey: ['admin-teams'], queryFn: getTeams })
  const existingVenues = (allTeamsData?.data ?? []).reduce((acc, t) => {
    if (t.venue?.name && !acc.find(v => v.name === t.venue.name)) acc.push(t.venue)
    return acc
  }, [])

  const fillVenue = (venueName) => {
    const v = existingVenues.find(v => v.name === venueName)
    if (!v) return
    setValue('venue_name',     v.name         ?? '')
    setValue('venue_city',     v.city         ?? '')
    setValue('venue_country',  v.country      ?? '')
    setValue('venue_capacity', v.capacity     ?? '')
    setValue('venue_surface',  v.surface      ?? 'natural')
    setValue('venue_year',     v.opened_year  ?? '')
    setValue('venue_desc',     v.description  ?? '')
    setValue('venue_image',    v.image        ?? '')
    setValue('venue_map_url',  v.map_url      ?? '')
  }

  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      name:            item?.name            ?? '',
      city:            item?.city            ?? '',
      country:         item?.country         ?? '',
      league:          item?.league          ?? '',
      division:        item?.division        ?? '',
      founded_year:    item?.founded_year    ?? '',
      description:     item?.description     ?? '',
      logo:            item?.logo            ?? '',
      primary_color:   item?.primary_color   ?? '#003087',
      secondary_color: item?.secondary_color ?? '#FFFFFF',
      championships:   item?.championships   ?? 0,
      featured:        item?.featured        ?? 0,
      live_url:        item?.live_url        ?? '',
      og_image:        item?.og_image        ?? '',
      manager:         item?.manager         ?? '',
      phone1:          item?.phone1          ?? '',
      phone2:          item?.phone2          ?? '',
      sport:           item?.sport           ?? sport ?? 'baseball',
      // Venue
      venue_name:     venue?.name         ?? '',
      venue_city:     venue?.city         ?? '',
      venue_country:  venue?.country      ?? '',
      venue_capacity: venue?.capacity     ?? '',
      venue_surface:  venue?.surface      ?? 'natural',
      venue_year:     venue?.opened_year  ?? '',
      venue_desc:     venue?.description  ?? '',
      venue_image:    venue?.image        ?? '',
      venue_map_url:  venue?.map_url      ?? '',
    },
  })

  const logoUrl   = watch('logo')
  const venueImg  = watch('venue_image')
  const featured  = watch('featured')

  // Gallery state (only used when editing an existing team)
  const [newPhoto, setNewPhoto] = useState({ image: '', caption: '' })
  const [uploadingGallery, setUploadingGallery] = useState(false)

  const { data: galleryData, refetch: refetchGallery } = useQuery({
    queryKey: ['admin-gallery', item?.id],
    queryFn:  () => getGallery(item.id),
    enabled:  !!item?.id,
  })
  const galleryItems = galleryData?.data ?? []

  const addPhotoMut = useMutation({
    mutationFn: (d) => createGalleryItem({ team_id: item.id, ...d }),
    onSuccess: () => { refetchGallery(); setNewPhoto({ image: '', caption: '' }); toast.success('Foto agregada') },
    onError: () => toast.error('Error al agregar'),
  })

  const deletePhotoMut = useMutation({
    mutationFn: deleteGalleryItem,
    onSuccess: () => { refetchGallery(); toast.success('Foto eliminada') },
    onError: () => toast.error('Error al eliminar'),
  })

  const updateCaptionMut = useMutation({
    mutationFn: ({ id, caption }) => updateGalleryItem(id, { caption }),
    onSuccess: () => refetchGallery(),
  })

  const handleGalleryUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingGallery(true)
    try {
      const res = await uploadFile(file)
      setNewPhoto(p => ({ ...p, image: res.data.url }))
      toast.success('Imagen subida')
    } catch { toast.error('Error al subir') }
    finally { setUploadingGallery(false) }
  }

  const mutation = useMutation({
    mutationFn: (d) => {
      const body = {
        name:            d.name,
        city:            d.city,
        country:         d.country,
        league:          d.league,
        division:        d.division,
        founded_year:    d.founded_year ? parseInt(d.founded_year) : null,
        description:     d.description,
        logo:            d.logo,
        primary_color:   d.primary_color,
        secondary_color: d.secondary_color,
        championships:   parseInt(d.championships ?? 0),
        featured:        d.featured ? 1 : 0,
        live_url:        d.live_url || null,
        og_image:        d.og_image || null,
        manager:         d.manager || null,
        phone1:          d.phone1 || null,
        phone2:          d.phone2 || null,
        sport:           d.sport || sport || 'baseball',
        venue: d.venue_name ? {
          name:        d.venue_name,
          city:        d.venue_city,
          country:     d.venue_country,
          capacity:    d.venue_capacity ? parseInt(d.venue_capacity) : null,
          surface:     d.venue_surface,
          opened_year: d.venue_year ? parseInt(d.venue_year) : null,
          description: d.venue_desc,
          image:       d.venue_image,
          map_url:     d.venue_map_url || null,
        } : undefined,
      }
      return isEdit ? updateTeam(item.id, body) : createTeam(body)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['teams-home'] })
      qc.invalidateQueries({ queryKey: ['admin-teams'] })
      qc.invalidateQueries({ queryKey: ['teams-list'] })
      toast.success(isEdit ? 'Equipo actualizado' : 'Equipo creado')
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
    } catch { toast.error('Error al subir') }
    finally { setUploading(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card p-4 sm:p-6 w-full max-w-2xl my-8"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">{isEdit ? 'Editar Equipo' : 'Nuevo Equipo'}</h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white"><X size={20} /></button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-white/5 p-1 rounded-xl">
          {[['team','Equipo'],['venue','Estadio'],['gallery','Galería']].map(([key, label]) => (
            <button
              key={key} type="button"
              onClick={() => setTab(key)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === key ? 'bg-brand-600 text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              {label}
              {key === 'venue' && venue?.name && (
                <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
              )}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          {tab === 'team' && (
            <>
              {/* Featured toggle */}
              <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 cursor-pointer select-none">
                <input type="checkbox" {...register('featured')} className="hidden" />
                <div
                  onClick={() => setValue('featured', featured ? 0 : 1)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${featured ? 'bg-amber-500' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${featured ? 'left-7' : 'left-1'}`} />
                </div>
                <div>
                  <p className="text-white text-sm font-medium flex items-center gap-1">
                    <Star size={14} className={featured ? 'text-amber-400 fill-amber-400' : 'text-white/30'} />
                    Destacado en Home
                  </p>
                  <p className="text-white/30 text-xs">Aparece en la sección de equipos del inicio</p>
                </div>
              </label>

              <div>
                <label className="form-label">Nombre del Equipo *</label>
                <input type="text" className="form-input" {...register('name', { required: true })} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Ciudad</label>
                  <input type="text" className="form-input" {...register('city')} />
                </div>
                <div>
                  <label className="form-label">País</label>
                  <input type="text" className="form-input" {...register('country')} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Liga</label>
                  <input type="text" className="form-input" placeholder="American League..." {...register('league')} />
                </div>
                <div>
                  <label className="form-label">División</label>
                  <input type="text" className="form-input" placeholder="AL East..." {...register('division')} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="form-label">Año Fundación</label>
                  <input type="number" className="form-input" {...register('founded_year')} />
                </div>
                <div>
                  <label className="form-label">Campeonatos</label>
                  <input type="number" className="form-input" {...register('championships')} />
                </div>
                <div>
                  <label className="form-label">Color Primario</label>
                  <input type="color" className="form-input h-10 p-1 cursor-pointer" {...register('primary_color')} />
                </div>
              </div>
              <div>
                <label className="form-label">Descripción</label>
                <textarea rows={3} className="form-input resize-none" {...register('description')} />
              </div>
              <div>
                <label className="form-label">Logo</label>
                <div className="flex gap-2">
                  <input type="text" className="form-input" placeholder="URL del logo..." {...register('logo')} />
                  <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                    <Upload size={14} />
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'logo')} />
                  </label>
                </div>
                {logoUrl && <img src={logoUrl} className="mt-2 h-16 object-contain" alt="logo" />}
              </div>

              <div>
                <label className="form-label flex items-center gap-2">
                  Imagen para Redes Sociales
                </label>
                <p className="text-white/30 text-xs mb-2">
                  Se usa en WhatsApp, Facebook, Twitter al compartir la página del equipo. Si no se sube, se usa el logo.
                </p>
                <div className="flex gap-2">
                  <input type="text" className="form-input" placeholder="URL de la imagen..." {...register('og_image')} />
                  <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                    <Upload size={14} />
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'og_image')} />
                  </label>
                </div>
                {watch('og_image') && (
                  <img src={watch('og_image')} className="mt-2 h-24 rounded-lg object-cover" alt="og" />
                )}
              </div>

              <div>
                <label className="form-label flex items-center gap-2">
                  <Radio size={14} className="text-red-400" /> URL de Transmisión en Vivo (LIVE)
                </label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://youtube.com/live/... o cualquier URL de streaming"
                  {...register('live_url')}
                />
                <p className="text-white/30 text-xs mt-1">
                  Si hay transmisión activa, aparece un botón LIVE pulsante en la página del equipo
                </p>
              </div>

              {/* Datos internos — no se muestran en el frontend */}
              <div className="pt-2 border-t border-white/10">
                <p className="text-white/30 text-xs mb-3">Información interna (no visible en el sitio)</p>
                <div className="space-y-3">
                  <div>
                    <label className="form-label">Manager</label>
                    <input type="text" className="form-input" placeholder="Nombre del gerente" {...register('manager')} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Teléfono 1</label>
                      <input type="tel" className="form-input" placeholder="55 0000 0000" {...register('phone1')} />
                    </div>
                    <div>
                      <label className="form-label">Teléfono 2</label>
                      <input type="tel" className="form-input" placeholder="55 0000 0000" {...register('phone2')} />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'venue' && (
            <>
              {/* Selector de estadio existente */}
              {existingVenues.length > 0 && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <label className="form-label">Copiar datos de estadio existente</label>
                  <select
                    className="form-select"
                    defaultValue=""
                    onChange={e => fillVenue(e.target.value)}
                  >
                    <option value="">— Seleccionar para autocompletar —</option>
                    {existingVenues.map(v => (
                      <option key={v.name} value={v.name}>
                        {v.name}{v.city ? ` · ${v.city}` : ''}
                      </option>
                    ))}
                  </select>
                  <p className="text-white/30 text-xs mt-1.5">
                    Selecciona para rellenar los campos automáticamente. Puedes editar los datos después.
                  </p>
                </div>
              )}

              <div>
                <label className="form-label">Nombre del Estadio</label>
                <input type="text" className="form-input" {...register('venue_name')} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Ciudad</label>
                  <input type="text" className="form-input" {...register('venue_city')} />
                </div>
                <div>
                  <label className="form-label">País</label>
                  <input type="text" className="form-input" {...register('venue_country')} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="form-label">Capacidad</label>
                  <input type="number" className="form-input" {...register('venue_capacity')} />
                </div>
                <div>
                  <label className="form-label">Superficie</label>
                  <select className="form-select" {...register('venue_surface')}>
                    <option value="natural">Natural</option>
                    <option value="artificial">Artificial</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Inaugurado</label>
                  <input type="number" className="form-input" {...register('venue_year')} />
                </div>
              </div>

              {/* Map URL — replaces lat/lng */}
              <div>
                <label className="form-label">URL de Google Maps</label>
                <p className="text-white/30 text-xs mb-1">
                  Abre Google Maps, busca el estadio, copia la URL y pégala aquí
                </p>
                <div className="flex gap-2 items-center">
                  <Link2 size={16} className="text-white/30 flex-shrink-0" />
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://maps.google.com/..."
                    {...register('venue_map_url')}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Descripción</label>
                <textarea rows={3} className="form-input resize-none" {...register('venue_desc')} />
              </div>
              <div>
                <label className="form-label">Foto del Estadio</label>
                <div className="flex gap-2">
                  <input type="text" className="form-input" placeholder="URL..." {...register('venue_image')} />
                  <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                    <Upload size={14} />
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'venue_image')} />
                  </label>
                </div>
                {venueImg && <img src={venueImg} className="mt-2 h-28 rounded-lg object-cover" alt="venue" />}
              </div>
            </>
          )}

          {tab === 'gallery' && (
            <>
              {!isEdit ? (
                <div className="text-center py-10 text-white/30">
                  <p className="text-4xl mb-3">🖼</p>
                  <p className="text-sm">Guarda el equipo primero para agregar fotos a la galería.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Existing items */}
                  {galleryItems.length === 0 && (
                    <p className="text-white/30 text-sm text-center py-6">Sin fotos en la galería aún.</p>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    {galleryItems.map(g => (
                      <div key={g.id} className="relative group rounded-xl overflow-hidden bg-white/5 border border-white/10">
                        <img src={g.image} alt={g.caption ?? ''} className="w-full h-32 object-cover" />
                        <div className="p-2">
                          <input
                            type="text"
                            defaultValue={g.caption ?? ''}
                            placeholder="Descripción..."
                            className="form-input text-xs py-1"
                            onBlur={e => {
                              if (e.target.value !== (g.caption ?? '')) {
                                updateCaptionMut.mutate({ id: g.id, caption: e.target.value })
                              }
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => { if(confirm('¿Eliminar foto?')) deletePhotoMut.mutate(g.id) }}
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-red-400 hover:bg-red-500/30 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add new photo */}
                  <div className="pt-3 border-t border-white/10">
                    <p className="text-white/50 text-xs mb-3 font-medium">AGREGAR FOTO</p>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={newPhoto.image}
                        onChange={e => setNewPhoto(p => ({ ...p, image: e.target.value }))}
                        placeholder="URL de la imagen..."
                        className="form-input flex-1"
                      />
                      <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                        {uploadingGallery ? '...' : <Upload size={14} />}
                        <input type="file" accept="image/*" className="hidden" onChange={handleGalleryUpload} disabled={uploadingGallery} />
                      </label>
                    </div>
                    {newPhoto.image && <img src={newPhoto.image} className="mb-2 h-24 rounded-lg object-cover w-full" alt="" />}
                    <input
                      type="text"
                      value={newPhoto.caption}
                      onChange={e => setNewPhoto(p => ({ ...p, caption: e.target.value }))}
                      placeholder="Descripción (opcional)..."
                      className="form-input mb-3"
                    />
                    <button
                      type="button"
                      disabled={!newPhoto.image || addPhotoMut.isPending}
                      onClick={() => addPhotoMut.mutate(newPhoto)}
                      className="btn-primary w-full disabled:opacity-40"
                    >
                      <Plus size={15} /> {addPhotoMut.isPending ? 'Agregando...' : 'Agregar foto'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {tab !== 'gallery' && (
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
              <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-50">
                {mutation.isPending ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear Equipo')}
              </button>
            </div>
          )}
          {tab === 'gallery' && (
            <div className="flex justify-end pt-2">
              <button type="button" onClick={onClose} className="btn-outline">Cerrar</button>
            </div>
          )}
        </form>
      </motion.div>
    </div>
  )
}

export default function TeamManager() {
  const qc = useQueryClient()
  const [form, setForm] = useState(null)
  const [search, setSearch] = useState('')
  const { adminSport } = useSport()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-teams', adminSport],
    queryFn: () => getTeams({ sport: adminSport }),
  })
  const allTeams = data?.data ?? []
  const teams = search.trim()
    ? allTeams.filter(t =>
        `${t.name} ${t.city} ${t.country} ${t.league ?? ''}`.toLowerCase().includes(search.toLowerCase())
      )
    : allTeams

  const deleteMut = useMutation({
    mutationFn: deleteTeam,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-teams'] }); toast.success('Equipo eliminado') },
    onError: () => toast.error('Error al eliminar'),
  })

  const featuredMut = useMutation({
    mutationFn: ({ id, featured }) => updateTeam(id, { featured }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-teams'] })
      qc.invalidateQueries({ queryKey: ['teams-home'] })
      qc.invalidateQueries({ queryKey: ['teams-list'] })
    },
    onError: () => toast.error('Error'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-white">Equipos</h1>
        <button onClick={() => setForm('new')} className="btn-primary text-sm">
          <Plus size={16} /> Nuevo Equipo
        </button>
      </div>

      <div className="relative mb-6">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white-custom pointer-events-none" />
        <input
          type="text"
          placeholder="Buscar por nombre, ciudad, país o liga..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="form-input pl-9 w-full sm:max-w-sm"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><div className="spinner" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.length === 0 ? (
            <p className="text-white/30 col-span-3 text-center py-16">
              {search.trim() ? `Sin resultados para "${search}"` : 'No hay equipos registrados'}
            </p>
          ) : teams.map((team, i) => (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card overflow-hidden"
            >
              <div
                className="h-1.5"
                style={{ background: `linear-gradient(90deg, ${team.primary_color}, ${team.secondary_color})` }}
              />
              <div className="p-5 flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: `${team.primary_color}20` }}
                >
                  {team.logo
                    ? <img src={team.logo} className="w-9 h-9 object-contain" alt="" />
                    : team.name.charAt(0)
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-white truncate">{team.name}</p>
                    {team.featured == 1 && (
                      <Star size={12} className="text-amber-400 fill-amber-400 flex-shrink-0" />
                    )}
                    {team.live_url && (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-bold flex-shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block animate-pulse" />
                        LIVE
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white/40 flex items-center gap-1">
                    <MapPin size={12} /> {team.city}, {team.country}
                  </p>
                  {team.venue && (
                    <p className="text-xs text-white/25 mt-1">🏟 {team.venue.name}</p>
                  )}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => featuredMut.mutate({ id: team.id, featured: team.featured == 1 ? 0 : 1 })}
                    title={team.featured == 1 ? 'Quitar de home' : 'Destacar en home'}
                    className={`p-1.5 transition-colors ${team.featured == 1 ? 'text-amber-400' : 'text-white/20 hover:text-amber-400'}`}
                  >
                    <Star size={15} className={team.featured == 1 ? 'fill-amber-400' : ''} />
                  </button>
                  <button onClick={() => setForm(team)} className="p-1.5 text-white/40 hover:text-brand-400 transition-colors">
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => { if(confirm(`¿Eliminar ${team.name}?`)) deleteMut.mutate(team.id) }}
                    className="p-1.5 text-white/40 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {form && <TeamForm item={form === 'new' ? null : form} onClose={() => setForm(null)} sport={adminSport} />}
      </AnimatePresence>
    </div>
  )
}
