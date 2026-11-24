import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { assignmentsApi } from '../api/client'
import { ContentText } from './PublishedSection'
import PhotoLightbox from './PhotoLightbox'
export default function EventEdition({ event, showTitle = true }) {
  const { t, i18n } = useTranslation()
  const key = `${event.id}:${i18n.language}`
  const [result, setResult] = useState({key:'',items:[],error:false})
  const [index, setIndex] = useState(-1)
  useEffect(() => { let active = true; assignmentsApi.gallery(event.id,i18n.language).then(data => { if(active)setResult({key,items:data.items || [],error:false}) }).catch(() => { if(active)setResult({key,items:[],error:true}) }); return () => { active=false } }, [event.id,i18n.language,key])
  const photos = result.key === key ? result.items : []
  const dates = [['starts',event.eventStartAt],['ends',event.eventEndAt]].filter(([,value])=>value && !Number.isNaN(new Date(value.replace(' ','T')).getTime()))
  return <article className="initiative-edition mt-xl">
    {event.coverUrl && <img src={event.coverUrl} alt={event.coverAlt || ''} lang={event.coverAltLocale} loading="lazy" />}
    {showTitle && <ContentText item={event} field="title" as="h3" className="text-h3" />}
    {dates.length>0 && <dl className="event-dates">{dates.map(([label,value])=><div key={label}><dt>{t(`events.${label}`)}</dt><dd><time dateTime={value.replace(' ','T')}>{new Intl.DateTimeFormat(i18n.language,{dateStyle:'long',timeStyle:'short'}).format(new Date(value.replace(' ','T')))}</time></dd></div>)}</dl>}
    <ContentText item={event} field="location" /><ContentText item={event} field="excerpt" className="text-body" /><ContentText item={event} field="body" className="text-body" />
    {result.key===key && result.error && <p role="status">{t('public.loadError')}</p>}
    <div className="gallery-grid">{photos.map((photo,i)=><button type="button" className="gallery-item" key={photo.id} aria-label={t('public.openPhoto',{alt:photo.alt})} onClick={()=>setIndex(i)}><img src={photo.url} alt={photo.alt} lang={photo.altLocale} loading="lazy" /></button>)}</div>
    <PhotoLightbox photos={photos} index={index} onClose={()=>setIndex(-1)} />
  </article>
}
