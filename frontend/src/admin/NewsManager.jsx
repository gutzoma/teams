import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Upload, Eye, Bold, Italic, List } from 'lucide-react'
import toast from 'react-hot-toast'
import { getNews, createNews, updateNews, deleteNews, uploadFile } from '../api/api'

const CATS = ['noticias', 'analisis', 'historia', 'prospectos', 'juegos']

// Minimal toolbar buttons that insert HTML into a textarea
function ContentEditor({ value, onChange }) {
  const ref = useState(null)
  const textareaRef = { current: null }

  const wrap = (before, after = before) => {
    const el = textareaRef.current
    if (!el) return
    const start = el.selectionStart
    const end   = el.selectionEnd
    const sel   = value.slice(start, end)
    const next  = value.slice(0, start) + before + sel + after + value.slice(end)
    onChange(next)
  }

  const tools = [
    { label: 'B',  title: 'Negrita',   action: () => wrap('<strong>', '</strong>') },
    { label: 'I',  title: 'Cursiva',   action: () => wrap('<em>', '</em>') },
    { label: 'H2', title: 'Título',    action: () => wrap('<h2>', '</h2>') },
    { label: 'H3', title: 'Subtítulo', action: () => wrap('<h3>', '</h3>') },
    { label: 'P',  title: 'Párrafo',   action: () => wrap('<p>', '</p>') },
    { label: 'UL', title: 'Lista',     action: () => wrap('<ul>\n  <li>', '</li>\n</ul>') },
    { label: 'LI', title: 'Item',      action: () => wrap('<li>', '</li>') },
    { label: 'A',  title: 'Enlace',    action: () => wrap('<a href="">', '</a>') },
  ]

  return (
    <div className="border border-white/10 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 p-2 bg-white/5 border-b border-white/10">
        {tools.map(t => (
          <button
            key={t.label}
            type="button"
            title={t.title}
            onClick={t.action}
            className="px-2.5 py-1 text-xs font-mono text-white/60 hover:text-white
                       hover:bg-white/10 rounded transition-colors"
          >
            {t.label}
          </button>
        ))}
      </div>
      {/* Editor tabs */}
      <div className="relative">
        <textarea
          ref={(el) => { textareaRef.current = el }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={12}
          className="w-full bg-white/3 px-4 py-3 text-editor-custom text-sm font-mono
                     placeholder:text-white/20 focus:outline-none resize-y"
          placeholder="<p>Escribe el contenido en HTML...</p>"
        />
      </div>
      {/* Preview */}
      {value && (
        <details className="border-t border-white/10">
          <summary className="px-3 py-2 text-xs text-white/30 cursor-pointer hover:text-white/50 select-none">
            Vista previa
          </summary>
          <div
            className="p-4 prose prose-invert prose-sm max-w-none text-white/70
                       prose-headings:text-white prose-a:text-blue-400"
            dangerouslySetInnerHTML={{ __html: value }}
          />
        </details>
      )}
    </div>
  )
}

function NewsForm({ item, onClose }) {
  const qc     = useQueryClient()
  const isEdit = !!item
  const [uploading, setUploading] = useState(false)
  const [content, setContent]     = useState(item?.content ?? '')

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      title:     item?.title     ?? '',
      excerpt:   item?.excerpt   ?? '',
      category:  item?.category  ?? 'noticias',
      image:     item?.image     ?? '',
      published: !!item?.published,
      featured:  !!item?.featured,
    },
  })

  const imageUrl = watch('image')

  const mutation = useMutation({
    mutationFn: (data) => isEdit ? updateNews(item.id, data) : createNews(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['news-home'] })
      qc.invalidateQueries({ queryKey: ['admin-news'] })
      toast.success(isEdit ? 'Noticia actualizada' : 'Noticia creada')
      onClose()
    },
    onError: (e) => toast.error(e?.message ?? 'Error al guardar'),
  })

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadFile(file)
      setValue('image', res.data.url)
      toast.success('Imagen subida')
    } catch {
      toast.error('Error al subir imagen')
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = (data) => {
    mutation.mutate({
      ...data,
      content,
      published: data.published ? 1 : 0,
      featured:  data.featured  ? 1 : 0,
    })
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card p-6 w-full max-w-3xl my-8"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{isEdit ? 'Editar Noticia' : 'Nueva Noticia'}</h2>
          <button onClick={onClose} className="p-2 text-white/50 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="form-label">Título *</label>
            <input
              type="text"
              className="form-input"
              placeholder="Título de la noticia..."
              {...register('title', { required: 'Requerido' })}
            />
            {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Categoría</label>
              <select className="form-select" {...register('category')}>
                {CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex gap-4 items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('published')} />
                <span className="text-white/70 text-sm flex items-center gap-1">
                  <Eye size={14} /> Publicar
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('featured')} />
                <span className="text-white/70 text-sm">⭐ Destacar</span>
              </label>
            </div>
          </div>

          <div>
            <label className="form-label">Extracto</label>
            <textarea
              rows={2}
              className="form-input resize-none"
              placeholder="Breve descripción..."
              {...register('excerpt')}
            />
          </div>

          <div>
            <label className="form-label">Imagen</label>
            <div className="flex gap-3">
              <input
                type="text"
                className="form-input"
                placeholder="URL de la imagen..."
                {...register('image')}
              />
              <label className="btn-outline cursor-pointer flex-shrink-0 text-sm">
                <Upload size={16} />
                {uploading ? 'Subiendo...' : 'Subir'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                  disabled={uploading}
                />
              </label>
            </div>
            {imageUrl && (
              <img src={imageUrl} alt="Preview" className="mt-3 h-32 rounded-lg object-cover" />
            )}
          </div>

          <div>
            <label className="form-label">Contenido (HTML)</label>
            <ContentEditor value={content} onChange={setContent} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline">Cancelar</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-50">
              {mutation.isPending ? 'Guardando...' : (isEdit ? 'Actualizar' : 'Crear Noticia')}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default function NewsManager() {
  const qc = useQueryClient()
  const [form,   setForm]   = useState(null)
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-news'],
    queryFn:  () => getNews({ limit: 100 }),
  })

  const news = (data?.data?.items ?? []).filter(n =>
    !search || n.title.toLowerCase().includes(search.toLowerCase())
  )

  const deleteMut = useMutation({
    mutationFn: deleteNews,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-news'] })
      toast.success('Noticia eliminada')
    },
    onError: () => toast.error('Error al eliminar'),
  })

  const handleDelete = (id, title) => {
    if (!confirm(`¿Eliminar "${title}"?`)) return
    deleteMut.mutate(id)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Noticias</h1>
        <button onClick={() => setForm('new')} className="btn-primary text-sm">
          <Plus size={16} /> Nueva Noticia
        </button>
      </div>

      <div className="glass-card p-6">
        <input
          type="text"
          placeholder="Buscar noticias..."
          className="form-input mb-5 max-w-sm"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {isLoading ? (
          <div className="flex justify-center py-16"><div className="spinner" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                  <th>Destacado</th>
                  <th>Vistas</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {news.length === 0 ? (
                  <tr><td colSpan={7} className="text-center text-white/30 py-10">Sin resultados</td></tr>
                ) : news.map(n => (
                  <tr key={n.id}>
                    <td className="max-w-[200px]">
                      <p className="font-medium text-white truncate">{n.title}</p>
                    </td>
                    <td><span className="badge badge-news">{n.category}</span></td>
                    <td>
                      <span className={`badge ${n.published
                        ? 'bg-green-500/20 text-green-400 border-green-500/30'
                        : 'bg-white/10 text-white/30 border-white/10'}`}>
                        {n.published ? '✓ Publicado' : 'Borrador'}
                      </span>
                    </td>
                    <td>{n.featured
                      ? <span className="text-amber-400">⭐</span>
                      : <span className="text-white/20">—</span>}
                    </td>
                    <td className="text-white/50">{n.views}</td>
                    <td className="text-white/40 text-xs">
                      {new Date(n.created_at).toLocaleDateString('es')}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setForm(n)}
                          className="p-1.5 text-white/40 hover:text-brand-400 transition-colors"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(n.id, n.title)}
                          className="p-1.5 text-white/40 hover:text-red-400 transition-colors"
                        >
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
        {form && (
          <NewsForm
            item={form === 'new' ? null : form}
            onClose={() => setForm(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
