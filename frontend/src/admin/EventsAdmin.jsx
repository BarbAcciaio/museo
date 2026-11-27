import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { assignmentsApi, contentApi, mediaApi } from '../api/client'
import { hasTranslation } from './translations'
import MediaPicker from './MediaPicker'
import useUnsavedChanges from './useUnsavedChanges'
import { eventPreview } from './eventPreview'
import { useAdminNavigation } from './AdminNavigation'
import AdminDataTable from './AdminDataTable'
import { AdvancedFields, FormGuide, TranslationSection } from './FormSections'
import AssignedImages from './AssignedImages'

const blankTranslation = () => ({ title: '', excerpt: '', body: '', location: '', seoTitle: '', seoDescription: '', altText: '' })
const blankEvent = () => ({ slug: '', category: '', status: 'draft', eventStartAt: '', eventEndAt: '', sortOrder: 0, featured: false, translations: { it: blankTranslation(), en: blankTranslation(), de: blankTranslation() } })
const localDate = value => value ? value.replace(' ', 'T').slice(0, 16) : ''

export default function EventsAdmin({ csrfToken }) {
  const { t } = useTranslation()
  const { route, navigate } = useAdminNavigation()
  const [events, setEvents] = useState([])
  const [filters, setFilters] = useState({ status: '', category: '', year: '' })
  const [form, setForm] = useState(null)
  const [gallery, setGallery] = useState([])
  const [covers, setCovers] = useState([])
  const [original, setOriginal] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [previewLocale, setPreviewLocale] = useState('')
  const listRequest = useRef(0)
  const isEditor = ['new', 'edit'].includes(route.view)
  useUnsavedChanges(isEditor && form !== null && JSON.stringify({ form, gallery }) !== original)

  const refresh = useCallback(async () => {
    const request = ++listRequest.current
    setLoading(true)
    try { const data = await contentApi.events(filters); if (request === listRequest.current) { setEvents(data); setError('') } }
    catch { if (request === listRequest.current) setError(t('admin.eventsLoadError')) }
    finally { if (request === listRequest.current) setLoading(false) }
  }, [filters, t])
  useEffect(() => { if (route.view === 'list') void refresh(); return () => { listRequest.current += 1 } }, [refresh, route.view])
  useEffect(() => {
    let active = true
    setForm(null); setPreviewLocale(''); setError('')
    if (route.view === 'list') return
    setLoading(true)
    Promise.all([
      route.view === 'new' ? null : contentApi.event(route.id),
      route.view === 'new' ? { mediaIds: [] } : assignmentsApi.adminGallery(route.id),
      mediaApi.list(),
    ]).then(([event, images, media]) => {
      if (!active) return
      const data = event ? { ...blankEvent(), ...event, eventStartAt: localDate(event.eventStartAt), eventEndAt: localDate(event.eventEndAt), translations: Object.fromEntries(['it', 'en', 'de'].map(locale => [locale, { ...blankTranslation(), ...event.translations?.[locale] }])) } : blankEvent()
      setForm(data); setGallery(images.mediaIds || []); setCovers(media.filter(item => item.approved))
      setOriginal(JSON.stringify({ form: data, gallery: images.mediaIds || [] }))
    }).catch(() => { if (active) setError('load') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [route.id, route.view])

  const field = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const translation = (locale, key, value) => setForm(current => ({ ...current, translations: { ...current.translations, [locale]: { ...current.translations[locale], [key]: value } } }))
  const list = () => navigate({ view: 'list', id: '' })
  async function save(e) {
    e.preventDefault(); setBusy(true); setError('')
    const payload = { ...form, eventStartAt: form.eventStartAt || null, eventEndAt: form.eventEndAt || null, sortOrder: Number(form.sortOrder), removeTranslations: ['en', 'de'].filter(locale => !hasTranslation(form.translations[locale])), translations: Object.fromEntries(Object.entries(form.translations).filter(([locale, values]) => locale === 'it' || hasTranslation(values))) }
    try {
      const saved = form.id ? await contentApi.updateEvent(form.id, payload, csrfToken) : await contentApi.createEvent(payload, csrfToken)
      // Keep the ID when a subsequent gallery write fails, so retry updates this event.
      setForm(current => ({ ...current, id: saved.id }))
      if (JSON.stringify(gallery) !== JSON.stringify(JSON.parse(original).gallery)) await assignmentsApi.saveGallery(saved.id, gallery, csrfToken)
      navigate({ view: 'list', id: '' }, { force: true })
    } catch { setError(t('admin.eventSaveError')) }
    finally { setBusy(false) }
  }
  async function archive(item) {
    if (!window.confirm(t('admin.archiveConfirm'))) return
    setBusy(true)
    try { await contentApi.archiveEvent(item.id, csrfToken); await refresh() }
    catch { setError(t('admin.eventSaveError')) }
    finally { setBusy(false) }
  }
  const input = (locale, key, { multiline = false, maxLength = 255 } = {}) => <label key={key}>{t(key === 'title' ? locale === 'it' ? 'admin.titleIt' : locale === 'en' ? 'admin.titleEn' : 'admin.titleDe' : 'admin.' + key)}
    {multiline ? <textarea aria-label={t('admin.' + key) + ' ' + locale.toUpperCase()} maxLength={maxLength} rows={key === 'body' ? 6 : 3} value={form.translations[locale][key] || ''} onChange={e => translation(locale, key, e.target.value)} /> : <input required={key === 'title' && locale === 'it'} maxLength={maxLength} value={form.translations[locale][key] || ''} onChange={e => translation(locale, key, e.target.value)} />}
  </label>

  return <section className="admin-events" aria-labelledby="events-heading">
    <header className="admin-toolbar"><h2 id="events-heading">{t('admin.eventsHeading')}</h2>{route.view === 'list' ? <button type="button" onClick={() => navigate({ view: 'new', id: '' })}>{t('admin.newEvent')}</button> : <button type="button" disabled={busy} onClick={list}>{t('admin.ui.backToList')}</button>}</header>
    {route.view === 'list' && <div className="admin-filters">
      <label>{t('admin.filterStatus')}<select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}><option value="">{t('admin.allStatuses')}</option>{['draft', 'published', 'archived'].map(value => <option key={value} value={value}>{t('admin.status.' + value)}</option>)}</select></label>
      <label>{t('admin.filterCategory')}<input value={filters.category} maxLength={80} onChange={e => setFilters({ ...filters, category: e.target.value })} /></label>
      <label>{t('admin.filterYear')}<input type="number" min="1900" max="2200" value={filters.year} onChange={e => setFilters({ ...filters, year: e.target.value })} /></label>
    </div>}
    {error && <p className="admin-error" role="alert">{error === 'load' ? t('admin.eventsLoadError') : error}</p>}
    {loading && <p role="status">{t('admin.loading')}</p>}
    {route.view === 'list' && !loading && <AdminDataTable caption={t('admin.eventsHeading')} rows={events} empty={t('admin.noEvents')} columns={[
      { key: 'title', label: t('admin.ui.name'), render: item => item.title || item.slug },
      { key: 'status', label: t('admin.statusLabel'), render: item => t('admin.status.' + item.status) + ' · ' + item.category },
      { key: 'actions', label: t('admin.ui.actions'), render: item => <div className="admin-row-actions"><button type="button" onClick={() => navigate({ view: 'detail', id: String(item.id) })}>{t('admin.ui.view')}</button><button type="button" onClick={() => navigate({ view: 'edit', id: String(item.id) })}>{t('admin.edit')}</button>{item.status !== 'archived' && <button type="button" onClick={() => archive(item)} disabled={busy}>{t('admin.archive')}</button>}</div> },
    ]} />}
    {route.view === 'detail' && form && <article className="admin-record"><h3>{form.translations.it.title}</h3><p>{t('admin.status.' + form.status)} · {form.category}</p><p>{form.eventStartAt} {form.eventEndAt}</p>
      {['it', 'en', 'de'].map(locale => <section key={locale} lang={locale}><h4>{t('lang.' + locale)}</h4><h5>{form.translations[locale].title}</h5><p>{form.translations[locale].excerpt}</p><p className="admin-prose">{form.translations[locale].body}</p><p>{form.translations[locale].location}</p></section>)}
      <AssignedImages items={covers} ids={form.coverMediaId ? [form.coverMediaId] : []} caption={t('admin.editorial.cover')} /><AssignedImages items={covers} ids={gallery} caption={t('media.eventGallery')} />
      <AdvancedFields label={t('admin.ui.seo')}>{['it','en','de'].map(locale => <section key={locale}><h4>{t(`lang.${locale}`)}</h4><p>{form.translations[locale].seoTitle}</p><p>{form.translations[locale].seoDescription}</p><p>{form.translations[locale].altText}</p></section>)}</AdvancedFields>
      <button type="button" onClick={() => navigate({ view: 'edit' })}>{t('admin.edit')}</button></article>}
    {isEditor && form && <form className="admin-event-form" onSubmit={save}><fieldset className="admin-form-fields" disabled={busy}>
      <h3>{t(route.view === 'new' ? 'admin.newEvent' : 'admin.edit')}</h3><FormGuide kind="event" />
      <label>{t('admin.slug')}<input aria-label={t('admin.slug')} aria-describedby="event-slug-help" required maxLength={160} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={e => field('slug', e.target.value)} /><small id="event-slug-help">{t('admin.ui.slugHelp')}</small></label>
      <label>{t('admin.category')}<input required maxLength={80} list="event-categories" value={form.category} onChange={e => field('category', e.target.value)} /></label><datalist id="event-categories">{[...new Set(events.map(item => item.category))].map(value => <option key={value} value={value} />)}</datalist>
      <label>{t('admin.statusLabel')}<select value={form.status} onChange={e => field('status', e.target.value)}>{['draft', 'published', 'archived'].map(value => <option key={value} value={value}>{t('admin.status.' + value)}</option>)}</select></label>
      {['it', 'en', 'de'].map(locale => <TranslationSection locale={locale} key={locale}>
        {input(locale, 'title')}{input(locale, 'excerpt', { multiline: true, maxLength: 20000 })}{input(locale, 'body', { multiline: true, maxLength: 60000 })}{input(locale, 'location')}
        <AdvancedFields label={t('admin.ui.seo')}>{input(locale, 'seoTitle')}{input(locale, 'seoDescription', { multiline: true, maxLength: 320 })}{input(locale, 'altText')}</AdvancedFields>
      </TranslationSection>)}
      <AdvancedFields label={t('admin.ui.images')}><MediaPicker items={covers} value={form.coverMediaId} onChange={id => field('coverMediaId', id)} label={t('admin.editorial.cover')} disabled={busy} /><MediaPicker items={covers} value={gallery} onChange={setGallery} label={t('media.eventGallery')} multiple disabled={busy} /></AdvancedFields>
      <AdvancedFields><label>{t('admin.startDate')}<input type="datetime-local" value={form.eventStartAt} onChange={e => field('eventStartAt', e.target.value)} /></label><label>{t('admin.endDate')}<input type="datetime-local" value={form.eventEndAt} onChange={e => field('eventEndAt', e.target.value)} /></label>
        <label className="admin-checkbox"><input type="checkbox" checked={form.featured} onChange={e => field('featured', e.target.checked)} />{t('admin.featured')}</label><label>{t('admin.order')}<input type="number" min="-100000" max="100000" value={form.sortOrder} onChange={e => field('sortOrder', e.target.value)} /></label>
      </AdvancedFields>
      <label>{t('admin.editorial.preview')}<select value={previewLocale} onChange={e => setPreviewLocale(e.target.value)}><option value="">{t('admin.editorial.noPreview')}</option>{['it', 'en', 'de'].map(locale => <option key={locale} value={locale}>{t('lang.' + locale)}</option>)}</select></label>
      {previewLocale && (() => { const preview = eventPreview(form, previewLocale); return <article className="admin-record" aria-label={t('admin.editorial.preview')}><h3>{preview.title}</h3><p>{preview.eventStartAt} {preview.location}</p><p>{preview.excerpt}</p><p className="admin-prose">{preview.body}</p></article> })()}
      <div className="admin-event-form__actions"><button disabled={busy}>{t('admin.save')}</button><button type="button" disabled={busy} onClick={list}>{t('admin.cancel')}</button></div>
    </fieldset></form>}
  </section>
}
