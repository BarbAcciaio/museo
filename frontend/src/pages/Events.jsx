import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Link } from '../components/LanguageLink'
import { contentApi } from '../api/client'
import './Events.css'
import { filterEvents } from '../data/eventSearch'

export default function Events() {
  const { t, i18n } = useTranslation()
  const locale = ['it','en','de'].includes(i18n.language) ? i18n.language : 'it'
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const category = params.get('category') || ''
  const [result, setResult] = useState({ locale:'', items:[], state:'loading' })
  useEffect(() => { let active = true; contentApi.publicEvents(locale).then(items => { if(active)setResult({locale,items,state:'ready'}) }).catch(() => { if(active)setResult({locale,items:[],state:'error'}) }); return () => { active=false } }, [locale])
  const state = result.locale === locale ? result.state : 'loading'
  const events = state === 'ready' ? result.items : []
  const filtered = filterEvents(events, query, category)
  const update = (key, value) => { const next = new URLSearchParams(params); if(value)next.set(key,value);else next.delete(key);setParams(next,{replace:key==='q'}) }
  return <div className="events-page">
    <section className="page-hero page-hero--events"><div className="page-hero__overlay" /><div className="container page-hero__content"><span className="text-label">{t('events.label')}</span><h1 className="page-hero__title">{t('events.title')}</h1><p className="page-hero__lead">{t('events.lead')}</p></div></section>
    <section className="section"><div className="container">
      <form role="search" className="event-search" onSubmit={e=>e.preventDefault()}><label htmlFor="events-search">{t('events.searchLabel')}</label><input id="events-search" type="search" value={query} onChange={e=>update('q',e.target.value)} placeholder={t('events.searchPlaceholder')} /></form>
      {state==='loading' && <p role="status">{t('events.loading')}</p>}
      {state==='error' && <p role="alert">{t('events.loadError')}</p>}
      {state==='ready' && events.length>0 && <div className="filter-bar" aria-label={t('events.filterLabel')}>{['',...new Set(events.map(event=>event.category))].map(value=><button type="button" key={value} className={`filter-btn ${category===value?'filter-btn--active':''}`} aria-pressed={category===value} onClick={()=>update('category',value)}>{value||t('events.all')}</button>)}</div>}
      {state==='ready' && filtered.length===0 && <p role="status">{t(events.length?'events.noResults':'events.noEvents')}</p>}
      {state==='ready' && <div className="events-grid">{filtered.map(event=><article className="event-card" key={event.id}>
        {event.coverUrl && <img className="event-card__cover" src={event.coverUrl} alt={event.coverAlt||''} lang={event.coverAltLocale} loading="lazy" />}
        {event.eventStartAt && <p className="event-card__meta"><time dateTime={event.eventStartAt.replace(' ','T')}>{new Intl.DateTimeFormat(locale,{dateStyle:'long'}).format(new Date(event.eventStartAt.replace(' ','T')))}</time></p>}
        <p className="event-card__cat">{event.category}</p><h2 className="event-card__title"><Link to={`/eventi/${encodeURIComponent(event.slug)}`}><span lang={event.fieldLocales?.title}>{event.title}</span></Link></h2>
        {event.location && <p lang={event.fieldLocales?.location}>{event.location}</p>}{event.excerpt && <p className="event-card__desc" lang={event.fieldLocales?.excerpt}>{event.excerpt}</p>}
      </article>)}</div>}
    </div></section>
  </div>
}
