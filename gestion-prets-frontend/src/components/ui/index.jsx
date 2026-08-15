// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md' }) {
  const s = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }[size]
  return (
    <div className={`${s} animate-spin rounded-full border-2 border-gray-300 border-t-primary-600`} />
  )
}

export function LoadingScreen() {
  return (
    <div className="flex h-full items-center justify-center py-20">
      <Spinner size="lg" />
    </div>
  )
}

// ── Pagination ────────────────────────────────────────────────────────────────
export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null

  return (
    <div className="flex items-center justify-between border-t border-gray-200 pt-4 mt-4">
      <p className="text-sm text-gray-500">
        Page {meta.current_page} / {meta.last_page} — {meta.total} résultat(s)
      </p>
      <div className="flex gap-1">
        <button
          onClick={() => onPageChange(meta.current_page - 1)}
          disabled={meta.current_page === 1}
          className="btn-secondary px-3 py-1 text-xs disabled:opacity-40"
        >
          ← Précédent
        </button>
        {Array.from({ length: meta.last_page }, (_, i) => i + 1)
          .filter(p => Math.abs(p - meta.current_page) <= 2)
          .map(page => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                page === meta.current_page
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {page}
            </button>
          ))
        }
        <button
          onClick={() => onPageChange(meta.current_page + 1)}
          disabled={meta.current_page === meta.last_page}
          className="btn-secondary px-3 py-1 text-xs disabled:opacity-40"
        >
          Suivant →
        </button>
      </div>
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ title, children, onClose, size = 'md' }) {
  const maxW = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl' }[size]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-xl w-full ${maxW} mx-4 max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl font-light">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

// ── Badge statut ──────────────────────────────────────────────────────────────
export function StatusBadge({ value, type }) {
  const configs = {
    material: {
      available:      { label: 'Disponible',   cls: 'bg-green-100 text-green-700' },
      maintenance:    { label: 'Maintenance',  cls: 'bg-yellow-100 text-yellow-700' },
      out_of_service: { label: 'Hors service', cls: 'bg-red-100 text-red-700' },
    },
    loan: {
      ongoing:  { label: 'En cours',  cls: 'bg-blue-100 text-blue-700' },
      returned: { label: 'Retourné',  cls: 'bg-gray-100 text-gray-600' },
    },
    user: {
      active:   { label: 'Actif',    cls: 'bg-green-100 text-green-700' },
      inactive: { label: 'Inactif',  cls: 'bg-red-100 text-red-700' },
    },
    role: {
      admin:    { label: 'Admin',    cls: 'bg-purple-100 text-purple-700' },
      employee: { label: 'Employé',  cls: 'bg-blue-100 text-blue-700' },
    },
  }

  const config = configs[type]?.[value] || { label: value, cls: 'bg-gray-100 text-gray-600' }
  return <span className={`badge ${config.cls}`}>{config.label}</span>
}

// ── EmptyState ────────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <span className="text-5xl mb-4">{icon}</span>
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 mb-4">{description}</p>}
      {action}
    </div>
  )
}

// ── ErrorAlert ────────────────────────────────────────────────────────────────
export function ErrorAlert({ message }) {
  if (!message) return null
  return (
    <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
      ⚠️ {message}
    </div>
  )
}

// ── ConfirmDialog ─────────────────────────────────────────────────────────────
export function ConfirmDialog({ message, onConfirm, onCancel, loading }) {
  return (
    <Modal title="Confirmation" onClose={onCancel} size="sm">
      <p className="text-gray-600 mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button onClick={onCancel} className="btn-secondary">Annuler</button>
        <button onClick={onConfirm} disabled={loading} className="btn-danger">
          {loading ? <Spinner size="sm" /> : 'Confirmer'}
        </button>
      </div>
    </Modal>
  )
}