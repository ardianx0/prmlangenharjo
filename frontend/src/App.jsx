import { useRef, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router'
import { AdminEditor, AdminLayout, AdminTable, Dashboard, Inbox, Login } from './Admin'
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

const contentKey = 'prm-langenharjo:content:v1'
const sessionKey = 'prm-langenharjo:demo-session'
const emptyContent = { berita: [], agenda: [], dokumen: [], pesan: [] }
const editable = ['berita', 'agenda', 'dokumen']

function readContent() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(contentKey))
    return Object.fromEntries(
      Object.keys(emptyContent).map((key) => [key, Array.isArray(saved?.[key]) ? saved[key] : []]),
    )
  } catch {
    return emptyContent
  }
}

function readSession() {
  try {
    return window.sessionStorage.getItem(sessionKey) === 'active'
  } catch {
    return false
  }
}

function App() {
  const [data, setData] = useState(readContent)
  const currentData = useRef(data)
  const [signedIn, setSignedIn] = useState(readSession)
  const news = data.berita
    .filter((item) => item.status === 'published' && item.date <= todayDate())
    .toSorted((a, b) => b.date.localeCompare(a.date))
  const unreadCount = data.pesan.filter((item) => !item.read).length

  function changeData(key, update) {
    const current = currentData.current
    const next = { ...current, [key]: update(current[key]) }
    window.localStorage.setItem(contentKey, JSON.stringify(next))
    currentData.current = next
    setData(next)
  }

  function saveItem(key, item) {
    changeData(key, (list) =>
      list.some((entry) => entry.id === item.id)
        ? list.map((entry) => (entry.id === item.id ? item : entry))
        : [item, ...list],
    )
  }

  function signIn() {
    window.sessionStorage.setItem(sessionKey, 'active')
    setSignedIn(true)
  }

  function signOut() {
    window.sessionStorage.removeItem(sessionKey)
    setSignedIn(false)
  }

  return (
    <BrowserRouter>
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
                    remove={(id) => changeData(key, (list) => list.filter((item) => item.id !== id))}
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
    </BrowserRouter>
  )
}

export default App
