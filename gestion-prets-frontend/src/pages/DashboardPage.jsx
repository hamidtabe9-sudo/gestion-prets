import { useEffect, useState } from 'react'
import { dashboardApi } from '../api'
import { LoadingScreen, ErrorAlert } from '../components/ui'
import { Users, Tag, Monitor, ClipboardList, CheckCircle, AlertTriangle, XCircle, Clock } from 'lucide-react'

function StatCard({ label, value, icon: Icon, color }) {
  const colors = {
    indigo:  'bg-indigo-50  text-indigo-600  border-indigo-100',
    green:   'bg-green-50   text-green-600   border-green-100',
    yellow:  'bg-yellow-50  text-yellow-600  border-yellow-100',
    red:     'bg-red-50     text-red-600     border-red-100',
    blue:    'bg-blue-50    text-blue-600    border-blue-100',
    gray:    'bg-gray-50    text-gray-600    border-gray-100',
    purple:  'bg-purple-50  text-purple-600  border-purple-100',
  }
  return (
    <div className="card flex items-center gap-4">
      <div className={`rounded-xl p-3 border ${colors[color]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    dashboardApi.stats()
      .then(({ data }) => setStats(data.data))
      .catch(() => setError('Impossible de charger les statistiques.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingScreen />
  if (error)   return <div className="p-6"><ErrorAlert message={error} /></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-sm text-gray-500 mt-1">Vue d'ensemble de l'activité</p>
      </div>

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Utilisateurs</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Total utilisateurs" value={stats.users.total}    icon={Users}       color="indigo" />
          <StatCard label="Actifs"             value={stats.users.active}   icon={CheckCircle} color="green"  />
          <StatCard label="Inactifs"           value={stats.users.inactive} icon={XCircle}     color="red"    />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Catégories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Total catégories" value={stats.categories.total} icon={Tag} color="purple" />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Matériels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total matériels"  value={stats.materials.total}         icon={Monitor}       color="blue"   />
          <StatCard label="Disponibles"      value={stats.materials.available}      icon={CheckCircle}   color="green"  />
          <StatCard label="En maintenance"   value={stats.materials.maintenance}    icon={AlertTriangle} color="yellow" />
          <StatCard label="Hors service"     value={stats.materials.out_of_service} icon={XCircle}       color="red"    />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Emprunts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Total emprunts" value={stats.loans.total}    icon={ClipboardList} color="indigo" />
          <StatCard label="En cours"       value={stats.loans.ongoing}  icon={Clock}         color="yellow" />
          <StatCard label="Retournés"      value={stats.loans.returned} icon={CheckCircle}   color="green"  />
        </div>
      </section>
    </div>
  )
}