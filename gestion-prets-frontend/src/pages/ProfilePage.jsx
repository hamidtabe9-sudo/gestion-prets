import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { authApi } from '../api'
import { StatusBadge, ErrorAlert } from '../components/ui'
import toast from 'react-hot-toast'
import { User, Lock, Save } from 'lucide-react'

export default function ProfilePage() {
  const { user } = useAuth()
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', password: '', password_confirmation: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = { name: form.name, email: form.email }
      if (form.password) { payload.password = form.password; payload.password_confirmation = form.password_confirmation }
      await authApi.updateProfile(payload)
      toast.success('Profil mis à jour !')
      setForm(f => ({ ...f, password: '', password_confirmation: '' }))
    } catch (e) {
      setError(e.response?.data?.message || 'Une erreur est survenue.')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mon profil</h1>

      <div className="card flex items-center gap-4">
        <div className="bg-primary-100 rounded-full p-4">
          <User className="h-8 w-8 text-primary-600" />
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-900">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <div className="flex gap-2 mt-1">
            <StatusBadge type="role" value={user?.role} />
            <StatusBadge type="user" value={user?.status} />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Save className="h-4 w-4" /> Modifier mes informations
        </h2>

        <ErrorAlert message={error} />

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="label">Nom complet</label>
            <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
          </div>
          <div>
            <label className="label">Adresse email</label>
            <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>

          <hr className="border-gray-100" />

          <p className="text-sm text-gray-500 flex items-center gap-2">
            <Lock className="h-4 w-4" /> Laisser vide pour ne pas changer le mot de passe
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Nouveau mot de passe</label>
              <input type="password" className="input" value={form.password} onChange={e => set('password', e.target.value)} />
            </div>
            <div>
              <label className="label">Confirmer</label>
              <input type="password" className="input" value={form.password_confirmation} onChange={e => set('password_confirmation', e.target.value)} />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Enregistrement...' : 'Mettre à jour'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}