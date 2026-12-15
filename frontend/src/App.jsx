import { startTransition, useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useNavigate } from 'react-router'
import { AdminEditor, AdminLayout, AdminTable, Dashboard, Inbox, Login } from './Admin'
import LoadingScreen from './LoadingScreen'
import {
  Agenda,
  Branch,
  Contact,
  Documents,
  Enterprises,
  Home,
  Leaders,
  News,
  NewsDetail,
  NotFound,
  Profile,
  ProgramDetail,
  Programs,
} from './PublicPages'
import { PublicLayout, RoutePosition } from './ui'
import { todayDate } from './dates'

import { ProfileContext } from './profile'
import { hasSession, login, logout, request, saveSession } from './api'

const editable = ['berita', 'agenda', 'dokumen']

function publishedNews(items) {
  const today = todayDate()
  return items.filter((item) => item.status === 'published' && item.date <= today)
}

async function loadContent() {
  const keys = ['profil', ...editable]
  if (hasSession()) keys.push('pesan')
  const entries = await Promise.all(keys.map(async (key) => [key, await request(key)]))
  const data = { pesan: [], ...Object.fromEntries(entries) }
  data.dokumen.unshift(data.profil.download)
  return data
}

function App() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const [signedIn, setSignedIn] = useState(hasSession)

  useEffect(() => {
    let active = true
    loadContent()
      .then((result) => active && setData(result))
      .catch(() => active && setFailed(true))
    return () => { active = false }
  }, [])

  if (failed) {
    return (
      <p role="alert">
        Gagal memuat data. <button onClick={() => window.location.reload()}>Coba lagi</button>
      </p>
    )
  }
  if (!data) return <LoadingScreen />

  const news = publishedNews(data.berita).toSorted((a, b) => b.date.localeCompare(a.date))
  const unreadCount = data.pesan.filter((item) => !item.read).length

  async function saveItem(key, item) {
    const form = new FormData()
    for (const [field, value] of Object.entries(item)) {
      if (field !== 'id') form.append(field, value)
    }
    const saved = item.id
      ? await request(`${key}/${item.id}`, 'PATCH', form)
      : await request(key, 'POST', form)
    if ((signedIn || key === 'pesan') && !hasSession()) return
    setData((current) => ({
      ...current,
      [key]: item.id
        ? current[key].map((entry) => entry.id === saved.id ? saved : entry)
        : [saved, ...current[key]],
    }))
  }

  async function removeItem(key, id) {
    await request(`${key}/${id}`, 'DELETE')
    setData((current) => ({ ...current, [key]: current[key].filter((item) => item.id !== id) }))
  }

  async function signIn(credentials) {
    const token = await login(credentials)
    const [berita, pesan] = await Promise.all([
      request('berita', 'GET', undefined, token),
      request('pesan', 'GET', undefined, token),
    ])
    saveSession(token)
    setData((current) => ({ ...current, berita, pesan }))
    setSignedIn(true)
  }

  async function signOut() {
    await logout()
    startTransition(() => {
      navigate('/', { replace: true })
      setData((current) => ({ ...current, berita: publishedNews(current.berita), pesan: [] }))
      setSignedIn(false)
    })
  }

  return (
    <ProfileContext.Provider value={data.profil}>
      <a
        href="#main"
        id="top"
        className="sr-only z-50 rounded-lg bg-white p-3 font-bold text-navy focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Langsung ke isi halaman
      </a>
      <RoutePosition />
      <Routes>
        <Route
          element={
            <PublicLayout>
              <Outlet />
            </PublicLayout>
          }
        >
          <Route index element={<Home news={news} events={data.agenda} documents={data.dokumen} />} />
          <Route path="profil" element={<Profile />} />
          <Route path="pimpinan" element={<Leaders />} />
          <Route path="struktur" element={<Navigate to="/pimpinan" replace />} />
          <Route path="ranting" element={<Branch />} />
          <Route path="layanan" element={<Programs />} />
          <Route path="layanan/:slug" element={<ProgramDetail />} />
          <Route path="amal-usaha" element={<Enterprises />} />
          <Route path="berita" element={<News news={news} />} />
          <Route path="berita/:slug" element={<NewsDetail news={news} />} />
          <Route path="agenda" element={<Agenda events={data.agenda} />} />
          <Route path="unduhan" element={<Documents documents={data.dokumen} />} />
          <Route path="kontak" element={<Contact addMessage={(message) => saveItem('pesan', message)} />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="masuk"
          element={signedIn ? <Navigate to="/kelola" replace /> : <Login signIn={signIn} />}
        />
        <Route
          path="kelola"
          element={
            signedIn ? (
              <AdminLayout signOut={signOut} unreadCount={unreadCount} />
            ) : (
              <Navigate to="/masuk" replace />
            )
          }
        >
          <Route index element={<Dashboard data={data} />} />
          {editable.map((key) => (
            <Route key={key} path={key}>
              <Route
                index
                element={
                  <AdminTable
                    key={key}
                    module={key}
                    items={data[key]}
                    remove={(id) => removeItem(key, id)}
                  />
                }
              />
              <Route
                path="baru"
                element={<AdminEditor module={key} items={data[key]} save={(item) => saveItem(key, item)} />}
              />
              <Route
                path=":id"
                element={<AdminEditor module={key} items={data[key]} save={(item) => saveItem(key, item)} />}
              />
            </Route>
          ))}
          <Route
            path="pesan"
            element={<Inbox messages={data.pesan} markRead={(message) => saveItem('pesan', message)} />}
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </ProfileContext.Provider>
  )
}

export default App
