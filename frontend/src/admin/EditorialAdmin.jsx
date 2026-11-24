import { useEffect, useId, useState } from 'react'
import { editorialApi, mediaApi } from '../api/client'
import { hasTranslation } from './translations'
import MediaPicker from './MediaPicker'
import useUnsavedChanges from './useUnsavedChanges'
import { useTranslation } from 'react-i18next'

const types = ['pages', 'faqs', 'settings', 'collections', 'rooms', 'education', 'legal', 'videos']
const blank = () => ({ slug: '', status: 'draft', sortOrder: 0, coverMediaId: null, translations: { it: { title: '', body: '' }, en: { title: '', body: '' }, de: { title: '', body: '' } } })

const normalized = (item, slug = '') => { const initial = blank(); return { ...initial, ...item, slug: item?.slug || slug, translations: Object.fromEntries(['it','en','de'].map(locale => [locale, { ...initial.translations[locale], ...item?.translations?.[locale] }])) } }

export default function EditorialAdmin({ csrfToken, fixedEntry = null, onDone }) {
  const { t } = useTranslation()
  const headingId=useId()
  const [type, setType] = useState('pages')
  const [items, setItems] = useState([])
  const [media, setMedia] = useState([])
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [original, setOriginal] = useState('')
  const confirmLeave = useUnsavedChanges(form !== null && JSON.stringify(form) !== original)
  async function refresh(kind) {
    try { setItems(await editorialApi.list(kind)); setError('') }
    catch { setError(t('admin.editorial.load')) }
  }
  useEffect(() => { let active = true; editorialApi.list(type).then(data => { if (active) { setItems(data); if (fixedEntry) { const item = [fixedEntry.slug, ...fixedEntry.aliases].map(slug => data.find(row => row.slug === slug)).find(Boolean); const next = normalized(item, fixedEntry.slug); setForm(next); setOriginal(JSON.stringify(next)) } } }).catch(() => { if (active) setError('load') }); return () => { active = false } }, [type, fixedEntry])
  useEffect(() => { let active = true; mediaApi.list().then((data) => { if (active) setMedia(data.filter((item) => item.approved)) }).catch(() => { if (active) setMedia([]) }); return () => { active = false } }, [])
  function edit(item) {
    if (!confirmLeave()) return
    const next = normalized(item); setForm(next); setOriginal(JSON.stringify(next))
  }
  function field(name, value) { setForm((current) => ({ ...current, [name]: value })) }
  function translation(locale, name, value) { setForm((current) => ({ ...current, translations: { ...current.translations, [locale]: { ...current.translations[locale], [name]: value } } })) }
  async function save(event) {
    event.preventDefault(); setBusy(true); setError('')
    const translations = Object.fromEntries(Object.entries(form.translations).filter(([locale, value]) => locale === 'it' || hasTranslation(value)))
    try { await editorialApi.save(type, form.id, { ...form, sortOrder: Number(form.sortOrder), translations, removeTranslations: ['en', 'de'].filter((locale) => !hasTranslation(form.translations[locale])) }, csrfToken); setForm(null); if (onDone) onDone(); else await refresh(type) }
    catch { setError(t('admin.editorial.saveError')) }
    finally { setBusy(false) }
  }
  async function archive(item) {
    if (!window.confirm(t('admin.editorial.confirm'))) return
    setBusy(true)
    try { await editorialApi.archive(type, item.id, csrfToken); await refresh(type) }
    catch { setError(t('admin.editorial.archiveError')) }
    finally { setBusy(false) }
  }
  return <section className="admin-events" aria-labelledby={headingId}>
    <h2 id={headingId}>{t('admin.editorial.heading')}</h2>
    {!fixedEntry && <label>{t('admin.editorial.section')}<select value={type} onChange={(event) => { if (!confirmLeave()) return; setType(event.target.value); setForm(null); setItems([]); setError('') }}>{types.map((key) => <option key={key} value={key}>{t(`admin.editorial.${key}`)}</option>)}</select></label>}
    {error && <p role="alert" className="admin-error">{error === 'load' ? t('admin.editorial.load') : error}</p>}
    {fixedEntry && form === null ? <p role="status">{t('admin.loading')}</p> : form === null ? <><button type="button" onClick={() => edit(null)}>{t('admin.editorial.new')}</button><ul className="admin-event-list">{items.map((item) => <li key={item.id}><div><strong>{item.translations.it?.title || item.slug}</strong><span>{t(`admin.status.${item.status}`)}</span></div><button type="button" onClick={() => edit(item)}>{t('admin.editorial.edit')}</button>{item.status !== 'archived' && <button type="button" onClick={() => archive(item)} disabled={busy}>{t('admin.editorial.archive')}</button>}</li>)}</ul></> :
      <form className="admin-event-form" onSubmit={save}>
        <label>{t('admin.editorial.slug')}<input readOnly={!!fixedEntry} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={160} value={form.slug} onChange={(event) => field('slug', event.target.value)} /></label>
        <label>{t('admin.editorial.status')}<select value={form.status} onChange={(event) => field('status', event.target.value)}>{['draft', 'published', 'archived'].map((status) => <option key={status} value={status}>{t(`admin.status.${status}`)}</option>)}</select></label>
        <label>{t('admin.editorial.order')}<input type="number" min="-100000" max="100000" value={form.sortOrder} onChange={(event) => field('sortOrder', event.target.value)} /></label>
        <MediaPicker items={media} value={form.coverMediaId} onChange={id => field('coverMediaId', id)} label={t('admin.editorial.cover')} disabled={busy} />
        <p>{t('cms.translationInfo')}</p>
        {['it', 'en', 'de'].map((locale) => <fieldset key={locale} className="admin-translation"><legend>{locale.toUpperCase()}</legend>{locale !== 'it' && !hasTranslation(form.translations[locale]) && <p>{t('cms.translationMissing')}</p>}
          <label>{t('admin.editorial.title')} {locale.toUpperCase()}<input required={locale === 'it'} maxLength={255} value={form.translations[locale].title} onChange={(event) => translation(locale, 'title', event.target.value)} /></label>
          <label>{t('admin.editorial.intro')} {locale.toUpperCase()}<textarea aria-label={`${t('admin.editorial.intro')} ${locale.toUpperCase()}`} maxLength={20000} value={form.translations[locale].excerpt || ''} onChange={(event) => translation(locale, 'excerpt', event.target.value)} /></label>
          <label>{type === 'videos' ? t('admin.editorial.videoUrl') : t('admin.editorial.body')} {locale.toUpperCase()}<textarea aria-label={`${type === 'videos' ? t('admin.editorial.videoUrl') : t('admin.editorial.body')} ${locale.toUpperCase()}`} rows={type === 'videos' ? 2 : 6} maxLength={60000} value={form.translations[locale].body} onChange={(event) => translation(locale, 'body', event.target.value)} /></label>
          <label>{t('admin.editorial.seoTitle')} {locale.toUpperCase()}<input maxLength={255} value={form.translations[locale].seoTitle || ''} onChange={(event) => translation(locale, 'seoTitle', event.target.value)} /></label>
          <label>{t('admin.editorial.seoDescription')} {locale.toUpperCase()}<textarea aria-label={`${t('admin.editorial.seoDescription')} ${locale.toUpperCase()}`} maxLength={320} value={form.translations[locale].seoDescription || ''} onChange={(event) => translation(locale, 'seoDescription', event.target.value)} /></label>
        </fieldset>)}
        <div className="admin-event-form__actions"><button disabled={busy}>{t('admin.editorial.save')}</button><button type="button" disabled={busy} onClick={() => { if (confirmLeave()) { setForm(null); onDone?.() } }}>{t('admin.editorial.cancel')}</button></div>
      </form>}
  </section>
}
