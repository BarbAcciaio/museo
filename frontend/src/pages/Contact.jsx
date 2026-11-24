import ManagedHero from '../components/ManagedHero'
import { Mail,MapPin,Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSiteSettings } from '../context/SiteSettingsContext'
import usePublishedContent from '../hooks/usePublishedContent'
import { ContentText } from '../components/PublishedSection'
import './Contact.css'
export default function Contact() {
  const { t,i18n }=useTranslation()
  const { settings:s,fieldLocales,state }=useSiteSettings()
  const {item,state:contentState}=usePublishedContent('contatti',i18n.language)
  return <div className="contact-page"><ManagedHero slot="contact-background" className="page-hero--contact"><span className="text-label">{t('public.museumName')}</span>{item?<ContentText item={item} field="title" as="h1" className="page-hero__title" />:<h1 className="page-hero__title">{t('nav.contact')}</h1>}</ManagedHero>
    {item&&<section className="section"><div className="container-narrow"><ContentText item={item} field="excerpt" /><ContentText item={item} field="body" />{item.coverUrl&&<img src={item.coverUrl} alt={item.coverAlt} lang={item.coverAltLocale} />}</div></section>}
    <section className="section"><div className="container contact-grid">{(state==='error'||contentState==='error')&&<p role="status">{t('public.loadError')}</p>}
      <section className="contact-panel"><div className="contact-panel__header"><h2>{t('contact.hours_title')}</h2></div><div className="contact-panel__body"><p lang={fieldLocales.openingNote}>{s.openingNote}</p><dl className="customer-hours">{['summerHours','winterHours'].map(key=><div key={key}><dt>{t(`settings.fields.${key}`)}</dt><dd lang={fieldLocales[key]}>{s[key]}</dd></div>)}</dl><p lang={fieldLocales.lastEntryNote}>{s.lastEntryNote}</p><p lang={fieldLocales.weekdayNote}>{s.weekdayNote}</p></div></section>
      <section className="contact-panel"><div className="contact-panel__header"><h2>{t('nav.contact')}</h2></div><div className="contact-panel__body"><ul className="contact-details"><li><MapPin size={18}/><span><span lang={fieldLocales.address}>{s.address}</span><br/><span lang={fieldLocales.city}>{s.city}</span></span></li><li><Phone size={18}/><a href={`tel:${s.phone.replace(/[^+0-9]/g,'')}`}>{s.phone}</a></li><li><Mail size={18}/><a href={`mailto:${s.email}`}>{s.email}</a></li></ul><nav className="customer-social-links" aria-label={t('contact.social_title')}>{s.facebook&&<a href={s.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>}{s.instagram&&<a href={s.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}</nav></div></section>
    </div></section></div>
}
