import { useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { settingsApi } from '../api/client'
import { contactDefaults, contactFields } from '../data/contactDefaults'
import useUnsavedChanges from './useUnsavedChanges'
export default function SiteSettingsAdmin({ csrfToken }) {
  const { t } = useTranslation()
  const formId=useId()
  const [form, setForm] = useState(null)
  const [original, setOriginal] = useState('')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  useUnsavedChanges(form !== null && JSON.stringify(form) !== original)
  useEffect(() => { let active = true; settingsApi.admin().then(data => { if (active) { const next = data?.email ? { ...data, translations: Object.fromEntries(['it','en','de'].map(locale => [locale, { ...Object.fromEntries(contactFields.map(field => [field,''])), ...data.translations?.[locale] }])) } : structuredClone(contactDefaults); setForm(next); setOriginal(JSON.stringify(next)) } }).catch(() => { if (active) setError('load') }); return () => { active = false } }, [])
  function field(key, value) { setSaved(false); setForm(current => ({ ...current, [key]: value })) }
  async function save(e) { e.preventDefault(); setBusy(true); setErrors({}); setError(''); setSaved(false); try { const result = await settingsApi.save(form, csrfToken); setForm(result); setOriginal(JSON.stringify(result)); setSaved(true) } catch (problem) { setErrors(problem.fields || {}); setError(t('settings.saveError')) } finally { setBusy(false) } }
  const warning = key => errors[key] && <span id={`${formId}-${key}`} className="admin-error" role="alert">{t('settings.invalid')}</span>
  return <section><h2>{t('settings.heading')}</h2><p>{t('settings.publicationInfo')}</p>{error && <p className="admin-error" role="alert">{error === 'load' ? t('settings.loadError') : error}</p>}{saved && <p role="status">{t('admin.saved')}</p>}{form && <form className="admin-event-form" onSubmit={save}>
    <label>{t('admin.statusLabel')}<select value={form.status} onChange={e => field('status', e.target.value)}>{['draft','published','archived'].map(status => <option key={status} value={status}>{t(`admin.status.${status}`)}</option>)}</select></label>
    {['phone','email','facebook','instagram'].map(key => <label key={key}>{t(`settings.fields.${key}`)}<input aria-label={t(`settings.fields.${key}`)} aria-describedby={errors[key] ? `${formId}-${key}` : undefined} type={key === 'email' ? 'email' : ['facebook','instagram'].includes(key) ? 'url' : 'tel'} required={key === 'phone' || key === 'email'} maxLength={255} value={form[key]} aria-invalid={!!errors[key]} onChange={e => field(key, e.target.value)} />{warning(key)}</label>)}
    {['it','en','de'].map(locale => <fieldset key={locale} className="admin-translation"><legend>{locale.toUpperCase()}</legend>{contactFields.map(key => <label key={key}>{t(`settings.fields.${key}`)} {locale.toUpperCase()}<textarea aria-describedby={errors[`translations.${locale}.${key}`] ? `${formId}-translations.${locale}.${key}` : undefined} aria-label={`${t(`settings.fields.${key}`)} ${locale.toUpperCase()}`} rows={2} required={locale === 'it'} maxLength={key.endsWith('Note') ? 2000 : 255} value={form.translations[locale][key]} aria-invalid={!!errors[`translations.${locale}.${key}`]} onChange={e => field('translations', { ...form.translations, [locale]: { ...form.translations[locale], [key]: e.target.value } })} />{warning(`translations.${locale}.${key}`)}</label>)}</fieldset>)}
    <button disabled={busy}>{t('admin.save')}</button>
  </form>}</section>
}
