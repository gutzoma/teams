import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Upload, FileText, CheckCircle, Clock, AlertTriangle, Link2 } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  getEncounters, createEncounter, updateEncounter, deleteEncounter,
  importEncounterCsv, getTeams,
} from '../api/api'

const STATUS_LABELS = { scheduled: 'Programado', completed: 'Completado', postponed: 'Pospuesto' }
const STATUS_COLORS = {
  scheduled:  'text-brand-400 bg-brand-400/10',
  completed:  'text-green-400 bg-green-400/10',
  postponed:  'text-amber-400 bg-amber-400/10',
}
const STATUS_ICONS = { scheduled: Clock, completed: CheckCircle, postponed: AlertTriangle }

function EncounterForm({ item, teams, onClose }) {
  const qc = useQueryClient()
  const isEdit = !!item

  const { register, handleSubmit, watch } = useForm({
    defaultValues: {
      home_team_id:   item?.home_team_id   ?? '',
      away_team_id:   item?.away_team_id   ?? '',
      home_team_name: item?.home_team_name  ?? '',
      away_team_name: item?.away_team_name  ?? '',
      division:       item?.division        ?? '',
      field:          item?.field           ?? '',
      field_map_url:  item?.field_map_url   ?? '',
      game_date:      item?.game_date ? item.game_date.slice(0, 16) : '',
      home_score:     item?.home_score     ?? '',
      away_score:     item?.away_score     ?? '',
      status:         item?.status         ?? 'scheduled',
      notes:          item?.notes          ?? '',
    },
  })

  const status = watch('status')

  const mutation = useMutation({
    mutationFn: (d) => {
      const body = {
        ...d,
        home_team_id: d.home_team_id || null,
        away_team_id: d.away_team_id || null,
        home_score:   d.home_score !== '' ? parseInt(d.home_score) : null,
        away_score:   d.away_score !== '' ? parseInt(d.away_score) : null,
      }
      return isEdit ? updateEncounter(item.id, body) : createEncounter(body)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-encounters'] })
      qc.invalidateQueries({ queryKey: ['encounters-public'] })
      toast.success(isEdit ? 'Encuentro actualizado' : 'Encuentro creado')
      onClose()
    },
    onError: (e) => toast.error(e?.message ?? 'Error'),
  })

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card p-6 w-full max-w-2xl my-8"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">{isEdit ? 'Editar Encuentro' : 'Nuevo Encuentro'}</h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          {/* Teams */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Equipo Local</label>
              <select className="form-select mb-1" {...register('home_team_id')}>
                <option value="">Seleccionar...</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <input type="text" className="form-input text-sm" placeholder="O escribir nombre..." {...register('home_team_name')} />
            </div>
            <div>
              <label className="form-label">Equipo Visitante</label>
              <select className="form-select mb-1" {...register('away_team_id')}>
                <option value="">Seleccionar...</option>
                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <input type="text" className="form-input text-sm" placeholder="O escribir nombre..." {...register('away_team_name')} />
            </div>
          </div>

          {/* Date + Division */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Fecha y Hora *</label>
              <input type="datetime-local" className="form-input" {...register('game_date', { required: true })} />
            </div>
            <div>
              <label className="form-label">División</label>
              <input type="text" className="form-input" placeholder="AL East..." {...register('division')} />
            </div>
          </div>

          {/* Field + Map URL */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Campo / Estadio</label>
              <input type="text" className="form-input" placeholder="Yankee Stadium..." {...register('field')} />
            </div>
            <div>
              <label className="form-label">URL de Ubicación (Google Maps)</label>
              <div className="flex items-center gap-2">
                <Link2 size={15} className="text-white/30 flex-shrink-0" />
                <input type="url" className="form-input" placeholder="https://maps.google.com/..." {...register('field_map_url')} />
              </div>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="form-label">Estado</label>
            <div className="flex gap-2">
              {Object.entries(STATUS_LABELS).map(([val, label]) => {
                const Icon = STATUS_ICONS[val]
                return (
                  <label key={val} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl border cursor-pointer text-sm font-medium transition-all ${
                    status === val
                      ? `${STATUS_COLORS[val]} border-current`
                      : 'text-white/30 border-white/10 hover:border-white/20'
                  }`}>
                    <input type="radio" value={val} className="hidden" {...register('status')} />
                    <Icon size={14} />
                    {label}
                  </label>
                )
              })}
            </div>
          </div>

          {/* Scores — only when completed or for entering results */}
          <div className="grid grid-cols-3 gap-4 items-end">
            <div>
              <label className="form-label">Marcador Local</label>
              <input type="number" min="0" className="form-input text-center text-2xl font-display" {...register('home_score')} />
            </div>
            <div className="text-center pb-2">
              <span className="text-white/30 font-display text-2xl">VS</span>
            </div>
            <div>
              <label className="form-label">Marcador Visitante</label>
              <input type="number" min="0" className="form-input text-center text-2xl font-display" {...register('away_score')} />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="form-label">Notas</label>
            <textarea rows={2} className="form-input resize-none" placeholder="Ej: Pospuesto por lluvia..." {...register('notes')} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-50">
              {mutation.isPending ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear Encuentro')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function CsvImport({ onClose }) {
  const qc    = useQueryClient()
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)

  const mutation = useMutation({
    mutationFn: importEncounterCsv,
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['admin-encounters'] })
      qc.invalidateQueries({ queryKey: ['encounters-public'] })
      setResult(res.data)
      toast.success(`${res.data.inserted} encuentros importados`)
    },
    onError: (e) => toast.error(e?.message ?? 'Error al importar'),
  })

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card p-6 w-full max-w-xl my-8"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><FileText size={20} /> Importar CSV</h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white"><X size={20} /></button>
        </div>

        {/* Format guide */}
        <div className="bg-white/5 rounded-xl p-4 mb-5 text-xs font-mono text-white/50 overflow-x-auto">
          <p className="text-white/30 mb-1 font-sans font-medium">Columnas (field_map_url opcional):</p>
          <p>division, home_team, away_team, field, game_date, field_map_url</p>
          <p className="mt-1 text-white/30">Ejemplo:</p>
          <p>AL East, New York Yankees, Boston Red Sox, Yankee Stadium, 2025-04-20 19:05, https://maps.google.com/...</p>
        </div>

        {!result ? (
          <>
            <label className="block w-full border-2 border-dashed border-white/20 rounded-xl p-8 text-center cursor-pointer hover:border-brand-500/50 transition-colors">
              <Upload size={32} className="mx-auto mb-3 text-white/30" />
              <p className="text-white/50 text-sm mb-1">{file ? file.name : 'Haz clic para seleccionar archivo CSV'}</p>
              <p className="text-white/30 text-xs">Solo archivos .csv</p>
              <input type="file" accept=".csv" className="hidden" onChange={e => setFile(e.target.files?.[0] ?? null)} />
            </label>
            <div className="flex justify-end gap-3 mt-4">
              <button onClick={onClose} className="btn-outline">Cancelar</button>
              <button
                disabled={!file || mutation.isPending}
                onClick={() => mutation.mutate(file)}
                className="btn-primary disabled:opacity-50"
              >
                {mutation.isPending ? 'Importando...' : 'Importar'}
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 bg-green-500/10 rounded-xl border border-green-500/20">
              <CheckCircle size={20} className="text-green-400" />
              <p className="text-green-300 font-medium">{result.inserted} encuentros importados correctamente</p>
            </div>
            {result.errors?.length > 0 && (
              <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/20">
                <p className="text-red-400 text-sm font-medium mb-2">{result.errors.length} errores:</p>
                <ul className="space-y-1">
                  {result.errors.map((e, i) => <li key={i} className="text-red-300/70 text-xs">{e}</li>)}
                </ul>
              </div>
            )}
            <button onClick={onClose} className="btn-primary w-full">Cerrar</button>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default function EncounterManager() {
  const qc = useQueryClient()
  const [form,      setForm]      = useState(null)
  const [showCsv,   setShowCsv]   = useState(false)
  const [weekFilter, setWeekFilter] = useState('current')

  const { data: teamsData } = useQuery({ queryKey: ['teams-home'], queryFn: getTeams })
  const teams = teamsData?.data ?? []

  const { data, isLoading } = useQuery({
    queryKey: ['admin-encounters', weekFilter],
    queryFn: () => getEncounters({ week: weekFilter }),
  })

  const grouped = data?.data?.grouped ?? {}
  const total   = data?.data?.total ?? 0

  const deleteMut = useMutation({
    mutationFn: deleteEncounter,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-encounters'] }); toast.success('Eliminado') },
    onError: () => toast.error('Error al eliminar'),
  })

  const formatDate = (d) => new Date(d).toLocaleString('es', {
    weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-white">Encuentros</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowCsv(true)} className="btn-outline text-sm">
            <FileText size={15} /> Importar CSV
          </button>
          <button onClick={() => setForm('new')} className="btn-primary text-sm">
            <Plus size={16} /> Nuevo
          </button>
        </div>
      </div>

      {/* Week filter */}
      <div className="flex gap-2 mb-6">
        {[['current','Esta semana'],['all','Todos']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setWeekFilter(val)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              weekFilter === val ? 'bg-brand-600 text-white' : 'bg-white/5 text-white/40 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><div className="spinner" /></div>
      ) : total === 0 ? (
        <div className="glass-card p-16 text-center text-white/30">
          <p className="text-4xl mb-3">⚾</p>
          <p>No hay encuentros{weekFilter === 'current' ? ' esta semana' : ''}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([division, encounters]) => (
            <div key={division}>
              <h2 className="text-sm font-semibold text-brand-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <div className="h-px flex-1 bg-brand-400/20" />
                {division}
                <div className="h-px flex-1 bg-brand-400/20" />
              </h2>
              <div className="glass-card overflow-hidden">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Local</th>
                      <th className="text-center">Marcador</th>
                      <th>Visitante</th>
                      <th>Campo</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {encounters.map(enc => {
                      const Icon = STATUS_ICONS[enc.status]
                      return (
                        <tr key={enc.id}>
                          <td className="text-white/50 text-xs whitespace-nowrap">{formatDate(enc.game_date)}</td>
                          <td>
                            <div className="flex items-center gap-2">
                              {enc.home_logo && <img src={enc.home_logo} className="w-6 h-6 object-contain" alt="" />}
                              <span className="text-white font-medium">{enc.home_display}</span>
                            </div>
                          </td>
                          <td className="text-center">
                            {enc.home_score !== null && enc.away_score !== null
                              ? <span className="font-display text-xl text-white">{enc.home_score} – {enc.away_score}</span>
                              : <span className="text-white/20">–</span>
                            }
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              {enc.away_logo && <img src={enc.away_logo} className="w-6 h-6 object-contain" alt="" />}
                              <span className="text-white font-medium">{enc.away_display}</span>
                            </div>
                          </td>
                          <td className="text-white/40 text-sm">{enc.field ?? '–'}</td>
                          <td>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[enc.status]}`}>
                              <Icon size={11} />
                              {STATUS_LABELS[enc.status]}
                            </span>
                          </td>
                          <td>
                            <div className="flex gap-1">
                              <button onClick={() => setForm(enc)} className="p-1.5 text-white/40 hover:text-brand-400 transition-colors">
                                <Pencil size={14} />
                              </button>
                              <button onClick={() => { if (confirm('¿Eliminar?')) deleteMut.mutate(enc.id) }}
                                      className="p-1.5 text-white/40 hover:text-red-400 transition-colors">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {form && (
          <EncounterForm
            item={form === 'new' ? null : form}
            teams={teams}
            onClose={() => setForm(null)}
          />
        )}
        {showCsv && <CsvImport onClose={() => setShowCsv(false)} />}
      </AnimatePresence>
    </div>
  )
}
