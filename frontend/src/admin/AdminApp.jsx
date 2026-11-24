import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { authApi } from '../api/client'
import EventsAdmin from './EventsAdmin'
import EditorialAdmin from './EditorialAdmin'
import MediaAdmin from './MediaAdmin'
import AdminLanguageSelect from './AdminLanguageSelect'
import PageCatalogAdmin from './PageCatalogAdmin'
import SiteSettingsAdmin from './SiteSettingsAdmin'
import { UnsavedContext } from './UnsavedContext'
import './admin.css'

function AdminApp() {
  const { t } = useTranslation()
  const areas = ['events', 'pages', 'media', 'settings']
  const fromUrl = () => { const value = new URLSearchParams(window.location.search).get('area'); return areas.includes(value) ? value : 'events' }
  const [area, setArea] = useState(fromUrl)
  const dirty = useRef(new Set())
  const register = useCallback((id, changed) => { if (changed) dirty.current.add(id); else dirty.current.delete(id) }, [])
  const confirmLeave = useCallback(() => dirty.current.size === 0 || window.confirm(t('admin.unsaved')), [t])
  const guard = useMemo(() => ({ register, confirmLeave }), [register, confirmLeave])
  useEffect(() => {
    const unload = event => { if (dirty.current.size) { event.preventDefault(); event.returnValue = '' } }
    const pop = () => { if (confirmLeave()) setArea(fromUrl()); else { const url = new URL(window.location.href); url.searchParams.set('area', area); window.history.pushState(window.history.state, '', url) } }
    window.addEventListener('beforeunload', unload); window.addEventListener('popstate', pop)
    return () => { window.removeEventListener('beforeunload', unload); window.removeEventListener('popstate', pop) }
  })
  function changeArea(next) { if (next === area || !confirmLeave()) return; const url = new URL(window.location.href); url.searchParams.set('area', next); window.history.pushState(window.history.state, '', url); setArea(next) }
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    authApi.session()
      .then((result) => { if (active) setSession(result) })
      .catch(() => { if (active) setSession({ authenticated: false }) })
    return () => { active = false }
  }, [])

  async function handleLogin(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await authApi.login(email, password)
      setSession(await authApi.session())
      setPassword('')
    } catch (loginError) {
      setError(loginError.code === 'rate_limited' ? t('admin.rateLimited') : t('admin.loginError'))
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    if (!confirmLeave()) return
    setBusy(true)
    try {
      await authApi.logout(session.csrfToken)
      setSession({ authenticated: false })
    } catch {
      setError(t('admin.logoutError'))
    } finally {
      setBusy(false)
    }
  }

  if (session === null) return <main className="admin-shell"><p role="status">{t('admin.loading')}</p></main>
  if (session.authenticated && session.role === 'admin') {
    return (
      <main className="admin-shell">
        <section className="admin-panel admin-panel--wide" aria-labelledby="admin-title">
          <h1 id="admin-title">{t('admin.title')}</h1><AdminLanguageSelect />
          <p>{t('admin.welcome')}</p>
          <nav className="admin-nav" aria-label={t('admin.navigation')}>
            {areas.map(key => <button type="button" key={key} aria-current={area === key ? 'page' : undefined} onClick={() => changeArea(key)}>{t(`admin.areas.${key}`)}</button>)}
          </nav>
          <UnsavedContext.Provider value={guard}>
            {area === 'events' && <EventsAdmin csrfToken={session.csrfToken} />}
            {area === 'pages' && <><PageCatalogAdmin csrfToken={session.csrfToken} /><details><summary>{t('cms.generic')}</summary><EditorialAdmin csrfToken={session.csrfToken} /></details></>}
            {area === 'media' && <MediaAdmin csrfToken={session.csrfToken} />}
            {area === 'settings' && <SiteSettingsAdmin csrfToken={session.csrfToken} />}
          </UnsavedContext.Provider>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <button type="button" onClick={handleLogout} disabled={busy}>{t('admin.logout')}</button>
        </section>
      </main>
    )
  }

  if (session.authenticated) {
    return <main className="admin-shell"><section className="admin-panel"><h1>{t('admin.title')}</h1><p role="alert">{t('admin.forbidden')}</p></section></main>
  }

  return (
    <main className="admin-shell">
      <form className="admin-panel" onSubmit={handleLogin} aria-labelledby="admin-title">
        <h1 id="admin-title">{t('admin.loginTitle')}</h1><AdminLanguageSelect />
        <label htmlFor="admin-email">{t('admin.email')}</label>
        <input id="admin-email" name="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} />
        <label htmlFor="admin-password">{t('admin.password')}</label>
        <input id="admin-password" name="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required maxLength={72} />
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? t('admin.loading') : t('admin.login')}</button>
      </form>
    </main>
  )
}

export default AdminApp
