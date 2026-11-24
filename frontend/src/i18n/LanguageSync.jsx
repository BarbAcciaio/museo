import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
export default function LanguageSync() {
  const location = useLocation()
  const navigate = useNavigate()
  const { i18n } = useTranslation()
  const first = useRef(true)
  useEffect(() => {
    const query = new URLSearchParams(location.search)
    const requested = query.get('lang')
    const language = ['it','en','de'].includes(requested) ? requested : first.current ? i18n.language : 'it'
    first.current = false
    if (i18n.language !== language) i18n.changeLanguage(language)
    localStorage.setItem('museo-lang', language)
    if (!requested && language !== 'it') { query.set('lang', language); navigate(`${location.pathname}?${query}${location.hash}`, {replace:true}) }
  }, [location.pathname, location.search, location.hash, i18n, navigate])
  return null
}
