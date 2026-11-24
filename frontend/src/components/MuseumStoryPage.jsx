import ManagedHero from './ManagedHero'
import { useTranslation } from 'react-i18next'
import { localizedCustomerContent } from '../data/localizedCustomerContent'
import usePublishedContent from '../hooks/usePublishedContent'
import { ContentText } from './PublishedSection'
import '../pages/Museum.css'
export default function MuseumStoryPage({ house = false }) {
  const { t, i18n } = useTranslation()
  const { item, state } = usePublishedContent(house ? 'casa-museo' : 'museo-storia', i18n.language)
  const photo = item?.coverUrl ? { url:item.coverUrl, alt:item.coverAlt, altLocale:item.coverAltLocale } : null
  const paragraphs = localizedCustomerContent(i18n.language)[house ? 'casaMuseo' : 'museumStory']
  return <div className="museum-page"><ManagedHero slot={house ? 'house-background' : 'museum-background'} className="page-hero--museum"><span className="text-label">{house ? 'Casa Museo Vaccà Berlinghieri' : t('public.museumName')}</span><h1 className="page-hero__title">{house ? t('nav.house') : t('nav.museum')}</h1></ManagedHero>
    <section className="section"><div className="container-narrow customer-story">{state === 'error' && <p role="status">{t('public.loadError')}</p>}
      {item ? <><ContentText item={item} field="title" as="h2" className="text-h2" /><ContentText item={item} field="excerpt" /><ContentText item={item} field="body" className="text-body mt-lg" /></> : <><h2 className="text-h2">{house ? 'Casa Museo Vaccà Berlinghieri' : t('public.origins')}</h2>{paragraphs.map((text, index) => <p className="text-body mt-lg" key={index}>{text}</p>)}</>}
      {photo && <figure className="customer-story__photo"><img src={photo.url} alt={photo.alt} lang={photo.altLocale} loading="lazy" /></figure>}
    </div></section></div>
}
