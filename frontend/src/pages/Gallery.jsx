import ManagedHero from '../components/ManagedHero'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import useMediaCollection from '../hooks/useMediaCollection'
import usePublishedContent from '../hooks/usePublishedContent'
import { ContentText } from '../components/PublishedSection'
import PhotoLightbox from '../components/PhotoLightbox'
import './Gallery.css'
export default function Gallery() {
  const { t, i18n } = useTranslation()
  const [activeFilter, setActiveFilter] = useState('all')
  const [lightbox, setLightbox] = useState(null)
  const collection = useMediaCollection('public-gallery', i18n.language)
  const { item, state:contentState } = usePublishedContent('galleria', i18n.language)
  const all = collection.items
  const photos = activeFilter === 'all' ? all : all.filter(photo => photo.category === activeFilter)
  const selectedIndex = lightbox === null ? -1 : photos.findIndex(photo => photo.id === lightbox)
  const filters = ['all', ...new Set(['museum','casa', ...all.map(photo => photo.category)])]
  return <div className="gallery-page"><ManagedHero slot="gallery-background" className="page-hero--gallery"><span className="text-label">{t('public.museumName')}</span>{item ? <ContentText item={item} field="title" as="h1" className="page-hero__title" /> : <h1 className="page-hero__title">{t('public.galleryTitle')}</h1>}</ManagedHero>
    <section className="section"><div className="container">{(collection.state === 'error' || contentState === 'error') && <p role="status">{t('public.loadError')}</p>}{item && <><ContentText item={item} field="excerpt" /><ContentText item={item} field="body" />{item.coverUrl && <img src={item.coverUrl} alt={item.coverAlt} lang={item.coverAltLocale} />}</>}
      <div className="filter-bar" aria-label={t('public.photoFilter')}>{filters.map(filter => <button key={filter} type="button" className={`filter-btn ${activeFilter === filter ? 'filter-btn--active' : ''}`} aria-pressed={activeFilter === filter} onClick={() => { setActiveFilter(filter); setLightbox(null) }}>{filter === 'all' ? t('public.allPhotos') : t(`media.categories.${filter}`, {defaultValue:filter})}</button>)}</div>
      <div className="gallery-grid">{photos.map(photo => <button className="gallery-item" type="button" key={photo.id} onClick={() => setLightbox(photo.id)} aria-label={t('public.openPhoto',{alt:photo.alt})}><img src={photo.url} alt={photo.alt} lang={photo.altLocale} loading="lazy" /><span className="gallery-item__overlay"><span>{photo.alt}</span></span></button>)}</div>
      {photos.length === 0 && <p>{t('public.noPhotos')}</p>}
    </div></section><PhotoLightbox photos={photos} index={selectedIndex} onClose={() => setLightbox(null)} />
  </div>
}
