import { startTransition, useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useNavigate } from 'react-router'
import { AdminEditor, AdminLayout, AdminTable, Dashboard, Inbox, Login } from './Admin'
import LoadingScreen from './LoadingScreen'
import {
  Agenda,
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

import { ProfileContext } from './profile'
import { hasSession, login, logout, publicRequest, request, saveSession } from './api'

const editable = ['berita', 'agenda', 'dokumen', 'struktur', 'majelis-lembaga']
const profileLists = { struktur: 'leadership', 'majelis-lembaga': 'services' }

function contentItems(data, key) {
  const profileKey = profileLists[key]
  return profileKey ? data.profil[profileKey] : data[key]
}

function updateItems(data, key, items) {
  const profileKey = profileLists[key]
  if (!profileKey) return { ...data, [key]: items }

  const profil = {
    ...data.profil,
    [profileKey]: items.toSorted((a, b) => a.position - b.position || a.id - b.id),
  }
  if (key === 'majelis-lembaga') {
    const programSlugs = new Set(items.map((item) => item.slug))
    profil.focus = profil.focus.map((item) => programSlugs.has(item.slug) ? item : { ...item, slug: null })
  }
  return { ...data, profil }
}

async function loadContent() {
  const [profil, news, agenda, dokumen, berita, pesan] = await Promise.all([
    publicRequest('profil'), publicRequest('berita'), publicRequest('agenda'), publicRequest('dokumen'),
    hasSession() ? request('kelola/berita') : [],
    hasSession() ? request('kelola/pesan') : [],
  ])
  return { profil, news: news.results, agenda, dokumen: [profil.download, ...dokumen], berita, pesan }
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

  const unreadCount = data.pesan.filter((item) => !item.read).length

  async function saveItem(key, item) {
    const form = new FormData()
    for (const [field, value] of Object.entries(item)) {
      if (field !== 'id') form.append(field, value)
    }
    if (key === 'pesan' && !item.id) return request('pesan', 'POST', form, null)
    const path = key === 'dokumen' ? key : `kelola/${key}`
    const saved = item.id ? await request(`${path}/${item.id}`, 'PATCH', form) : await request(path, 'POST', form)
    if (!hasSession()) return
    if (key === 'majelis-lembaga') {
      for (const field of ['members', 'activities']) {
        saved[field] = saved[field].split('\n').map((line) => line.trim()).filter(Boolean)
      }
    }
    setData((current) => {
      const items = contentItems(current, key)
      return updateItems(current, key, item.id
        ? items.map((entry) => entry.id === saved.id ? saved : entry)
        : [saved, ...items])
    })
    if (key === 'berita') refreshPublicNews()
  }

  async function removeItem(key, id) {
    const path = key === 'dokumen' ? key : `kelola/${key}`
    await request(`${path}/${id}`, 'DELETE')
    setData((current) => updateItems(current, key, contentItems(current, key).filter((item) => item.id !== id)))
    if (key === 'berita') refreshPublicNews()
  }

  function refreshPublicNews() {
    publicRequest('berita')
      .then(({ results }) => setData((current) => ({ ...current, news: results })))
      .catch(() => setData((current) => ({ ...current, news: null })))
  }

  async function signIn(credentials) {
    const token = await login(credentials)
    const [berita, pesan] = await Promise.all([
      request('kelola/berita', 'GET', undefined, token),
      request('kelola/pesan', 'GET', undefined, token),
    ])
    saveSession(token)
    setData((current) => ({ ...current, berita, pesan }))
    setSignedIn(true)
  }

  async function signOut() {
    await logout()
    startTransition(() => {
      navigate('/', { replace: true })
      setData((current) => ({ ...current, berita: [], pesan: [] }))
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
          <Route index element={<Home news={data.news} events={data.agenda} documents={data.dokumen} />} />
          <Route path="profil" element={<Profile />} />
          <Route path="pimpinan" element={<Leaders />} />
          <Route path="struktur" element={<Navigate to="/pimpinan" replace />} />
          <Route path="ranting" element={<Navigate to="/profil" replace />} />
          <Route path="layanan" element={<Programs />} />
          <Route path="layanan/:slug" element={<ProgramDetail />} />
          <Route path="amal-usaha" element={<Enterprises />} />
          <Route path="berita" element={<News />} />
          <Route path="berita/:slug" element={<NewsDetail news={data.news || []} />} />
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
                    items={contentItems(data, key)}
                    remove={(id) => removeItem(key, id)}
                  />
                }
              />
              <Route
                path="baru"
                element={<AdminEditor module={key} items={contentItems(data, key)} save={(item) => saveItem(key, item)} />}
              />
              <Route
                path=":id"
                element={<AdminEditor module={key} items={contentItems(data, key)} save={(item) => saveItem(key, item)} />}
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
