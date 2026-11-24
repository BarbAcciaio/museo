import { useEffect, useState } from 'react'
import { assignmentsApi } from '../api/client'
const cache = new Map()
function cached(slot, key) {
  const latest = cache.get(slot)
  const localized = cache.get(key)
  if (localized && localized.signature === latest?.signature) return localized.value
  return latest ? { mode: latest.mode, items: [] } : null
}
export default function useMediaCollection(slot, locale) {
  const key = `${slot}:${locale}`
  const [result, setResult] = useState({ key: '', value: null, state: 'loading' })
  useEffect(() => {
    let active = true
    assignmentsApi.collection(slot, locale).then(value => {
      if (!active) return
      const signature = JSON.stringify([value.mode, value.items.map(item => item.id)])
      if (cache.get(slot)?.signature !== signature) for (const entry of cache.keys()) if (entry.startsWith(`${slot}:`)) cache.delete(entry)
      cache.set(slot, { mode: value.mode, signature })
      cache.set(key, { value, signature })
      setResult({ key, value, state: 'ready' })
    }).catch(() => { if (active) setResult({ key, value: cached(slot, key), state: 'error' }) })
    return () => { active = false }
  }, [key, locale, slot])
  const current = result.key === key ? result : { value: cached(slot, key), state: 'loading' }
  return { mode: current.value?.mode || (current.state === 'loading' ? 'pending' : 'fallback'), items: current.value?.items || [], state: current.state }
}
