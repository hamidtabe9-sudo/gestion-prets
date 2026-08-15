import { useEffect, useState, useCallback } from 'react'
import { materialsApi, categoriesApi } from '../api'
import { LoadingScreen, Pagination, Modal, EmptyState, ConfirmDialog, ErrorAlert, StatusBadge } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Search, Filter } from 'lucide-react'

const STATUS_OPTIONS = [
  { value: '', label: 'Tous les états' },
  { value: 'available',      label: 'Disponible' },
  { value: 'maintenance',    label: 'En maintenance' },
  { value: 'out_of_service', label: 'Hors service' },
]

function MaterialForm({ initial, categories, onSubmit, loading }) {
  const [form, setForm] = useState({
    category_id: '', name: '', description: '', serial_number: '',
    available_quantity: 1, status: 'available', ...initial
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">Catégorie *</label>
          <select className="input" value={form.category_id} onChange={e => set('category_id', e.target.value)} required>
            <option value="">Choisir...</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="label">Nom *</label>
          <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
        </div>
        <div className="col-span-2">
          <label className="label">Description</label>
          <textarea className="input resize-none" rows={2} value={form.description} onChange={e => set('description', e.target.value)} />
        </div>
        <div>
          <label className="label">Numéro de série *</label>
          <input className="input" value={form.serial_number} onChange={e => set('serial_number', e.target.value)} required />
        </div>
        <div>
          <label className="label">Quantité disponible *</label>
          <input type="number" min={0} className="input" value={form.available_quantity} onChange={e => set('available_quantity', parseInt(e.target.value))} required />
        </div>
        <div className="col-span-2">
          <label className="label">État *</label>
          <select className="input" value={form.status} onChange={e => set('status', e.target.value)} required>
            {STATUS_OPTIONS.slice(1).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  )
}

export default function MaterialsPage() {
  const { isAdmin }   = useAuth()
  const [materials, setMaterials]   = useState([])
  const [categories, setCategories] = useState([])
  const [meta, setMeta]             = useState(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [page, setPage]             = useState(1)
  const [search, setSearch]         = useState('')
  const [status, setStatus]         = useState('')
  const [modal, setModal]           = useState(null)
  const [delTarget, setDelTarget]   = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async (p = 1, s = search, st = status) => {
    setLoading(true)
    try {
      const params = { page: p, ...(s && { search: s }), ...(st && { status: st }) }
      const { data } = await materialsApi.list(params)
      setMaterials(data.data)
      setMeta(data.meta)
      setPage(p)
    } catch { setError('Impossible de charger les matériels.') }
    finally { setLoading(false) }
  }, [search, status])

  useEffect(() => {
    load()
    categoriesApi.list({ page: 1 }).then(({ data }) => setCategories(data.data))
  }, [])

  const handleCreate = async (form) => {
    setSubmitting(true)
    try {
      await materialsApi.create(form)
      toast.success('Matériel créé !')
      setModal(null)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  const handleUpdate = async (form) => {
    setSubmitting(true)
    try {
      await materialsApi.update(modal.data.id, form)
      toast.success('Matériel mis à jour !')
      setModal(null)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    setSubmitting(true)
    try {
      await materialsApi.delete(delTarget.id)
      toast.success('Matériel supprimé !')
      setDelTarget(null)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  if (loading && !materials.length) return <LoadingScreen />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Matériels</h1>
          <p className="text-sm text-gray-500 mt-1">{meta?.total ?? 0} matériel(s)</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ type: 'create' })} className="btn-primary">
            <Plus className="h-4 w-4" /> Nouveau matériel
          </button>
        )}
      </div>

      <form onSubmit={e => { e.preventDefault(); load(1, search, status) }} className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input className="input pl-9" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-auto" value={status} onChange={e => { setStatus(e.target.value); load(1, search, e.target.value) }}>
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button type="submit" className="btn-secondary"><Filter className="h-4 w-4" /> Filtrer</button>
      </form>

      <ErrorAlert message={error} />

      {materials.length === 0 && !loading ? (
        <EmptyState icon="💻" title="Aucun matériel" description="Aucun matériel ne correspond à votre recherche." />
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Nom</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Catégorie</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">N° série</th>
                <th className="text-center px-6 py-3 font-medium text-gray-500">Qté</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">État</th>
                {isAdmin && <th className="px-6 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {materials.map(m => (
                <tr key={m.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-medium text-gray-900">{m.name}</td>
                  <td className="px-6 py-4 text-gray-500">{m.category?.name ?? '—'}</td>
                  <td className="px-6 py-4 font-mono text-xs text-gray-500">{m.serial_number}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`badge ${m.available_quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {m.available_quantity}
                    </span>
                  </td>
                  <td className="px-6 py-4"><StatusBadge type="material" value={m.status} /></td>
                  {isAdmin && (
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setModal({ type: 'edit', data: m })} className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => setDelTarget(m)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-6 pb-4">
            <Pagination meta={meta} onPageChange={p => load(p)} />
          </div>
        </div>
      )}

      {modal?.type === 'create' && (
        <Modal title="Nouveau matériel" onClose={() => setModal(null)} size="lg">
          <MaterialForm categories={categories} onSubmit={handleCreate} loading={submitting} />
        </Modal>
      )}
      {modal?.type === 'edit' && (
        <Modal title="Modifier le matériel" onClose={() => setModal(null)} size="lg">
          <MaterialForm initial={{ ...modal.data, category_id: modal.data.category?.id }} categories={categories} onSubmit={handleUpdate} loading={submitting} />
        </Modal>
      )}
      {delTarget && (
        <ConfirmDialog
          message={`Supprimer « ${delTarget.name} » ?`}
          onConfirm={handleDelete}
          onCancel={() => setDelTarget(null)}
          loading={submitting}
        />
      )}
    </div>
  )
}