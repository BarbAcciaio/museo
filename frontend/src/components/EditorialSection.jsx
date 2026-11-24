import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { editorialApi } from '../api/client'

export default function EditorialSection({ slug, type = 'pages', list = false, fallback = null }) {
  const { i18n } = useTranslation()
  const locale = ['it', 'en', 'de'].includes(i18n.language) ? i18n.language : 'it'
  const [result, setResult] = useState({ key: '', items: [] })
  const key = `${type}:${slug}:${locale}`
  useEffect(() => {
    let active = true
    const operation = list ? editorialApi.publicList(type, locale) : editorialApi.publicItem(type, slug, locale).then((item) => [item])
    operation.then((items) => { if (active) setResult({ key, items }) }).catch(() => { if (active) setResult({ key, items: [] }) })
    return () => { active = false }
  }, [key, list, locale, slug, type])
  if (result.key !== key || !result.items.length) return fallback
  return <section className="section"><div className="container-narrow">{result.items.map((item) => <article key={item.id}>
    <h2 lang={item.fieldLocales?.title} className="text-h2">{item.title}</h2>
    {item.coverUrl && <img src={item.coverUrl} alt={item.coverAlt || ''} lang={item.coverAltLocale} loading="lazy" style={{ width: '100%', height: 'auto', maxHeight: '30rem', objectFit: 'cover' }} />}
    {item.excerpt && <p lang={item.fieldLocales?.excerpt} className="text-lead">{item.excerpt}</p>}
    {item.body && <p lang={item.fieldLocales?.body} className="text-body" style={{ whiteSpace: 'pre-wrap' }}>{item.body}</p>}
  </article>)}</div></section>
}
