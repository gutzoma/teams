import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Calendar, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'
import { getEvents, createEvent, updateEvent, deleteEvent, getTeams } from '../api/api'

function EventForm({ item, onClose }) {
  const qc = useQueryClient()
  const isEdit = !!item

  const { data: teamsData } = useQuery({ queryKey: ['teams-home'], queryFn: getTeams })
  const teams = teamsData?.data ?? []

  const { register, handleSubmit } = useForm({
    defaultValues: {
      title:        item?.title        ?? '',
      description:  item?.description  ?? '',
      event_date:   item?.event_date?.slice(0, 16) ?? '',
      location:     item?.location     ?? '',
      home_team_id: item?.home_team_id ?? '',
      away_team_id: item?.away_team_id ?? '',
      event_type:   item?.event_type   ?? 'juego',
      active:       item?.active       ?? 1,
    },
  })

  const mutation = useMutation({
    mutationFn: (d) => isEdit ? updateEvent(item.id, d) : createEvent(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['events-home'] })
      qc.invalidateQueries({ queryKey: ['admin-events'] })
      toast.success(isEdit ? 'Evento actualizado' : 'Evento creado')
      onClose()
    },
    onError: (e) => toast.error(e?.message ?? 'Error'),
  })

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card p-6 w-full max-w-lg"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">{isEdit ? 'Editar Evento' : 'Nuevo Evento'}</h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <div>
            <label className="form-label">Título *</label>
            <input type="text" className="form-input" {...register('title', { required: true })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Fecha y Hora *</label>
              <input type="datetime-local" className="form-input" {...register('event_date', { required: true })} />
            </div>
            <div>
              <label className="form-label">Tipo</label>
              <select className="form-select" {...register('event_type')}>
                <option value="juego">Juego</option>
                <option value="campeonato">Campeonato</option>
                <option value="allstar">All-Star</option>
                <option value="otro">Otro</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Lugar</label>
            <input type="text" className="form-input" placeholder="Estadio, Ciudad..." {...register('location')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Equipo Local</label>
              <select className="form-select" {...register('home_team_id')}>
                <option value="">Sin equipo</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Equipo Visitante</label>
              <select className="form-select" {...register('away_team_id')}>
                <option value="">Sin equipo</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Descripción</label>
            <textarea rows={3} className="form-input resize-none" {...register('description')} />
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" {...register('active')} defaultChecked id="active" />
            <label htmlFor="active" className="text-white/70 text-sm cursor-pointer">Evento activo</label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-50">
              {mutation.isPending ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear Evento')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function EventManager() {
  const qc = useQueryClient()
  const [form, setForm] = useState(null)

  const { data, isLoading } = useQuery({ queryKey: ['admin-events'], queryFn: () => getEvents({}) })
  const events = data?.data ?? []

  const deleteMut = useMutation({
    mutationFn: deleteEvent,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-events'] }); toast.success('Evento eliminado') },
    onError: () => toast.error('Error'),
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Eventos</h1>
        <button onClick={() => setForm('new')} className="btn-primary text-sm">
          <Plus size={16} /> Nuevo Evento
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><div className="spinner" /></div>
      ) : (
        <div className="flex flex-col gap-3">
          {events.length === 0 ? (
            <p className="text-white/30 text-center py-16">No hay eventos registrados</p>
          ) : events.map((ev, i) => {
            const date = new Date(ev.event_date)
            return (
              <motion.div
                key={ev.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass-card p-4 flex items-center gap-4"
              >
                <div className="text-center min-w-[50px]">
                  <p className="text-white/30 text-xs">{date.toLocaleDateString('es',{month:'short'}).toUpperCase()}</p>
                  <p className="font-display text-3xl text-white leading-none">{date.getDate()}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate">{ev.title}</p>
                  <div className="flex items-center gap-3 text-xs text-white/40 mt-1">
                    <span className="flex items-center gap-1"><Calendar size={11} />{date.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'})}</span>
                    {ev.location && <span className="flex items-center gap-1"><MapPin size={11} />{ev.location}</span>}
                    {ev.home_team_name && <span>{ev.home_team_name} vs {ev.away_team_name}</span>}
                  </div>
                </div>
                <span className={`badge flex-shrink-0 ${ev.active ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-white/10 text-white/30 border-white/10'}`}>
                  {ev.event_type}
                </span>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => setForm(ev)} className="p-1.5 text-white/40 hover:text-brand-400 transition-colors">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => { if(confirm('¿Eliminar?')) deleteMut.mutate(ev.id) }}
                          className="p-1.5 text-white/40 hover:text-red-400 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      <AnimatePresence>
        {form && <EventForm item={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      </AnimatePresence>
    </div>
  )
}
