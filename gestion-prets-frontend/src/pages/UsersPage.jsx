import { useEffect, useState, useCallback } from 'react'
import { usersApi } from '../api'
import { LoadingScreen, Pagination, Modal, EmptyState, ConfirmDialog, ErrorAlert, StatusBadge } from '../components/ui'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'

function UserForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '',
    role: 'employee', status: 'active', ...initial
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const isEdit = !!initial?.id

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">Nom complet *</label>
          <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
        </div>
        <div className="col-span-2">
          <label className="label">Email *</label>
          <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required />
        </div>
        <div>
          <label className="label">{isEdit ? 'Nouveau mot de passe' : 'Mot de passe *'}</label>
          <input type="password" className="input" value={form.password} onChange={e => set('password', e.target.value)} {...(!isEdit && { required: true })} />
        </div>
        <div>
          <label className="label">Confirmer</label>
          <input type="password" className="input" value={form.password_confirmation} onChange={e => set('password_confirmation', e.target.value)} />
        </div>
        <div>
          <label className="label">Rôle *</label>
          <select className="input" value={form.role} onChange={e => set('role', e.target.value)}>
            <option value="employee">Employé</option>
            <option value="admin">Administrateur</option>
          </select>
        </div>
        <div>
          <label className="label">Statut</label>
          <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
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

export default function UsersPage() {
  const [users, setUsers]         = useState([])
  const [meta, setMeta]           = useState(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [page, setPage]           = useState(1)
  const [modal, setModal]         = useState(null)
  const [delTarget, setDelTarget] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async (p = 1) => {
    setLoading(true)
    try {
      const { data } = await usersApi.list({ page: p })
      setUsers(data.data)
      setMeta(data.meta)
      setPage(p)
    } catch { setError('Impossible de charger les utilisateurs.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const handleCreate = async (form) => {
    setSubmitting(true)
    try {
      await usersApi.create(form)
      toast.success('Utilisateur créé !')
      setModal(null)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  const handleUpdate = async (form) => {
    setSubmitting(true)
    try {
      const payload = { ...form }
      if (!payload.password) { delete payload.password; delete payload.password_confirmation }
      await usersApi.update(modal.data.id, payload)
      toast.success('Utilisateur mis à jour !')
      setModal(null)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    setSubmitting(true)
    try {
      await usersApi.delete(delTarget.id)
      toast.success('Utilisateur supprimé !')
      setDelTarget(null)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  const handleToggle = async (user) => {
    try {
      await usersApi.toggleStatus(user.id)
      toast.success(`Compte ${user.status === 'active' ? 'désactivé' : 'activé'}`)
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
  }

  if (loading && !users.length) return <LoadingScreen />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Utilisateurs</h1>
          <p className="text-sm text-gray-500 mt-1">{meta?.total ?? 0} utilisateur(s)</p>
        </div>
        <button onClick={() => setModal({ type: 'create' })} className="btn-primary">
          <Plus className="h-4 w-4" /> Nouvel utilisateur
        </button>
      </div>

      <ErrorAlert message={error} />

      {users.length === 0 && !loading ? (
        <EmptyState icon="👥" title="Aucun utilisateur" />
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Nom</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Email</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Rôle</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Statut</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-medium text-gray-900">{u.name}</td>
                  <td className="px-6 py-4 text-gray-500">{u.email}</td>
                  <td className="px-6 py-4"><StatusBadge type="role" value={u.role} /></td>
                  <td className="px-6 py-4"><StatusBadge type="user" value={u.status} /></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleToggle(u)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition">
                        {u.status === 'active' ? <ToggleRight className="h-4 w-4 text-green-500" /> : <ToggleLeft className="h-4 w-4" />}
                      </button>
                      <button onClick={() => setModal({ type: 'edit', data: u })} className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDelTarget(u)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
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
        <Modal title="Nouvel utilisateur" onClose={() => setModal(null)} size="lg">
          <UserForm onSubmit={handleCreate} loading={submitting} />
        </Modal>
      )}
      {modal?.type === 'edit' && (
        <Modal title="Modifier l'utilisateur" onClose={() => setModal(null)} size="lg">
          <UserForm initial={modal.data} onSubmit={handleUpdate} loading={submitting} />
        </Modal>
      )}
      {delTarget && (
        <ConfirmDialog
          message={`Supprimer l'utilisateur « ${delTarget.name} » ?`}
          onConfirm={handleDelete}
          onCancel={() => setDelTarget(null)}
          loading={submitting}
        />
      )}
    </div>
  )
}