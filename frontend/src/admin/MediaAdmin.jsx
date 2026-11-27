import { useCallback, useEffect, useState } from 'react'
import { mediaApi } from '../api/client'
import useUnsavedChanges from './useUnsavedChanges'
import { useTranslation } from 'react-i18next'
import { useAdminNavigation } from './AdminNavigation'
import AdminDataTable from './AdminDataTable'
import ImagePreviewDialog from './ImagePreviewDialog'
import { AdvancedFields, FormGuide } from './FormSections'
import MediaMetadataForm from './MediaMetadataForm'

export default function MediaAdmin({ csrfToken }) {
  const { t } = useTranslation()
  const { route, navigate } = useAdminNavigation()
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [dirty, setDirty] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [preview, setPreview] = useState(null)
  useUnsavedChanges(dirty && route.view === 'new')
  const refresh = useCallback(async () => {
    setLoading(true)
    try { setItems(await mediaApi.list()); setError('') }
    catch { setError('load') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => { setDirty(false) }, [route.view])
  const selected = items.find(item => String(item.id) === route.id)
  const shown = items.filter(item => (!category || item.category === category) && [item.title, item.alt_it, item.alt_en, item.alt_de].join(' ').toLowerCase().includes(query.toLowerCase()))
  const list = () => navigate({ view: 'list', id: '' })
  async function upload(event) {
    event.preventDefault(); setBusy(true); setError('')
    try { await mediaApi.upload(new FormData(event.currentTarget), csrfToken); setDirty(false); await refresh(); navigate({ view: 'list', id: '' }, { force: true }) }
    catch { setError(t('admin.editorial.uploadError')) }
    finally { setBusy(false) }
  }
  async function approve(item) {
    if (item.approved && !window.confirm(t('media.withdrawConfirm', { count: item.usages?.length || 0 }))) return
    setBusy(true); setError('')
    try {
      const updated = await mediaApi.approve(item.id, !item.approved, csrfToken)
      setItems(current => current.map(value => value.id === updated.id ? { ...value, ...updated } : value))
    }
    catch { setError(t('admin.editorial.mediaStateError')) }
    finally { setBusy(false) }
  }
  async function saveMetadata(values) {
    setBusy(true); setError('')
    try {
      const updated = await mediaApi.update(selected.id, values, csrfToken)
      setItems(current => current.map(item => item.id === updated.id ? { ...item, ...updated } : item))
      navigate({ view: 'detail', id: String(updated.id) }, { force: true })
    } catch { setError(t('admin.editorial.mediaSaveError')) }
    finally { setBusy(false) }
  }
  async function remove(item) {
    if (!window.confirm(t('admin.editorial.mediaDeleteConfirm'))) return
    setBusy(true); setError('')
    try { await mediaApi.remove(item.id, csrfToken); await refresh(); navigate({ view: 'list', id: '' }, { force: true }) }
    catch { setError(t('admin.editorial.mediaDeleteError')) }
    finally { setBusy(false) }
  }
  return <section className="admin-events" aria-labelledby="media-heading">
    <header className="admin-toolbar"><h2 id="media-heading">{t('admin.editorial.media')}</h2>{route.view === 'list' ? <button type="button" onClick={() => navigate({ view: 'new', id: '' })}>{t('admin.editorial.upload')}</button> : <button type="button" disabled={busy} onClick={list}>{t('admin.ui.backToList')}</button>}</header>
    <p>{t('admin.editorial.mediaInfo')}</p>
    {error && <p className="admin-error" role="alert">{error === 'load' ? t('admin.editorial.mediaLoad') : error}</p>}
    {loading && <p role="status">{t('admin.loading')}</p>}
    {route.view === 'new' && <form className="admin-event-form" onSubmit={upload} onChange={() => setDirty(true)}><fieldset className="admin-form-fields" disabled={busy}>
      <h3>{t('admin.editorial.upload')}</h3><FormGuide kind="media" />
      <label>{t('admin.editorial.file')}<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
      <label>{t('admin.editorial.mediaTitle')}<input name="title" maxLength={255} /></label>
      <label>{t('admin.editorial.altIt')}<input name="alt_it" maxLength={255} required /><small>{t('admin.ui.altHelp')}</small></label>
      <label>{t('admin.editorial.category')}<select name="category">{['museum','casa','eventi','presepe','hero'].map(key => <option key={key} value={key}>{t('media.categories.' + key)}</option>)}</select></label>
      <AdvancedFields label={t('admin.ui.translations')}><label>{t('admin.editorial.altEn')}<input name="alt_en" maxLength={255} /></label><label>{t('admin.editorial.altDe')}<input name="alt_de" maxLength={255} /></label></AdvancedFields>
      <div className="admin-event-form__actions"><button disabled={busy}>{t('admin.editorial.upload')}</button><button type="button" disabled={busy} onClick={list}>{t('admin.cancel')}</button></div>
    </fieldset></form>}
    {route.view === 'list' && <><div className="admin-filters"><label>{t('media.search')}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label><label>{t('admin.editorial.category')}<select value={category} onChange={e => setCategory(e.target.value)}><option value="">{t('media.allCategories')}</option>{[...new Set(items.map(item => item.category))].map(key => <option key={key} value={key}>{t('media.categories.' + key, { defaultValue: key })}</option>)}</select></label></div>
      {!loading && <AdminDataTable searchable={false} caption={t('admin.editorial.media')} rows={shown} columns={[
        { key: 'title', label: t('admin.ui.name'), render: item => item.title || item.alt_it },
        { key: 'category', label: t('admin.editorial.category'), render: item => t('media.categories.' + item.category, { defaultValue: item.category }) },
        { key: 'status', label: t('admin.statusLabel'), render: item => t(item.approved ? 'admin.editorial.approved' : 'admin.editorial.unapproved') },
        { key: 'usages', label: t('media.usages'), render: item => (item.usages || []).map(use => use.slug + ' (' + use.role + ')').join(', ') || t('media.notAssigned') },
        { key: 'actions', label: t('admin.ui.actions'), render: item => <div className="admin-row-actions"><button type="button" onClick={() => setPreview(item)}>{t('admin.ui.preview')}</button><button type="button" onClick={() => navigate({ view: 'detail', id: String(item.id) })}>{t('admin.ui.view')}</button><button type="button" onClick={() => navigate({ view: 'edit', id: String(item.id) })}>{t('admin.edit')}</button></div> },
      ]} />}</>}
    {['detail','edit'].includes(route.view) && !loading && (selected ? <article className="admin-record"><h3>{selected.title || selected.alt_it}</h3><dl>
      {['alt_it','alt_en','alt_de'].map((key, index) => <div key={key}><dt>{t(['admin.editorial.altIt','admin.editorial.altEn','admin.editorial.altDe'][index])}</dt><dd>{selected[key] || '—'}</dd></div>)}
      <div><dt>{t('admin.editorial.category')}</dt><dd>{t('media.categories.' + selected.category, { defaultValue: selected.category })}</dd></div><div><dt>{t('admin.statusLabel')}</dt><dd>{t(selected.approved ? 'admin.editorial.approved' : 'admin.editorial.unapproved')}</dd></div>
      <div><dt>{t('media.usages')}</dt><dd>{(selected.usages || []).map(use => use.slug + ' (' + use.role + ')').join(', ') || t('media.notAssigned')}</dd></div></dl>
      {selected.sourceUrl && <a href={selected.sourceUrl} target="_blank" rel="noopener noreferrer">{t('media.source')}</a>}
      {route.view === 'edit' && <MediaMetadataForm key={selected.id} item={selected} busy={busy} onSave={saveMetadata} onCancel={() => navigate({ view: 'detail' })} />}
      <div className="admin-row-actions"><button type="button" onClick={() => setPreview(selected)}>{t('admin.ui.preview')}</button>{route.view === 'detail' ? <button type="button" onClick={() => navigate({ view: 'edit' })}>{t('admin.edit')}</button> : <><button type="button" disabled={busy} onClick={() => approve(selected)}>{t(selected.approved ? 'admin.editorial.withdraw' : 'admin.editorial.approve')}</button><button type="button" disabled={busy} onClick={() => remove(selected)}>{t('admin.editorial.delete')}</button></>}</div>
    </article> : <p role="alert">{t('admin.ui.notFound')}</p>)}
    {preview && <ImagePreviewDialog item={preview} onClose={() => setPreview(null)} />}
  </section>
}
