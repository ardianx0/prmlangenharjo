import { useEffect, useState } from 'react'

export default function LoadingScreen() {
  const [takingLonger, setTakingLonger] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setTakingLonger(true), 8000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main className="grid min-h-dvh place-items-center bg-tint px-5 py-8">
      <div className="panel w-full max-w-sm px-6 py-9 text-center sm:px-10">
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-tint">
          <img src="/muhammadiyah.svg" alt="" width="52" height="52" />
        </div>
        <p className="mt-5 text-xs font-bold text-green">PRM Langenharjo</p>
        <div role="status">
          <h1 className="mt-1 text-xl text-navy">Memuat data portal…</h1>
          {takingLonger && (
            <p className="mt-3 text-sm text-muted">
              Server mungkin sedang aktif kembali. Halaman akan terbuka otomatis saat data siap.
            </p>
          )}
        </div>
        <div aria-hidden="true" className="mx-auto mt-6 h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-chip">
          <div className="identity portal-loading-bar h-full w-2/5 rounded-full" />
        </div>
      </div>
    </main>
  )
}
