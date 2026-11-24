import { useTranslation } from 'react-i18next'
import useMediaCollection from '../hooks/useMediaCollection'
export default function ManagedHero({ slot, className = '', children }) {
  const { i18n } = useTranslation()
  const collection = useMediaCollection(slot, i18n.language)
  const photo = collection.items[0]
  return <section className={`page-hero ${className}`} style={photo ? { backgroundImage:`url("${photo.url}")` } : undefined}>
    <div className="page-hero__overlay" /><div className="container page-hero__content">{children}</div>
  </section>
}
