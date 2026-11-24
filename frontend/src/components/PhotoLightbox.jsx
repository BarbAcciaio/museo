import Lightbox from 'yet-another-react-lightbox'
import { useTranslation } from 'react-i18next'
import 'yet-another-react-lightbox/styles.css'
export default function PhotoLightbox({ photos, index, onClose }) {
  const { t } = useTranslation()
  return <Lightbox open={index >= 0 && index < photos.length} index={Math.max(0,index)} close={onClose} slides={photos.map(photo => ({src:photo.url,alt:photo.alt,altLocale:photo.altLocale}))} render={{ slide: ({slide}) => <img className="yarl__slide_image" src={slide.src} alt={slide.alt || ''} lang={slide.altLocale} style={{maxWidth:'100%',maxHeight:'100%',objectFit:'contain'}} /> }} labels={{Close:t('public.close'),Previous:t('public.previous'),Next:t('public.next')}} />
}
