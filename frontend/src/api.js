const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
const sessionKey = 'prm-langenharjo:token'

export function hasSession() {
  return Boolean(sessionStorage.getItem(sessionKey))
}

export async function request(path, method = 'GET', body, token = sessionStorage.getItem(sessionKey), query) {
  const headers = token ? { Authorization: `Token ${token}` } : {}
  const search = query ? `?${new URLSearchParams(query)}` : ''
  const response = await fetch(`${base}/${path}/${search}`, { method, headers, body })
  if (response.status === 401 && token && token === sessionStorage.getItem(sessionKey)) {
    sessionStorage.removeItem(sessionKey)
    window.location.reload()
  }
  if (!response.ok) {
    const fields = await response.json().catch(() => null)
    throw Object.assign(new Error(`API ${response.status}`), { status: response.status, fields })
  }
  if (response.status !== 204) return response.json()
}

export function publicRequest(path, query) {
  return request(path, 'GET', undefined, null, query)
}

export async function login(credentials) {
  const { token } = await request('auth/token', 'POST', credentials, null)
  return token
}

export function saveSession(token) {
  sessionStorage.setItem(sessionKey, token)
}

export async function logout() {
  const token = sessionStorage.getItem(sessionKey)
  sessionStorage.removeItem(sessionKey)
  if (!token) return

  try {
    await request('auth/logout', 'POST', undefined, token)
  } catch {
    console.warn('Sesi server belum dapat dicabut.')
  }
}
