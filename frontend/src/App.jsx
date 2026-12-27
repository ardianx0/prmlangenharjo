import { startTransition, useEffect, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import { AdminEditor, AdminLayout, AdminTable, Dashboard, Inbox, Login } from './Admin'
import ProfileEditor from './ProfileEditor'
import { editable, profileSections } from './dashboard'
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
import { ContentStatus, PublicLayout, RoutePosition } from './ui'

import { ProfileContext } from './profile'
import { usePortalContent } from './portalContent'
import { hasSession, login, logout, request, saveSession } from './api'

const profileLists = {
  struktur: 'leadership', 'majelis-lembaga': 'services', 'amal-usaha': 'enterprises', tautan: 'links',
}

async function loadAdminContent(token) {
  const sections = ['berita', 'pesan', 'profil', 'prioritas', 'jadwal-rutin']
  return Object.fromEntries(await Promise.all(sections.map(async (key) => [
    key, await request(`kelola/${key}`, 'GET', undefined, token),
  ])))
}

function App() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [signedIn, setSignedIn] = useState(hasSession)
  const [adminData, setAdminData] = useState(null)
  const [adminError, setAdminError] = useState(null)
  const route = pathname.toLowerCase().replace(/\/+$/, '') || '/'
  const adminPage = signedIn && (route === '/kelola' || route.startsWith('/kelola/'))
  const profil = usePortalContent('profil', { cache: true })
  const [prefetch, setPrefetch] = useState(false)
  const homeVisible = route === '/' && Boolean(profil.data)
  useEffect(() => {
    if (!homeVisible || prefetch) return
    // Give the browser a frame to paint Home before starting the public feeds.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setPrefetch(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [homeVisible, prefetch])

  const news = usePortalContent('berita', {
    cache: true,
    enabled: prefetch || route === '/berita' || route.startsWith('/berita/'),
  })
  const agenda = usePortalContent('agenda', { cache: true, enabled: prefetch || route === '/agenda' || adminPage })
  const dokumen = usePortalContent('dokumen', { enabled: prefetch || route === '/unduhan' || adminPage })

  useEffect(() => {
    if (!adminPage || adminData || adminError) return
    let active = true
    loadAdminContent()
      .then((result) => active && setAdminData(result))
      .catch((error) => active && setAdminError(error))
    return () => { active = false }
  }, [adminPage, adminData, adminError])

  if (!profil.data) {
    return profil.error
      ? <div className="shell section-space"><ContentStatus label="profil" {...profil} /></div>
      : <LoadingScreen />
  }

  const data = { ...adminData, agenda: agenda.data, dokumen: dokumen.data }
  const adminResources = [profil, agenda, dokumen, {
    ready: Boolean(adminData),
    error: adminError,
    retry: () => setAdminError(null),
  }]
  const pendingAdmin = adminResources.find(({ error }) => error) || adminResources.find(({ ready }) => !ready)
  const unreadCount = data.pesan?.filter((item) => !item.read).length ?? 0

  function contentItems(key) {
    const profileKey = profileLists[key]
    return profileKey ? profil.data[profileKey] : data[key]
  }

  function updateItems(key, updater) {
    const profileKey = profileLists[key]
    if (profileKey) {
      profil.update((current) => {
        const items = updater(current[profileKey]).toSorted((a, b) => a.position - b.position || a.id - b.id)
        return { ...current, [profileKey]: items }
      })
    } else if (key === 'agenda') {
      agenda.update(updater)
    } else if (key === 'dokumen') {
      dokumen.update(updater)
    } else {
      setAdminData((current) => {
        if (!current) return current
        const items = updater(current[key])
        if (key === 'prioritas' || key === 'jadwal-rutin') {
          items.sort((a, b) => a.position - b.position || a.id - b.id)
        }
        return { ...current, [key]: items }
      })
    }
    // Muat ulang relasi dan galeri yang dirangkai oleh Django.
    if (['prioritas', 'jadwal-rutin', 'berita', 'majelis-lembaga'].includes(key)) profil.retry()
  }

  async function saveProfile(form) {
    const saved = await request('kelola/profil', 'PATCH', form)
    setAdminData((current) => current && { ...current, profil: saved })
    profil.retry()
  }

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
    updateItems(key, (items) => item.id
      ? items.map((entry) => entry.id === saved.id ? saved : entry)
      : [saved, ...items])
    if (key === 'berita') news.invalidate()
  }

  async function removeItem(key, id) {
    const path = key === 'dokumen' ? key : `kelola/${key}`
    await request(`${path}/${id}`, 'DELETE')
    if (!hasSession()) return
    if (key === 'majelis-lembaga') {
      setAdminData((current) => current && {
        ...current,
        prioritas: current.prioritas.map((item) => item.program === id ? { ...item, program: null } : item),
      })
    }
    updateItems(key, (items) => items.filter((item) => item.id !== id))
    if (key === 'berita') news.invalidate()
  }

  async function signIn(credentials) {
    const token = await login(credentials)
    const result = await loadAdminContent(token)
    saveSession(token)
    setAdminError(null)
    setAdminData(result)
    setSignedIn(true)
  }

  async function signOut() {
    await logout()
    startTransition(() => {
      navigate('/', { replace: true })
      setAdminData(null)
      setAdminError(null)
      setSignedIn(false)
    })
  }

  return (
    <ProfileContext.Provider value={profil.data}>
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
          <Route index element={<Home news={news} agenda={agenda} />} />
          <Route path="profil" element={<Profile />} />
          <Route path="pimpinan" element={<Leaders />} />
          <Route path="struktur" element={<Navigate to="/pimpinan" replace />} />
          <Route path="ranting" element={<Navigate to="/profil" replace />} />
          <Route path="layanan" element={<Programs />} />
          <Route path="layanan/:slug" element={<ProgramDetail />} />
          <Route path="amal-usaha" element={<Enterprises />} />
          <Route path="berita" element={<News news={news} />} />
          <Route path="berita/:slug" element={<NewsDetail news={news.data?.results || []} />} />
          <Route path="agenda" element={<Agenda agenda={agenda} />} />
          <Route path="unduhan" element={<Documents content={dokumen} />} />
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
              <AdminLayout signOut={signOut} unreadCount={unreadCount}>
                {pendingAdmin && <ContentStatus label="data pengurus" {...pendingAdmin} />}
              </AdminLayout>
            ) : (
              <Navigate to="/masuk" replace />
            )
          }
        >
          <Route index element={<Dashboard data={data} />} />
          {Object.keys(profileSections).map((key) => (
            <Route
              key={key}
              path={key}
              element={<ProfileEditor key={key} section={key} profile={data.profil} save={saveProfile} />}
            />
          ))}
          {editable.map((key) => (
            <Route key={key} path={key}>
              <Route
                index
                element={
                  <AdminTable
                    key={key}
                    module={key}
                    items={contentItems(key)}
                    remove={(id) => removeItem(key, id)}
                  />
                }
              />
              <Route
                path="baru"
                element={<AdminEditor module={key} items={contentItems(key)} save={(item) => saveItem(key, item)} />}
              />
              <Route
                path=":id"
                element={<AdminEditor module={key} items={contentItems(key)} save={(item) => saveItem(key, item)} />}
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
