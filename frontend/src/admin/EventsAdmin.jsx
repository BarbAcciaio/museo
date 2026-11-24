import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { assignmentsApi, contentApi, mediaApi } from '../api/client'
import { hasTranslation } from './translations'
import MediaPicker from './MediaPicker'
import useUnsavedChanges from './useUnsavedChanges'
import { eventPreview } from './eventPreview'

const blankTranslation = () => ({ title: '', excerpt: '', body: '', location: '', seoTitle: '', seoDescription: '', altText: '' })

const blankEvent = () => ({
  slug: '', category: '', status: 'draft', eventStartAt: '', eventEndAt: '',
  sortOrder: 0, featured: false,
  translations: { it: blankTranslation(), en: blankTranslation(), de: blankTranslation() },
})

const localDate = (value) => value ? value.replace(' ', 'T').slice(0, 16) : ''

function EventsAdmin({ csrfToken }) {
  const { t } = useTranslation()
  const [events, setEvents] = useState([])
  const [status, setStatus] = useState('')
  const [category, setCategory] = useState('')
  const [year, setYear] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(blankEvent)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [previewLocale, setPreviewLocale] = useState('')
  const [covers, setCovers] = useState([])
  const [gallery, setGallery] = useState([])
  const [original, setOriginal] = useState('')
  const [galleryLoaded, setGalleryLoaded] = useState(true)
  const confirmLeave = useUnsavedChanges(editing !== null && JSON.stringify({ form, gallery }) !== original)

  const refresh = useCallback(async () => {
    try {
      setEvents(await contentApi.events({ status, category, year }))
      setError('')
    } catch {
      setError(t('admin.eventsLoadError'))
    }
  }, [category, status, t, year])

  useEffect(() => { void refresh() }, [refresh])

  async function startEdit(event = null) {
    if (!confirmLeave()) return
    let images = []
    setGalleryLoaded(false)
    try { if (event?.id) images = (await assignmentsApi.adminGallery(event.id)).mediaIds || [] } catch { setError(t('media.loadError')); return } finally { setGalleryLoaded(true) }
    mediaApi.list().then((items) => setCovers(items.filter((item) => item.approved))).catch(() => setError(t('admin.editorial.imageLoad')))
    setEditing(event?.id ?? 0)
    const data = event ? {
      ...event,
      eventStartAt: localDate(event.eventStartAt),
      eventEndAt: localDate(event.eventEndAt),
      translations: {
        it: { ...blankTranslation(), ...event.translations.it },
        en: { ...blankTranslation(), ...event.translations.en },
        de: { ...blankTranslation(), ...event.translations.de },
      },
    } : blankEvent()
    setForm(data)
    setGallery(images)
    setOriginal(JSON.stringify({ form: data, gallery: images }))
    setError('')
  }

  function setField(name, value) { setForm((current) => ({ ...current, [name]: value })) }
  function setTranslation(locale, field, value) {
    setForm((current) => ({ ...current, translations: { ...current.translations, [locale]: { ...current.translations[locale], [field]: value } } }))
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const payload = {
      ...form,
      eventStartAt: form.eventStartAt || null,
      eventEndAt: form.eventEndAt || null,
      sortOrder: Number(form.sortOrder),
      removeTranslations: ['en', 'de'].filter((locale) => !hasTranslation(form.translations[locale])),
      translations: Object.fromEntries(Object.entries(form.translations).filter(([locale, values]) => locale === 'it' || hasTranslation(values)).map(([locale, values]) => [locale, { ...values, excerpt: values.excerpt || '', body: values.body || '', location: values.location || '' }])),
    }
    try {
      const saved = editing ? await contentApi.updateEvent(editing, payload, csrfToken) : await contentApi.createEvent(payload, csrfToken)
      setEditing(saved.id)
      if (JSON.stringify(gallery) !== JSON.stringify(JSON.parse(original || '{}').gallery || [])) await assignmentsApi.saveGallery(saved.id, gallery, csrfToken)
      setEditing(null)
      await refresh()
    } catch {
      setError(t('admin.eventSaveError'))
    } finally {
      setBusy(false)
    }
  }

  async function archive(event) {
    if (!window.confirm(t('admin.archiveConfirm'))) return
    setBusy(true)
    try {
      await contentApi.archiveEvent(event.id, csrfToken)
      await refresh()
    } catch {
      setError(t('admin.eventSaveError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="admin-events" aria-labelledby="events-heading">
      <header className="admin-events__header">
        <h2 id="events-heading">{t('admin.eventsHeading')}</h2>
        <button type="button" onClick={() => startEdit()} disabled={busy}>{t('admin.newEvent')}</button>
      </header>
      <label htmlFor="event-status-filter">{t('admin.filterStatus')}</label>
      <select id="event-status-filter" value={status} onChange={(event) => setStatus(event.target.value)}>
        <option value="">{t('admin.allStatuses')}</option>
        {['draft', 'published', 'archived'].map((value) => <option key={value} value={value}>{t(`admin.status.${value}`)}</option>)}
      </select>
      <label htmlFor="event-category-filter">{t('admin.filterCategory')}</label>
      <input id="event-category-filter" value={category} onChange={(event) => setCategory(event.target.value)} maxLength={80} />
      <label htmlFor="event-year-filter">{t('admin.filterYear')}</label>
      <input id="event-year-filter" type="number" min="1900" max="2200" value={year} onChange={(event) => setYear(event.target.value)} />
      {error && <p className="admin-error" role="alert">{error}</p>}
      {editing === null && <ul className="admin-event-list">
        {events.map((item) => <li key={item.id}>
          <div><strong>{item.title || item.slug}</strong><span>{t(`admin.status.${item.status}`)} · {item.category}</span></div>
          <button type="button" onClick={async () => startEdit(await contentApi.event(item.id))}>{t('admin.edit')}</button>
          {item.status !== 'archived' && <button type="button" onClick={() => archive(item)} disabled={busy}>{t('admin.archive')}</button>}
        </li>)}
        {events.length === 0 && <li>{t('admin.noEvents')}</li>}
      </ul>}
      {editing !== null && <form className="admin-event-form" onSubmit={save}>
        <label>{t('admin.slug')}<input required maxLength={160} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(event) => setField('slug', event.target.value)} /></label>
        <label>{t('admin.category')}<input required maxLength={80} list="event-category-options" value={form.category} onChange={event => setField('category', event.target.value)} /></label>
        <datalist id="event-category-options">{[...new Set(events.map(event=>event.category))].map(value=><option key={value} value={value} />)}</datalist>
        <label>{t('admin.statusLabel')}<select value={form.status} onChange={(event) => setField('status', event.target.value)}>{['draft', 'published', 'archived'].map((value) => <option key={value} value={value}>{t(`admin.status.${value}`)}</option>)}</select></label>
        <label>{t('admin.startDate')}<input type="datetime-local" value={form.eventStartAt || ''} onChange={(event) => setField('eventStartAt', event.target.value)} /></label>
        <label>{t('admin.endDate')}<input type="datetime-local" value={form.eventEndAt || ''} onChange={(event) => setField('eventEndAt', event.target.value)} /></label>
        <MediaPicker items={covers} value={form.coverMediaId} onChange={value => setField('coverMediaId', value)} label={t('admin.editorial.cover')} disabled={busy} />
        <MediaPicker items={covers} value={gallery} onChange={setGallery} label={t('media.eventGallery')} multiple disabled={busy || !galleryLoaded} />
        {['it', 'en', 'de'].map((locale) => <fieldset className="admin-translation" key={locale}>
          <legend>{t(`lang.${locale}`)}</legend>
          <label>{t(locale === 'it' ? 'admin.titleIt' : locale === 'en' ? 'admin.titleEn' : 'admin.titleDe')}<input required={locale === 'it'} maxLength={255} value={form.translations[locale].title} onChange={(event) => setTranslation(locale, 'title', event.target.value)} /></label>
          <label>{t('admin.excerpt')}<textarea aria-label={`${t('admin.excerpt')} ${locale.toUpperCase()}`} maxLength={20000} value={form.translations[locale].excerpt || ''} onChange={(event) => setTranslation(locale, 'excerpt', event.target.value)} /></label>
          <label>{t('admin.body')}<textarea aria-label={`${t('admin.body')} ${locale.toUpperCase()}`} maxLength={60000} rows={6} value={form.translations[locale].body || ''} onChange={(event) => setTranslation(locale, 'body', event.target.value)} /></label>
          <label>{t('admin.location')}<input maxLength={255} value={form.translations[locale].location || ''} onChange={(event) => setTranslation(locale, 'location', event.target.value)} /></label>
          <label>{t('admin.seoTitle')}<input maxLength={255} value={form.translations[locale].seoTitle || ''} onChange={(event) => setTranslation(locale, 'seoTitle', event.target.value)} /></label>
          <label>{t('admin.seoDescription')}<textarea aria-label={`${t('admin.seoDescription')} ${locale.toUpperCase()}`} maxLength={320} value={form.translations[locale].seoDescription || ''} onChange={(event) => setTranslation(locale, 'seoDescription', event.target.value)} /></label>
          <label>{t('admin.altText')}<input maxLength={255} value={form.translations[locale].altText || ''} onChange={(event) => setTranslation(locale, 'altText', event.target.value)} /></label>
        </fieldset>)}
        <label className="admin-checkbox"><input type="checkbox" checked={form.featured} onChange={(event) => setField('featured', event.target.checked)} />{t('admin.featured')}</label>
        <label>{t('admin.order')}<input type="number" min="-100000" max="100000" value={form.sortOrder} onChange={(event) => setField('sortOrder', event.target.value)} /></label>
        <label>{t('admin.editorial.preview')}
          <select value={previewLocale} onChange={(event) => setPreviewLocale(event.target.value)}>
            <option value="">{t('admin.editorial.noPreview')}</option>
            {['it', 'en', 'de'].map((locale) => <option key={locale} value={locale}>{t(`lang.${locale}`)}</option>)}
          </select>
        </label>
        {previewLocale && (() => {
          const preview = eventPreview(form, previewLocale)
          return <article aria-label={t('admin.editorial.preview')} className="admin-translation">
            <h3>{preview.title}</h3>
            {preview.eventStartAt && <p>{preview.eventStartAt.replace('T', ' ')}</p>}
            {preview.location && <p>{preview.location}</p>}
            {preview.excerpt && <p>{preview.excerpt}</p>}
            {preview.body && <p style={{ whiteSpace: 'pre-wrap' }}>{preview.body}</p>}
          </article>
        })()}
        <div className="admin-event-form__actions">
          <button type="submit" disabled={busy}>{t('admin.save')}</button>
          <button type="button" onClick={() => { if (confirmLeave()) setEditing(null) }} disabled={busy}>{t('admin.cancel')}</button>
        </div>
      </form>}
    </section>
  )
}

export default EventsAdmin
