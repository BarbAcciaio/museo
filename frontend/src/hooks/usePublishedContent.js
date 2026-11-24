import { useEffect, useState } from 'react'
import { editorialApi } from '../api/client'
export default function usePublishedContent(sectionId, locale) {
  const key = `${sectionId}:${locale}`
  const [result, setResult] = useState({ key: '', item: null, state: 'loading' })
  useEffect(() => { let active = true; editorialApi.section(sectionId, locale).then(item => { if (active) setResult({ key, item, state: 'ready' }) }).catch(error => { if (active) setResult({ key, item: null, state: error.status === 404 ? 'missing' : 'error' }) }); return () => { active = false } }, [key, locale, sectionId])
  return result.key === key ? result : { key, item: null, state: 'loading' }
}
