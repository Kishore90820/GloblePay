export function formatMinor(amountMinor, currency) {
  const amount = Number(amountMinor) / 100
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(iso) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

export function formatDateShort(iso) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric',
  }).format(new Date(iso))
}

export function truncate(str, n = 8) {
  if (!str) return ''
  return str.length > n ? str.slice(0, n) + '…' : str
}

export function truncateId(id) {
  if (!id) return ''
  return id.slice(0, 8) + '...' + id.slice(-4)
}

export function severityColor(severity) {
  if (!severity) return 'var(--text-2)'
  const s = severity.toUpperCase()
  if (s === 'HIGH' || s === 'CRITICAL') return 'var(--red)'
  if (s === 'MEDIUM') return 'var(--yellow)'
  return 'var(--green)'
}

/** Relative time for activity feed, e.g. "2h ago", "1d ago" */
export function formatRelativeTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const now = new Date()
  const sec = Math.floor((now - d) / 1000)
  const min = Math.floor(sec / 60)
  const hr = Math.floor(min / 60)
  const day = Math.floor(hr / 24)
  if (day > 0) return `${day}d ago`
  if (hr > 0) return `${hr}h ago`
  if (min > 0) return `${min}m ago`
  return 'Just now'
}
