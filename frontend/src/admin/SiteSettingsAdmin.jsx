import { useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { settingsApi } from '../api/client'
import { contactDefaults, contactFields } from '../data/contactDefaults'
import useUnsavedChanges from './useUnsavedChanges'
import { useAdminNavigation } from './AdminNavigation'
import { FormGuide, TranslationSection } from './FormSections'
export default function SiteSettingsAdmin({ csrfToken }) {
  const { t } = useTranslation()
  const { route, navigate } = useAdminNavigation()
  const formId=useId()
  const [form, setForm] = useState(null)
  const [original, setOriginal] = useState('')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  useUnsavedChanges(route.view === 'edit' && form !== null && JSON.stringify(form) !== original)
  useEffect(() => { if (route.view !== 'edit' && original) { setForm(JSON.parse(original)); setErrors({}) } }, [route.view, original])
  useEffect(() => { let active = true; settingsApi.admin().then(data => { if (active) { const next = data?.email ? { ...data, translations: Object.fromEntries(['it','en','de'].map(locale => [locale, { ...Object.fromEntries(contactFields.map(field => [field,''])), ...data.translations?.[locale] }])) } : structuredClone(contactDefaults); setForm(next); setOriginal(JSON.stringify(next)) } }).catch(() => { if (active) setError('load') }); return () => { active = false } }, [])
  function field(key, value) { setSaved(false); setForm(current => ({ ...current, [key]: value })) }
  async function save(e) { e.preventDefault(); setBusy(true); setErrors({}); setError(''); setSaved(false); try { const result = await settingsApi.save(form, csrfToken); setForm(result); setOriginal(JSON.stringify(result)); setSaved(true); navigate({ view: 'detail' }, { force: true }) } catch (problem) { setErrors(problem.fields || {}); setError(t('settings.saveError')) } finally { setBusy(false) } }
  const warning = key => errors[key] && <span id={`${formId}-${key}`} className="admin-error" role="alert">{t('settings.invalid')}</span>
  return <section><h2>{t('settings.heading')}</h2><p>{t('settings.publicationInfo')}</p>{error && <p className="admin-error" role="alert">{error === 'load' ? t('settings.loadError') : error}</p>}{saved && <p role="status">{t('admin.saved')}</p>}
    {!form && !error && <p role="status">{t('admin.loading')}</p>}
    {form && route.view !== 'edit' && <article className="admin-record"><p>{t(`admin.status.${form.status}`)}</p><dl>{['phone','email','facebook','instagram'].map(key => <div key={key}><dt>{t(`settings.fields.${key}`)}</dt><dd>{form[key] || '—'}</dd></div>)}</dl>{['it','en','de'].map(locale => <section key={locale} lang={locale}><h3>{t(`lang.${locale}`)}</h3><dl>{contactFields.map(key => <div key={key}><dt>{t(`settings.fields.${key}`)}</dt><dd>{form.translations[locale][key] || '—'}</dd></div>)}</dl></section>)}<button type="button" onClick={() => navigate({ view: 'edit' })}>{t('admin.edit')}</button></article>}
    {form && route.view === 'edit' && <form className="admin-event-form" onSubmit={save}><fieldset className="admin-form-fields" disabled={busy}><FormGuide kind="settings" />
    <label>{t('admin.statusLabel')}<select value={form.status} onChange={e => field('status', e.target.value)}>{['draft','published','archived'].map(status => <option key={status} value={status}>{t(`admin.status.${status}`)}</option>)}</select></label>
    {['phone','email','facebook','instagram'].map(key => <label key={key}>{t(`settings.fields.${key}`)}<input aria-label={t(`settings.fields.${key}`)} aria-describedby={errors[key] ? `${formId}-${key}` : undefined} type={key === 'email' ? 'email' : ['facebook','instagram'].includes(key) ? 'url' : 'tel'} required={key === 'phone' || key === 'email'} maxLength={255} value={form[key]} aria-invalid={!!errors[key]} onChange={e => field(key, e.target.value)} />{warning(key)}</label>)}
    {['it','en','de'].map(locale => <TranslationSection key={locale} locale={locale}>{contactFields.map(key => <label key={key}>{t(`settings.fields.${key}`)} {locale.toUpperCase()}<textarea aria-describedby={errors[`translations.${locale}.${key}`] ? `${formId}-translations.${locale}.${key}` : undefined} aria-label={`${t(`settings.fields.${key}`)} ${locale.toUpperCase()}`} rows={2} required={locale === 'it'} maxLength={key.endsWith('Note') ? 2000 : 255} value={form.translations[locale][key]} aria-invalid={!!errors[`translations.${locale}.${key}`]} onChange={e => field('translations', { ...form.translations, [locale]: { ...form.translations[locale], [key]: e.target.value } })} />{warning(`translations.${locale}.${key}`)}</label>)}</TranslationSection>)}
    <div className="admin-event-form__actions"><button disabled={busy}>{t('admin.save')}</button><button type="button" disabled={busy} onClick={() => { navigate({ view: 'detail' }); }}>{t('admin.cancel')}</button></div>
  </fieldset></form>}</section>
}
