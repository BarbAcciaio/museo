import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { assignmentsApi } from '../api/client'
import MediaPicker from './MediaPicker'
import useUnsavedChanges from './useUnsavedChanges'
export default function MediaCollectionAdmin({ slot, items, csrfToken, onSaved }) {
  const { t } = useTranslation()
  const [form, setForm] = useState(null)
  const [original, setOriginal] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  useUnsavedChanges(form !== null && JSON.stringify(form) !== original)
  useEffect(() => { let active = true; assignmentsApi.adminCollection(slot).then(result => { if (active) { const data = { mode: result.mode || 'fallback', mediaIds: result.mediaIds || [] }; setForm(data); setOriginal(JSON.stringify(data)) } }).catch(() => { if (active) setError('load') }); return () => { active = false } }, [slot])
  async function save(e) { e.preventDefault(); setBusy(true); setSaved(false); setError(''); try { const payload = { ...form, mediaIds: form.mode === 'fallback' ? [] : form.mediaIds }; await assignmentsApi.saveCollection(slot, payload, csrfToken); setForm(payload); setOriginal(JSON.stringify(payload)); setSaved(true); await onSaved?.() } catch { setError(t('media.saveError')) } finally { setBusy(false) } }
  return <section><h3>{t(`media.slots.${slot}`)}</h3>{error && <p role="alert" className="admin-error">{error === 'load' ? t('media.loadError') : error}</p>}{saved && <p role="status">{t('admin.saved')}</p>}{form && <form className="admin-event-form" onSubmit={save} onChange={() => setSaved(false)}>
    <label>{t('media.mode')}<select value={form.mode} onChange={e => setForm({ ...form, mode: e.target.value })}><option value="fallback">{t('media.fallback')}</option><option value="custom">{t('media.custom')}</option></select></label>
    <p>{t('media.emptyInfo')}</p>
    {form.mode === 'custom' && <MediaPicker items={items} value={form.mediaIds} multiple onChange={mediaIds => { setSaved(false); setForm({ ...form, mediaIds }) }} disabled={busy} />}
    <button disabled={busy}>{t('admin.save')}</button>
  </form>}</section>
}
