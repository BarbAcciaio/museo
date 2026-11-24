import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from '../components/LanguageLink'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { localizedCustomerContent } from '../data/localizedCustomerContent'
import useMediaCollection from '../hooks/useMediaCollection'
import PublishedSection, { ContentText } from '../components/PublishedSection'
import './Home.css'
export default function Home() {
  const { t, i18n } = useTranslation()
  const collection = useMediaCollection('home-carousel', i18n.language)
  const slides = collection.items
  const [slide, setSlide] = useState(0)
  const index = slides.length ? slide % slides.length : 0
  const photo = slides[index]
  useEffect(() => { if (slides.length < 2) return; const timer = window.setInterval(() => setSlide(current => current + 1), 6000); return () => window.clearInterval(timer) }, [slides.length])
  const move = direction => setSlide(current => (current + direction + slides.length) % slides.length)
  const hero = item => <section className="hero customer-home-hero" aria-label={t('public.museumPhotos')}>
    {photo && <img className="customer-home-hero__photo" src={photo.url} alt={photo.alt} lang={photo.altLocale} />}
    <div className="hero__overlay" /><div className="container hero__content"><p className="hero__subtitle">Montefoscoli</p>
      {item ? <ContentText item={item} field="title" as="h1" className="hero__title" /> : <h1 className="hero__title">{t('public.fullName')}</h1>}
      {item ? <><ContentText item={item} field="excerpt" className="hero__lead" /><ContentText item={item} field="body" className="hero__lead" />{item.coverUrl && <img src={item.coverUrl} alt={item.coverAlt} lang={item.coverAltLocale} />}</> : <p className="hero__lead">{t('public.heroLead')}</p>}
      <div className="hero__actions"><Link to="/museo" className="btn btn-gold">{t('nav.museum')}</Link><Link to="/contatti" className="btn btn-ghost">{t('nav.contact')}</Link></div>
    </div>
    {slides.length > 1 && <div className="customer-home-hero__controls"><button type="button" onClick={() => move(-1)} aria-label={t('public.previousPhoto')}><ArrowLeft /></button><span aria-live="polite" lang={photo.altLocale}>{photo.alt}</span><button type="button" onClick={() => move(1)} aria-label={t('public.nextPhoto')}><ArrowRight /></button></div>}
  </section>
  return <div className="home">{collection.state === 'error' && <p role="status">{t('public.loadError')}</p>}
    <PublishedSection sectionId="home-hero" fallback={hero(null)}>{hero}</PublishedSection>
    <section className="section section--cream"><div className="container-narrow customer-home-story"><span className="text-label">{t('public.origins')}</span>
      <PublishedSection sectionId="home-introduzione" fallback={<><h2 className="text-h2 mt-md">{t('public.mission')}</h2><p className="text-body mt-lg">{localizedCustomerContent(i18n.language).museumStory[0]}</p></>}>{item => <><ContentText item={item} field="title" as="h2" className="text-h2 mt-md" /><ContentText item={item} field="excerpt" /><ContentText item={item} field="body" className="text-body mt-lg" />{item.coverUrl && <img src={item.coverUrl} alt={item.coverAlt} lang={item.coverAltLocale} />}</>}</PublishedSection>
      <Link to="/museo" className="btn btn-primary mt-xl">{t('public.historyLink')}</Link>
    </div></section>
  </div>
}
