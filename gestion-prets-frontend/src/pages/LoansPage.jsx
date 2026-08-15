import { useEffect, useState, useCallback } from 'react'
import { loansApi, materialsApi, usersApi } from '../api'
import { LoadingScreen, Pagination, Modal, EmptyState, ErrorAlert, StatusBadge } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import toast from 'react-hot-toast'
import { Plus, RotateCcw } from 'lucide-react'

const today = () => new Date().toISOString().split('T')[0]
const inDays = (n) => new Date(Date.now() + n * 86400000).toISOString().split('T')[0]

function LoanForm({ materials, users, isAdmin, currentUserId, onSubmit, loading }) {
  const [form, setForm] = useState({
    material_id: '', user_id: currentUserId,
    loan_date: today(), expected_return_date: inDays(7),
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }} className="space-y-4">
      {isAdmin && (
        <div>
          <label className="label">Employé *</label>
          <select className="input" value={form.user_id} onChange={e => set('user_id', e.target.value)} required>
            <option value="">Choisir un employé...</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
          </select>
        </div>
      )}
      <div>
        <label className="label">Matériel *</label>
        <select className="input" value={form.material_id} onChange={e => set('material_id', e.target.value)} required>
          <option value="">Choisir un matériel...</option>
          {materials.filter(m => m.is_borrowable).map(m => (
            <option key={m.id} value={m.id}>{m.name} — {m.serial_number} (dispo: {m.available_quantity})</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Date d'emprunt *</label>
          <input type="date" className="input" value={form.loan_date} min={today()} onChange={e => set('loan_date', e.target.value)} required />
        </div>
        <div>
          <label className="label">Retour prévu *</label>
          <input type="date" className="input" value={form.expected_return_date} min={form.loan_date} onChange={e => set('expected_return_date', e.target.value)} required />
        </div>
      </div>
      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Enregistrement...' : "Créer l'emprunt"}
        </button>
      </div>
    </form>
  )
}

export default function LoansPage() {
  const { isAdmin, user: currentUser } = useAuth()
  const [loans, setLoans]         = useState([])
  const [materials, setMaterials] = useState([])
  const [users, setUsers]         = useState([])
  const [meta, setMeta]           = useState(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [page, setPage]           = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [showCreate, setShowCreate]     = useState(false)
  const [submitting, setSubmitting]     = useState(false)

  const load = useCallback(async (p = 1, st = statusFilter) => {
    setLoading(true)
    try {
      const params = { page: p, ...(st && { status: st }) }
      const { data } = await loansApi.list(params)
      setLoans(data.data)
      setMeta(data.meta)
      setPage(p)
    } catch { setError('Impossible de charger les emprunts.') }
    finally { setLoading(false) }
  }, [statusFilter])

  useEffect(() => {
    load()
    materialsApi.list({ page: 1 }).then(({ data }) => setMaterials(data.data))
    if (isAdmin) usersApi.list({ page: 1 }).then(({ data }) => setUsers(data.data))
  }, [])

  const handleCreate = async (form) => {
    setSubmitting(true)
    try {
      const payload = isAdmin ? form : { ...form, user_id: undefined }
      await loansApi.create(payload)
      toast.success('Emprunt créé !')
      setShowCreate(false)
      load(page)
      materialsApi.list({ page: 1 }).then(({ data }) => setMaterials(data.data))
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
    finally { setSubmitting(false) }
  }

  const handleReturn = async (loan) => {
    if (!confirm(`Confirmer le retour de « ${loan.material?.name} » ?`)) return
    try {
      await loansApi.return(loan.id)
      toast.success('Retour enregistré !')
      load(page)
    } catch (e) { toast.error(e.response?.data?.message || 'Erreur') }
  }

  if (loading && !loans.length) return <LoadingScreen />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Emprunts</h1>
          <p className="text-sm text-gray-500 mt-1">{meta?.total ?? 0} emprunt(s)</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Nouvel emprunt
        </button>
      </div>

      <div className="flex gap-3">
        {[{ v: '', l: 'Tous' }, { v: 'ongoing', l: 'En cours' }, { v: 'returned', l: 'Retournés' }].map(({ v, l }) => (
          <button key={v} onClick={() => { setStatusFilter(v); load(1, v) }}
            className={`btn ${statusFilter === v ? 'btn-primary' : 'btn-secondary'}`}>{l}</button>
        ))}
      </div>

      <ErrorAlert message={error} />

      {loans.length === 0 && !loading ? (
        <EmptyState icon="📋" title="Aucun emprunt" description="Aucun emprunt ne correspond au filtre sélectionné." />
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Matériel</th>
                {isAdmin && <th className="text-left px-6 py-3 font-medium text-gray-500">Employé</th>}
                <th className="text-left px-6 py-3 font-medium text-gray-500">Emprunté le</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Retour prévu</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Retour effectif</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Statut</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loans.map(loan => (
                <tr key={loan.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{loan.material?.name}</p>
                    <p className="text-xs text-gray-400 font-mono">{loan.material?.serial_number}</p>
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-4">
                      <p className="text-gray-900">{loan.user?.name}</p>
                      <p className="text-xs text-gray-400">{loan.user?.email}</p>
                    </td>
                  )}
                  <td className="px-6 py-4 text-gray-500">{loan.loan_date}</td>
                  <td className="px-6 py-4 text-gray-500">{loan.expected_return_date}</td>
                  <td className="px-6 py-4 text-gray-500">{loan.actual_return_date ?? '—'}</td>
                  <td className="px-6 py-4"><StatusBadge type="loan" value={loan.status} /></td>
                  <td className="px-6 py-4">
                    {loan.status === 'ongoing' && (
                      <button onClick={() => handleReturn(loan)} className="btn-secondary text-xs px-3 py-1.5">
                        <RotateCcw className="h-3 w-3" /> Retour
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-6 pb-4">
            <Pagination meta={meta} onPageChange={p => load(p)} />
          </div>
        </div>
      )}

      {showCreate && (
        <Modal title="Nouvel emprunt" onClose={() => setShowCreate(false)} size="lg">
          <LoanForm
            materials={materials}
            users={users}
            isAdmin={isAdmin}
            currentUserId={currentUser?.id}
            onSubmit={handleCreate}
            loading={submitting}
          />
        </Modal>
      )}
    </div>
  )
}