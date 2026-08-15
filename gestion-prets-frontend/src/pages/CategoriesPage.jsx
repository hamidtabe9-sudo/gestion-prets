import { useEffect, useState, useCallback } from 'react'
import { categoriesApi } from '../api'
import { LoadingScreen, Pagination, Modal, EmptyState, ConfirmDialog, ErrorAlert } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Tag } from 'lucide-react'

function CategoryForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState({ name: '', description: '', ...initial })
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }} className="space-y-4">
      <div>
        <label className="label">Nom *</label>
        <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input resize-none" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </form>
  )
}

export default function CategoriesPage() {
  const { isAdmin } = useAuth()
  const [categories, setCategories] = useState([])
  const [meta, setMeta]             = useState(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [page, setPage]             = useState(1)
  const [modal, setModal]           = useState(null)
  const [delTarget, setDelTarget]   = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async (p = 1) => {
    setLoading(true)
    try {
      const { data } = await categoriesApi.list({ page: p })
      setCategories(data.data)
      setMeta(data.meta)
      setPage(p)
    } catch { setError('Impossible de charger les catégories.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const handleCreate = async (form) => {
    setSubmitting(true)
    try {
      await categoriesApi.create(form)
      toast.success('Catégorie créée !')
      setModal(null)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  const handleUpdate = async (form) => {
    setSubmitting(true)
    try {
      await categoriesApi.update(modal.data.id, form)
      toast.success('Catégorie mise à jour !')
      setModal(null)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    setSubmitting(true)
    try {
      await categoriesApi.delete(delTarget.id)
      toast.success('Catégorie supprimée !')
      setDelTarget(null)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  if (loading && !categories.length) return <LoadingScreen />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catégories</h1>
          <p className="text-sm text-gray-500 mt-1">{meta?.total ?? 0} catégorie(s)</p>
        </div>
        {isAdmin && (
          <button onClick={() => setModal({ type: 'create' })} className="btn-primary">
            <Plus className="h-4 w-4" /> Nouvelle catégorie
          </button>
        )}
      </div>

      <ErrorAlert message={error} />

      {categories.length === 0 && !loading ? (
        <EmptyState icon="🏷️" title="Aucune catégorie" description="Commencez par créer une catégorie."
          action={isAdmin && <button onClick={() => setModal({ type: 'create' })} className="btn-primary">Créer</button>} />
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Nom</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Description</th>
                <th className="text-right px-6 py-3 font-medium text-gray-500">Matériels</th>
                {isAdmin && <th className="px-6 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.map(cat => (
                <tr key={cat.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-primary-500" />
                      <span className="font-medium text-gray-900">{cat.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 max-w-xs truncate">{cat.description || '—'}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="badge bg-gray-100 text-gray-600">{cat.materials_count ?? 0}</span>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setModal({ type: 'edit', data: cat })} className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => setDelTarget(cat)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition">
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
            <Pagination meta={meta} onPageChange={load} />
          </div>
        </div>
      )}

      {modal?.type === 'create' && (
        <Modal title="Nouvelle catégorie" onClose={() => setModal(null)}>
          <CategoryForm onSubmit={handleCreate} loading={submitting} />
        </Modal>
      )}
      {modal?.type === 'edit' && (
        <Modal title="Modifier la catégorie" onClose={() => setModal(null)}>
          <CategoryForm initial={modal.data} onSubmit={handleUpdate} loading={submitting} />
        </Modal>
      )}
      {delTarget && (
        <ConfirmDialog
          message={`Supprimer la catégorie « ${delTarget.name} » ?`}
          onConfirm={handleDelete}
          onCancel={() => setDelTarget(null)}
          loading={submitting}
        />
      )}
    </div>
  )
}