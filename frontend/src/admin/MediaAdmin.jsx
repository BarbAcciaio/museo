import { useCallback, useEffect, useState } from 'react'
import { mediaApi } from '../api/client'
import MediaCollectionAdmin from './MediaCollectionAdmin'
import useUnsavedChanges from './useUnsavedChanges'
import { useTranslation } from 'react-i18next'

export default function MediaAdmin({ csrfToken }) {
  const { t } = useTranslation()
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  useUnsavedChanges(dirty)
  const refresh = useCallback(async () => { try { setItems(await mediaApi.list()) } catch { setError(t('admin.editorial.mediaLoad')) } }, [t])
  useEffect(() => { void refresh() }, [refresh])
  async function upload(event) {
    event.preventDefault(); setBusy(true); setError('')
    const form = event.currentTarget
    try { await mediaApi.upload(new FormData(form), csrfToken); form.reset(); setDirty(false); await refresh() }
    catch { setError(t('admin.editorial.uploadError')) }
    finally { setBusy(false) }
  }
  async function approve(item) {
    if (item.approved && !window.confirm(t('media.withdrawConfirm', { count: item.usages?.length || 0 }))) return
    setBusy(true); setError('')
    try { await mediaApi.approve(item.id, !item.approved, csrfToken); await refresh() }
    catch { setError(t('admin.editorial.mediaStateError')) }
    finally { setBusy(false) }
  }
  async function remove(item) {
    if (!window.confirm(t('admin.editorial.mediaDeleteConfirm'))) return
    setBusy(true); setError('')
    try { await mediaApi.remove(item.id, csrfToken); await refresh() }
    catch { setError(t('admin.editorial.mediaDeleteError')) }
    finally { setBusy(false) }
  }
  return <section className="admin-events" aria-labelledby="media-heading">
    <h2 id="media-heading">{t('admin.editorial.media')}</h2>
    <p>{t('admin.editorial.mediaInfo')}</p>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <form className="admin-event-form" onSubmit={upload} onChange={() => setDirty(true)}>
      <label>{t('admin.editorial.file')}<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
      <label>{t('admin.editorial.mediaTitle')}<input name="title" maxLength={255} /></label>
      <label>{t('admin.editorial.altIt')}<input name="alt_it" maxLength={255} required /></label>
      <label>{t('admin.editorial.altEn')}<input name="alt_en" maxLength={255} /></label>
      <label>{t('admin.editorial.altDe')}<input name="alt_de" maxLength={255} /></label>
      <label>{t('admin.editorial.category')}<select name="category"><option value="museum">{t('admin.editorial.museum')}</option><option value="casa">{t('admin.editorial.house')}</option><option value="eventi">{t('admin.editorial.events')}</option><option value="presepe">{t('admin.editorial.nativity')}</option><option value="hero">{t('media.categories.hero')}</option></select></label>
      <button disabled={busy}>{t('admin.editorial.upload')}</button>
    </form>
    <ul className="admin-event-list">{items.map((item) => <li key={item.id}><div><strong>{item.title || item.alt_it}</strong><span>{item.approved ? t('admin.editorial.approved') : t('admin.editorial.unapproved')} · {item.category}</span></div><img src={`/api/v1/admin/media/${item.id}/file`} alt={item.alt_it} width="96" />
      {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{t('media.source')}</a>}<span>{t('media.usages')}: {(item.usages || []).map(use => `${use.slug} (${use.role})`).join(', ') || t('media.notAssigned')}</span><button type="button" disabled={busy} onClick={() => approve(item)}>{item.approved ? t('admin.editorial.withdraw') : t('admin.editorial.approve')}</button>
      <button type="button" disabled={busy} onClick={() => remove(item)}>{t('admin.editorial.delete')}</button>
    </li>)}</ul>
    {['home-carousel','public-gallery','museum-background','house-background','gallery-background','contact-background'].map(slot=><MediaCollectionAdmin key={slot} slot={slot} onSaved={refresh} items={items} csrfToken={csrfToken} />)}
  </section>
}
