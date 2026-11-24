import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Link } from '../components/LanguageLink'
import { useTranslation } from 'react-i18next'
import { contentApi } from '../api/client'
import { ContentText } from '../components/PublishedSection'
import EventEdition from '../components/EventEdition'
import NotFound from './NotFound'
export default function EventDetail() {
  const { slug } = useParams()
  const { t, i18n } = useTranslation()
  const key = `${slug}:${i18n.language}`
  const [result,setResult] = useState({key:'',item:null,error:null})
  useEffect(()=>{let active=true;contentApi.publicEvent(slug,i18n.language).then(item=>{if(active)setResult({key,item,error:null})}).catch(error=>{if(active)setResult({key,item:null,error})});return()=>{active=false}},[key,slug,i18n.language])
  if(result.key!==key)return <p role="status" className="container section">{t('events.loading')}</p>
  if(result.error?.status===404)return <NotFound />
  if(result.error)return <section className="container section"><p role="alert">{t('events.loadError')}</p><Link to="/eventi">{t('nav.events')}</Link></section>
  const event=result.item
  return <div className="section"><article className="container-narrow customer-story"><span className="text-label">{t('nav.events')}</span>
    <ContentText item={event} field="title" as="h1" className="text-h2 mt-md" />
    <EventEdition key={key} event={event} showTitle={false} />
    <p className="mt-xl"><Link to="/eventi">{t('nav.events')}</Link></p>
  </article></div>
}
