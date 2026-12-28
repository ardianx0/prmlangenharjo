import { useEffect, useRef, useState } from 'react'
import { publicRequest } from './api'

// Profile and news can contain media URLs signed for one hour.
const cacheMaxAge = 45 * 60 * 1000
const emptyResult = { data: null, ready: false, error: null }

function readCache(key) {
  try {
    const entry = JSON.parse(localStorage.getItem(key))
    const age = Date.now() - entry?.savedAt
    return age >= 0 && age < cacheMaxAge ? entry.data ?? null : null
  } catch {
    return null
  }
}

function writeCache(key, data) {
  try {
    if (data === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }))
  } catch {
    // The portal can still load when browser storage is unavailable or full.
  }
}

export function usePortalContent(path, { enabled = true, cache = false } = {}) {
  const cacheKey = cache && import.meta.env.VITE_PUBLIC_CACHE !== '0' ? `prm-langenharjo:public:v1:${path}` : null
  const [result, setResult] = useState(() => ({
    ...emptyResult,
    data: cacheKey ? readCache(cacheKey) : null,
  }))
  const [attempt, setAttempt] = useState(0)
  const inFlight = useRef(null)
  const settled = result.ready || Boolean(result.error)

  useEffect(() => {
    if (!enabled || settled) return
    let active = true
    if (!inFlight.current) {
      const pending = publicRequest(path).finally(() => {
        if (inFlight.current === pending) inFlight.current = null
      })
      inFlight.current = pending
    }
    inFlight.current
      .then((data) => {
        if (!active) return
        if (cacheKey) writeCache(cacheKey, data)
        setResult({ data, ready: true, error: null })
      })
      .catch((error) => active && setResult((current) => ({ ...current, error })))
    return () => { active = false }
  }, [path, cacheKey, enabled, settled, attempt])

  function retry() {
    setResult((current) => ({ ...current, ready: false, error: null }))
    setAttempt((current) => current + 1)
  }

  function invalidate() {
    inFlight.current = null
    if (cacheKey) writeCache(cacheKey, null)
    setResult(emptyResult)
    setAttempt((current) => current + 1)
  }

  function update(updater) {
    if (cacheKey) writeCache(cacheKey, null)
    setResult((current) => ({ ...current, data: updater(current.data) }))
  }

  return { ...result, retry, invalidate, update }
}
