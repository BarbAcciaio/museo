import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { settingsApi } from '../api/client'
import { SiteSettingsContext } from './SiteSettingsContext'
import { defaultContact } from '../data/contactDefaults'
export default function SiteSettingsProvider({ children }) {
  const { i18n } = useTranslation()
  const locale = i18n.language
  const [result, setResult] = useState({ locale: '', settings: null, state: 'loading' })
  useEffect(() => { let active = true; settingsApi.public(locale).then(settings => { if (active) setResult({ locale, settings, state: 'ready' }) }).catch(() => { if (active) setResult({ locale, settings: null, state: 'error' }) }); return () => { active = false } }, [locale])
  const current = result.locale === locale ? result : { settings: null, state: 'loading' }
  const settings = current.settings || defaultContact(locale)
  return <SiteSettingsContext.Provider value={{ settings, fieldLocales: settings.fieldLocales || {}, state: current.state }}>{children}</SiteSettingsContext.Provider>
}
