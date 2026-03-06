// Dev: VITE_API_URL proxied via vite.config.js to localhost:3000
// Prod: built into src/frontend/, served by Express on same origin — /api/v1 works directly
const API_BASE = import.meta.env.VITE_API_URL ?? '/api/v1'

function getToken() {
  return localStorage.getItem('gp_token')
}

export function setToken(token) {
  localStorage.setItem('gp_token', token)
}

export function clearToken() {
  localStorage.removeItem('gp_token')
  localStorage.removeItem('gp_user')
}

export async function api(path, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers ?? {}),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const json = await res.json()

  if (!res.ok) {
    if (res.status === 401 && path !== '/auth/login' && path !== '/auth/signup') {
      clearToken()
      window.location.href = '/login'
    }
    return { ok: false, error: json.error ?? { code: 'UNKNOWN', message: res.statusText } }
  }
  return json
}

// Auth
export const authApi = {
  signup: (body) => api('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => api('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/me'),
  wallets: () => api('/me/wallets'),
  balance: (currency) => api(`/me/balance${currency ? `?currency=${currency}` : ''}`),
  searchUsers: (q, limit = 10) =>
    api(`/users/search?q=${encodeURIComponent(q || '')}&limit=${limit}`),
}

// Friends
export const friendsApi = {
  sendRequest: (body) =>
    api('/friends/requests', { method: 'POST', body: JSON.stringify(body) }),
  listRequests: () => api('/friends/requests'),
  acceptRequest: (id) =>
    api(`/friends/requests/${id}/accept`, { method: 'POST' }),
  rejectRequest: (id) =>
    api(`/friends/requests/${id}/reject`, { method: 'POST' }),
  listFriends: () => api('/friends'),
  removeFriend: (userId) =>
    api(`/friends/${userId}`, { method: 'DELETE' }),
}

// Payments
export const paymentsApi = {
  send: (body, idempotencyKey) =>
    api('/payments/send', {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify(body),
    }),
  get: (id) => api(`/payments/${id}`),
  transactions: (limit = 50, offset = 0) =>
    api(`/transactions?limit=${limit}&offset=${offset}`),
}

// Admin
export const adminApi = {
  freeze: (userId) => api(`/admin/users/${userId}/freeze`, { method: 'POST' }),
  unfreeze: (userId) => api(`/admin/users/${userId}/unfreeze`, { method: 'POST' }),
  reversePayment: (paymentId) =>
    api(`/admin/payments/${paymentId}/reverse`, { method: 'POST' }),
  transactions: (limit = 100, offset = 0) =>
    api(`/admin/transactions?limit=${limit}&offset=${offset}`),
  fraudFlags: (limit = 100, offset = 0) =>
    api(`/fraud/flags?limit=${limit}&offset=${offset}`),
}

// FX
export const fxApi = {
  rates: () => api('/fx/rates'),
  convert: (from, to) =>
    api(`/fx/convert?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
}
