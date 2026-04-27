import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Upload, Star, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { getPlayers, getTeams, createPlayer, updatePlayer, deletePlayer, uploadFile } from '../api/api'
import { useSport } from '../context/SportContext'

const POSITIONS = ['Pitcher','Catcher','Primera Base','Segunda Base','Tercera Base','Shortstop','Left Field','Center Field','Right Field','Designado']

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(n => (
        <button
          key={n} type="button"
          onClick={() => onChange(n === value ? 0 : n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform hover:scale-110"
        >
          <Star
            size={22}
            className={`transition-colors ${(hovered || value) >= n ? 'text-amber-400 fill-amber-400' : 'text-white/20'}`}
          />
        </button>
      ))}
      <span className="ml-2 text-white/40 text-sm self-center">{value > 0 ? `${value}/5` : 'Sin ranking'}</span>
    </div>
  )
}

function PlayerForm({ item, onClose }) {
  const qc = useQueryClient()
  const isEdit = !!item
  const [uploading, setUploading] = useState({ photo: false, card: false })

  const { data: teamsData } = useQuery({ queryKey: ['teams-home'], queryFn: () => getTeams() })
  const teams = teamsData?.data ?? []

  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      team_id:     item?.team_id     ?? '',
      name:        item?.name        ?? '',
      nickname:    item?.nickname    ?? '',
      number:      item?.number      ?? '',
      position:    item?.position    ?? '',
      nationality: item?.nationality ?? '',
      birth_date:  item?.birth_date  ?? '',
      birth_place: item?.birth_place ?? '',
      height:      item?.height      ?? '',
      weight:      item?.weight      ?? '',
      bat_side:    item?.bat_side    ?? 'R',
      throw_side:  item?.throw_side  ?? 'R',
      bio:         item?.bio         ?? '',
      photo:       item?.photo       ?? '',
      photo_card:  item?.photo_card  ?? '',
      ranking:     item?.ranking     ?? 0,
      phone:       item?.phone       ?? '',
    },
  })

  const photo     = watch('photo')
  const photoCard = watch('photo_card')
  const ranking   = watch('ranking')

  const mutation = useMutation({
    mutationFn: (d) => isEdit ? updatePlayer(item.id, d) : createPlayer(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-players'] })
      toast.success(isEdit ? 'Jugador actualizado' : 'Jugador creado')
      onClose()
    },
    onError: (e) => toast.error(e?.message ?? 'Error'),
  })

  const handleUpload = async (e, field) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(u => ({ ...u, [field]: true }))
    try {
      const res = await uploadFile(file)
      setValue(field, res.data.url)
      toast.success('Foto subida')
    } catch { toast.error('Error al subir') }
    finally { setUploading(u => ({ ...u, [field]: false })) }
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
          <h2 className="text-xl font-bold text-white">{isEdit ? 'Editar Jugador' : 'Nuevo Jugador'}</h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate({ ...d, ranking: Number(d.ranking) }))} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Equipo</label>
              <select className="form-select" {...register('team_id')}>
                <option value="">Sin equipo</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Nombre Completo *</label>
              <input type="text" className="form-input" {...register('name', { required: true })} />
              <label className="form-label mt-3">Apodo / Nickname</label>
              <input type="text" className="form-input" placeholder='Ej: "El Toro", "Mookie"' {...register('nickname')} />
            </div>
          </div>

          {/* Teléfono — solo admin, no se muestra en el frontend */}
          <div>
            <label className="form-label">Teléfono <span className="text-white/30 text-xs font-normal">(uso interno)</span></label>
            <input type="tel" className="form-input" placeholder="55 0000 0000" {...register('phone')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="form-label">Número</label>
              <input type="number" className="form-input" {...register('number')} />
            </div>
            <div>
              <label className="form-label">Posición</label>
              <select className="form-select" {...register('position')}>
                <option value="">Seleccionar...</option>
                {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Nacionalidad</label>
              <input type="text" className="form-input" {...register('nationality')} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="form-label">Fecha Nacimiento</label>
              <input type="date" className="form-input" {...register('birth_date')} />
            </div>
            <div>
              <label className="form-label">Talla</label>
              <input type="text" className="form-input" placeholder={`6'2"`} {...register('height')} />
            </div>
            <div>
              <label className="form-label">Peso</label>
              <input type="text" className="form-input" placeholder="195 lbs" {...register('weight')} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Bateo</label>
              <select className="form-select" {...register('bat_side')}>
                <option value="R">Derecho (R)</option>
                <option value="L">Zurdo (L)</option>
                <option value="S">Switch (S)</option>
              </select>
            </div>
            <div>
              <label className="form-label">Lanzamiento</label>
              <select className="form-select" {...register('throw_side')}>
                <option value="R">Derecho (R)</option>
                <option value="L">Zurdo (L)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Lugar de Nacimiento</label>
            <input type="text" className="form-input" {...register('birth_place')} />
          </div>

          <div>
            <label className="form-label">Biografía</label>
            <textarea rows={3} className="form-input resize-none" {...register('bio')} />
          </div>

          {/* Ranking */}
          <div>
            <label className="form-label">Ranking del Jugador</label>
            <StarRating value={Number(ranking)} onChange={(v) => setValue('ranking', v)} />
            <input type="hidden" {...register('ranking')} />
          </div>

          {/* Photo */}
          <div>
            <label className="form-label">Foto de Perfil</label>
            <div className="flex gap-2">
              <input type="text" className="form-input" placeholder="URL de la foto..." {...register('photo')} />
              <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                <Upload size={14} />
                <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'photo')} disabled={uploading.photo} />
              </label>
            </div>
            {photo && <img src={photo} className="mt-2 h-24 w-24 rounded-xl object-cover" alt="profile" />}
          </div>

          {/* Card Photo */}
          <div>
            <label className="form-label">Foto Card (tarjeta de béisbol)</label>
            <p className="text-white/30 text-xs mb-2">Esta imagen aparece en el roster como tarjeta animada al hacer clic en el jugador</p>
            <div className="flex gap-2">
              <input type="text" className="form-input" placeholder="URL de la foto card..." {...register('photo_card')} />
              <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                <Upload size={14} />
                <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'photo_card')} disabled={uploading.photo_card} />
              </label>
            </div>
            {photoCard && (
              <div className="mt-2 relative w-28 h-40 rounded-xl overflow-hidden border-2 border-amber-400/40">
                <img src={photoCard} className="w-full h-full object-cover" alt="card" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5 text-center">
                  <p className="text-white text-xs font-bold truncate">{watch('name') || 'Jugador'}</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-50">
              {mutation.isPending ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear Jugador')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function PlayerManager() {
  const qc = useQueryClient()
  const [form,        setForm]       = useState(null)
  const [teamFilter,  setTeamFilter] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const { adminSport } = useSport()

  const { data: teamsData } = useQuery({
    queryKey: ['teams-home', adminSport],
    queryFn: () => getTeams({ sport: adminSport }),
  })
  const teams = teamsData?.data ?? []

  const { data, isLoading } = useQuery({
    queryKey: ['admin-players', teamFilter, adminSport],
    queryFn: () => getPlayers({ sport: adminSport, ...(teamFilter ? { team_id: teamFilter } : {}) }),
  })
  const players = data?.data ?? []
  const filteredPlayers = searchQuery.trim()
    ? players.filter(p =>
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.position?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : players

  const deleteMut = useMutation({
    mutationFn: deletePlayer,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-players'] }); toast.success('Jugador eliminado') },
    onError: () => toast.error('Error'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Jugadores</h1>
        <button onClick={() => setForm('new')} className="btn-primary text-sm">
          <Plus size={16} /> Nuevo Jugador
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="mb-5 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white-custom" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar jugador..."
              className="form-input pl-9 w-full"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                <X size={13} />
              </button>
            )}
          </div>
          <select
            className="form-select max-w-xs"
            value={teamFilter}
            onChange={e => setTeamFilter(e.target.value)}
          >
            <option value="">Todos los equipos</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><div className="spinner" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Jugador</th>
                  <th>Equipo</th>
                  <th>Posición</th>
                  <th>Ranking</th>
                  <th>Bat/Tiro</th>
                  <th>Card</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlayers.length === 0 ? (
                  <tr><td colSpan={8} className="text-center text-white/30 py-10">
                    {searchQuery ? 'Sin resultados' : 'Sin jugadores'}
                  </td></tr>
                ) : filteredPlayers.map(p => (
                  <tr key={p.id}>
                    <td className="font-display text-xl text-white/50">{p.number ?? '–'}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        {p.photo && <img src={p.photo} className="w-8 h-8 rounded-full object-cover" alt="" />}
                        <span className="font-medium text-white">{p.name}</span>
                      </div>
                    </td>
                    <td className="text-white/50">{p.team_name ?? '–'}</td>
                    <td><span className="badge badge-news">{p.position ?? '–'}</span></td>
                    <td>
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(n => (
                          <Star key={n} size={12} className={n <= (p.ranking ?? 0) ? 'text-amber-400 fill-amber-400' : 'text-white/10'} />
                        ))}
                      </div>
                    </td>
                    <td className="text-white/50">{p.bat_side}/{p.throw_side}</td>
                    <td>
                      {p.photo_card
                        ? <img src={p.photo_card} className="w-8 h-11 rounded object-cover" alt="card" />
                        : <span className="text-white/20 text-xs">–</span>
                      }
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => setForm(p)} className="p-1.5 text-white/40 hover:text-brand-400 transition-colors">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => { if(confirm('¿Eliminar?')) deleteMut.mutate(p.id) }}
                                className="p-1.5 text-white/40 hover:text-red-400 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {form && <PlayerForm item={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      </AnimatePresence>
    </div>
  )
}
