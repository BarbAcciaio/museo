import { useTranslation } from 'react-i18next'
import usePublishedContent from '../hooks/usePublishedContent'
export default function PublishedSection({ sectionId, fallback, children }) {
  const { i18n, t } = useTranslation()
  const { item, state } = usePublishedContent(sectionId, i18n.language)
  return <>{state === 'error' && <p role="status" className="container-narrow">{t('public.loadError')}</p>}{item ? children(item) : fallback}</>
}
export function ContentText({ item, field, as: Tag = 'p', ...props }) {
  return item?.[field] ? <Tag lang={item.fieldLocales?.[field]} {...props} style={{whiteSpace:'pre-wrap',...props.style}}>{item[field]}</Tag> : null
}
