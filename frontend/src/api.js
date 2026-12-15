const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
const sessionKey = 'prm-langenharjo:token'

export function hasSession() {
  return Boolean(sessionStorage.getItem(sessionKey))
}

export async function request(path, method = 'GET', body) {
  const token = sessionStorage.getItem(sessionKey)
  const headers = token ? { Authorization: `Token ${token}` } : {}
  const response = await fetch(`${base}/${path}/`, { method, headers, body })
  if (response.status === 401 && token) {
    sessionStorage.removeItem(sessionKey)
    window.location.reload()
  }
  if (!response.ok) throw new Error(`API ${response.status}`)
  if (response.status !== 204) return response.json()
}

export async function login(credentials) {
  const { token } = await request('login', 'POST', credentials)
  sessionStorage.setItem(sessionKey, token)
}

export async function logout() {
  try {
    await request('logout', 'POST')
  } catch {
    console.warn('Sesi server belum dapat dicabut.')
  } finally {
    sessionStorage.removeItem(sessionKey)
    window.location.replace('/masuk')
  }
}
