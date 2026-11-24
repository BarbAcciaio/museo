import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { editorialApi } from '../api/client'
import './PianificaVisita.css'

export default function PianificaVisita() {
  const { t, i18n } = useTranslation()
  const locale = ['it', 'en', 'de'].includes(i18n.language) ? i18n.language : 'it'
  const [state, setState] = useState({ locale: '', settings: [], faqs: [], error: false })
  useEffect(() => {
    let active = true
    Promise.allSettled([editorialApi.publicList('settings', locale), editorialApi.publicList('faqs', locale)])
      .then(([settings, faqs]) => { if (active) setState({ locale, settings: settings.status === 'fulfilled' ? settings.value : [], faqs: faqs.status === 'fulfilled' ? faqs.value : [], error: settings.status === 'rejected' || faqs.status === 'rejected' }) })
    return () => { active = false }
  }, [locale])
  const loading = state.locale !== locale
  const fallback = locale === 'en' ? 'For current hours, prices and accessibility information, please contact the museum.' : locale === 'de' ? 'Für aktuelle Öffnungszeiten, Preise und Informationen zur Barrierefreiheit kontaktieren Sie bitte das Museum.' : 'Per orari, tariffe e accessibilità aggiornati contatta il museo.'
  return <div className="plan-page">
    <section className="page-hero page-hero--plan"><div className="page-hero__overlay" /><div className="container page-hero__content">
      <span className="text-label">{t('plan.label')}</span><h1 className="page-hero__title">{t('plan.title')}</h1><p className="page-hero__lead">{t('plan.lead')}</p>
    </div></section>
    <section className="section"><div className="container-narrow">
      {loading ? <p role="status">{t('events.loading')}</p> : state.settings.length ? state.settings.map((item) => <article key={item.id} className="mt-lg"><h2 className="text-h2">{item.title}</h2>{item.body && <p className="text-body" style={{ whiteSpace: 'pre-wrap' }}>{item.body}</p>}</article>) : <p>{fallback}</p>}
      {state.error && <p role="alert">{t('events.loadError')}</p>}
      <p className="mt-lg"><Link className="btn btn-primary" to="/contatti">{t('nav.contact')}</Link></p>
      {state.faqs.length > 0 && <section className="mt-xl"><h2 className="text-h2">FAQ</h2>{state.faqs.map((faq) => <details key={faq.id} className="faq-item"><summary className="faq-question">{faq.title}</summary><p className="faq-answer" style={{ whiteSpace: 'pre-wrap' }}>{faq.body}</p></details>)}</section>}
    </div></section>
  </div>
}
