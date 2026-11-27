import { useEffect, useId, useState } from 'react'
import { editorialApi, mediaApi } from '../api/client'
import { hasTranslation } from './translations'
import MediaPicker from './MediaPicker'
import useUnsavedChanges from './useUnsavedChanges'
import { useTranslation } from 'react-i18next'
import { contentTypes, useAdminNavigation } from './AdminNavigation'
import AdminDataTable from './AdminDataTable'
import { AdvancedFields, FormGuide, TranslationSection } from './FormSections'
import AssignedImages from './AssignedImages'

const blank = () => ({ slug: '', status: 'draft', sortOrder: 0, coverMediaId: null, translations: { it: { title: '', body: '' }, en: { title: '', body: '' }, de: { title: '', body: '' } } })
const normalized = (item, slug = '') => { const initial = blank(); return { ...initial, ...item, slug: item?.slug || slug, translations: Object.fromEntries(['it','en','de'].map(locale => [locale, { ...initial.translations[locale], ...item?.translations?.[locale] }])) } }

export default function EditorialAdmin({ csrfToken, fixedEntry = null }) {
  const { t } = useTranslation()
  const { route, navigate } = useAdminNavigation()
  const headingId = useId()
  const type = fixedEntry ? 'pages' : route.type
  const [items, setItems] = useState([])
  const [media, setMedia] = useState([])
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [original, setOriginal] = useState('')
  const isEditor = ['new','edit'].includes(route.view)
  useUnsavedChanges(isEditor && form !== null && JSON.stringify(form) !== original)
  useEffect(() => {
    let active = true
    setLoading(true); setError(''); setForm(null)
    editorialApi.list(type).then(data => {
      if (!active) return
      setItems(data)
      if (route.view !== 'list') {
        const item = fixedEntry ? [fixedEntry.slug, ...(fixedEntry.aliases || [])].map(slug => data.find(row => row.slug === slug)).find(Boolean) : route.view === 'new' ? null : data.find(row => String(row.id) === route.id)
        if (!fixedEntry && route.view !== 'new' && !item) { setError('load'); return }
        const next = normalized(item, fixedEntry?.slug)
        setForm(next); setOriginal(JSON.stringify(next))
      }
    }).catch(() => { if (active) setError('load') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [type, fixedEntry, route.view, route.id])
  useEffect(() => { let active = true; mediaApi.list().then(data => { if (active) setMedia(data.filter(item => item.approved)) }).catch(() => { if (active) setError('media') }); return () => { active = false } }, [])
  const field = (name, value) => setForm(current => ({ ...current, [name]: value }))
  const translation = (locale, name, value) => setForm(current => ({ ...current, translations: { ...current.translations, [locale]: { ...current.translations[locale], [name]: value } } }))
  const list = (force = false) => navigate({ view: 'list', id: '' }, { force })
  async function save(event) {
    event.preventDefault(); setBusy(true); setError('')
    const translations = Object.fromEntries(Object.entries(form.translations).filter(([locale, value]) => locale === 'it' || hasTranslation(value)))
    try { await editorialApi.save(type, form.id, { ...form, sortOrder: Number(form.sortOrder), translations, removeTranslations: ['en', 'de'].filter(locale => !hasTranslation(form.translations[locale])) }, csrfToken); list(true) }
    catch { setError(t('admin.editorial.saveError')) }
    finally { setBusy(false) }
  }
  async function archive(item) {
    if (!window.confirm(t('admin.editorial.confirm'))) return
    setBusy(true)
    try { await editorialApi.archive(type, item.id, csrfToken); setItems(await editorialApi.list(type)) }
    catch { setError(t('admin.editorial.archiveError')) }
    finally { setBusy(false) }
  }
  const textField = (locale, key, multiline = false, limit = 255) => {
    const label = t('admin.editorial.' + (key === 'excerpt' ? 'intro' : key === 'body' && type === 'videos' ? 'videoUrl' : key)) + ' ' + locale.toUpperCase()
    return <label key={key}>{label}{multiline ? <textarea aria-label={label} rows={key === 'body' ? 6 : 3} maxLength={limit} value={form.translations[locale][key] || ''} onChange={e => translation(locale, key, e.target.value)} /> : <input required={key === 'title' && locale === 'it'} maxLength={limit} value={form.translations[locale][key] || ''} onChange={e => translation(locale, key, e.target.value)} />}</label>
  }
  return <section className="admin-events" aria-labelledby={headingId}>
    <header className="admin-toolbar"><h2 id={headingId}>{fixedEntry ? t(fixedEntry.labelKey) : t('admin.editorial.heading')}</h2>{route.view !== 'list' && <button type="button" disabled={busy} onClick={() => list()}>{t('admin.ui.backToList')}</button>}</header>
    {route.view === 'list' && !fixedEntry && <><label>{t('admin.editorial.section')}<select value={type} onChange={e => navigate({ type: e.target.value, view: 'list', id: '' })}>{contentTypes.map(key => <option key={key} value={key}>{t('admin.editorial.' + key)}</option>)}</select></label><button type="button" onClick={() => navigate({ view: 'new', id: '' })}>{t('admin.editorial.new')}</button></>}
    {error && <p role="alert" className="admin-error">{error === 'load' ? t('admin.editorial.load') : error === 'media' ? t('admin.editorial.mediaLoad') : error}</p>}
    {loading && <p role="status">{t('admin.loading')}</p>}
    {route.view === 'list' && !loading && <AdminDataTable caption={t('admin.editorial.heading')} rows={items} columns={[
      { key: 'title', label: t('admin.ui.name'), render: item => item.translations.it?.title || item.slug },
      { key: 'status', label: t('admin.statusLabel'), render: item => t('admin.status.' + item.status) },
      { key: 'actions', label: t('admin.ui.actions'), render: item => <div className="admin-row-actions"><button type="button" onClick={() => navigate({ view: 'detail', id: String(item.id) })}>{t('admin.ui.view')}</button><button type="button" onClick={() => navigate({ view: 'edit', id: String(item.id) })}>{t('admin.edit')}</button>{item.status !== 'archived' && <button type="button" disabled={busy} onClick={() => archive(item)}>{t('admin.editorial.archive')}</button>}</div> },
    ]} />}
    {route.view === 'detail' && form && <article className="admin-record"><p>{t('admin.status.' + form.status)}</p>{!form.id && <p>{t('admin.ui.defaultContent')}</p>}{['it','en','de'].map(locale => <section key={locale} lang={locale}><h3>{t('lang.' + locale)}</h3><h4>{form.translations[locale].title}</h4><p>{form.translations[locale].excerpt}</p><p className="admin-prose">{form.translations[locale].body}</p><p>{form.translations[locale].seoTitle}</p><p>{form.translations[locale].seoDescription}</p></section>)}<AssignedImages items={media} ids={form.coverMediaId ? [form.coverMediaId] : []} caption={t('admin.editorial.cover')} /><button type="button" onClick={() => navigate({ view: form.id ? 'edit' : 'new' })}>{t(form.id ? 'admin.edit' : 'admin.editorial.new')}</button></article>}
    {isEditor && form && <form className="admin-event-form" onSubmit={save}><fieldset className="admin-form-fields" disabled={busy}>
      <h3>{t(form.id ? 'admin.edit' : 'admin.editorial.new')}</h3><FormGuide />
      {fixedEntry ? <input type="hidden" value={form.slug} readOnly /> : <label>{t('admin.editorial.slug')}<input aria-label={t('admin.editorial.slug')} aria-describedby={`${headingId}-slug-help`} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={160} value={form.slug} onChange={e => field('slug', e.target.value)} /><small id={`${headingId}-slug-help`}>{t('admin.ui.slugHelp')}</small></label>}
      <label>{t('admin.editorial.status')}<select value={form.status} onChange={e => field('status', e.target.value)}>{['draft','published','archived'].map(status => <option key={status} value={status}>{t('admin.status.' + status)}</option>)}</select></label>
      <p>{t('cms.translationInfo')}</p>
      {['it','en','de'].map(locale => <TranslationSection locale={locale} key={locale}>{locale !== 'it' && !hasTranslation(form.translations[locale]) && <p>{t('cms.translationMissing')}</p>}
        {textField(locale,'title')}{textField(locale,'excerpt',true,20000)}{textField(locale,'body',true,60000)}
        <AdvancedFields label={t('admin.ui.seo')}>{textField(locale,'seoTitle')}{textField(locale,'seoDescription',true,320)}</AdvancedFields>
      </TranslationSection>)}
      <AdvancedFields label={t('admin.ui.images')}><MediaPicker items={media} value={form.coverMediaId} onChange={id => field('coverMediaId', id)} label={t('admin.editorial.cover')} disabled={busy} /></AdvancedFields>
      <AdvancedFields><label>{t('admin.editorial.order')}<input type="number" min="-100000" max="100000" value={form.sortOrder} onChange={e => field('sortOrder', e.target.value)} /></label></AdvancedFields>
      <div className="admin-event-form__actions"><button disabled={busy}>{t('admin.editorial.save')}</button><button type="button" disabled={busy} onClick={() => list()}>{t('admin.editorial.cancel')}</button></div>
    </fieldset></form>}
  </section>
}
