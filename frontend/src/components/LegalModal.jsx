import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { editorialApi } from '../api/client'
import './LegalModal.css'

export default function LegalModal({ type, onClose }) {
  const { t, i18n } = useTranslation()
  const locale = ['it', 'en', 'de'].includes(i18n.language) ? i18n.language : 'it'
  const [result, setResult] = useState({key:'',item:null})
  const key=`${type}:${locale}`
  const content=result.key===key?result.item:null
  const closeRef = useRef(null)
  useEffect(() => {
    let active = true
    editorialApi.publicItem('legal', type, locale).then((item) => { if (active) setResult({key,item}) }).catch(() => { if (active) setResult({key,item:null}) })
    return () => { active = false }
  }, [type, locale, key])
  useEffect(() => {
    const previous = document.activeElement
    closeRef.current?.focus()
    const handleKeyDown = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', handleKeyDown); document.body.style.overflow = ''; previous?.focus() }
  }, [onClose])
  const fallback = locale === 'en' ? 'For information, contact the museum at museoccm@gmail.com.' : locale === 'de' ? 'Für Informationen kontaktieren Sie das Museum unter museoccm@gmail.com.' : 'Per informazioni contatta il museo: museoccm@gmail.com.'
  const title = content?.title || t(`legal.${type === 'accessibility' ? 'accessibility_title' : type === 'cookie' ? 'cookie_title' : 'privacy_title'}`)
  return <div className="legal-modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="legal-modal-title">
    <div className="legal-modal-card" onClick={(event) => event.stopPropagation()}>
      <button ref={closeRef} className="legal-modal-close" onClick={onClose} aria-label={t('public.close')}><X size={20} /></button>
      <div className="legal-modal-header"><h2 lang={content?.fieldLocales?.title || locale} id="legal-modal-title">{title}</h2></div>
      <div className="legal-modal-body"><p lang={content?.fieldLocales?.body || locale} style={{ whiteSpace: 'pre-wrap' }}>{content?.body || fallback}</p></div>
    </div>
  </div>
}
