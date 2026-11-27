import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBlocker, useLocation, useNavigate } from 'react-router-dom'
import { authApi } from '../api/client'
import EventsAdmin from './EventsAdmin'
import EditorialAdmin from './EditorialAdmin'
import MediaAdmin from './MediaAdmin'
import AdminLanguageSelect from './AdminLanguageSelect'
import PageCatalogAdmin from './PageCatalogAdmin'
import SiteSettingsAdmin from './SiteSettingsAdmin'
import { UnsavedContext } from './UnsavedContext'
import { AdminNavigation, adminAreas, readAdminRoute } from './AdminNavigation'
import CollectionsAdmin from './CollectionsAdmin'
import './admin.css'

function AdminApp() {
  const { t } = useTranslation()
  const location = useLocation()
  const routerNavigate = useNavigate()
  const routeKey = JSON.stringify(readAdminRoute(location.search))
  const route = useMemo(() => JSON.parse(routeKey), [routeKey])
  const area = route.area
  const activeRoute = useRef(route)
  const skipBlock = useRef(false)
  activeRoute.current = route
  const dirty = useRef(new Set())
  const register = useCallback((id, changed) => { if (changed) dirty.current.add(id); else dirty.current.delete(id) }, [])
  const confirmLeave = useCallback(() => dirty.current.size === 0 || window.confirm(t('admin.unsaved')), [t])
  const guard = useMemo(() => ({ register, confirmLeave }), [register, confirmLeave])
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    if (skipBlock.current || dirty.current.size === 0) return false
    return currentLocation.pathname !== nextLocation.pathname || JSON.stringify(readAdminRoute(currentLocation.search)) !== JSON.stringify(readAdminRoute(nextLocation.search))
  })
  useEffect(() => {
    if (blocker.state === 'blocked') {
      if (confirmLeave()) blocker.proceed()
      else blocker.reset()
    }
  }, [blocker, confirmLeave])
  useEffect(() => {
    const unload = event => { if (dirty.current.size) { event.preventDefault(); event.returnValue = '' } }
    window.addEventListener('beforeunload', unload)
    return () => window.removeEventListener('beforeunload', unload)
  }, [])
  function navigate(patch, { force = false, replace = false } = {}) {
    // A completed request from a page already left must not replace a newer draft.
    if (activeRoute.current !== route) return false
    const next = { ...route, ...patch }
    const url = new URL(window.location.href)
    for (const key of ['area', 'view', 'id', 'type', 'slot']) {
      if (!next[key] || (key === 'view' && next[key] === 'list')) url.searchParams.delete(key)
      else url.searchParams.set(key, next[key])
    }
    skipBlock.current = force
    routerNavigate(`${url.pathname}${url.search}${url.hash}`, { replace })
    skipBlock.current = false
    return true
  }
  function changeArea(next) { if (next !== area) navigate({ area: next, view: 'list', id: '', slot: '', type: 'pages' }) }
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
      dirty.current.clear()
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
            {adminAreas.map(key => <button type="button" key={key} aria-current={area === key ? 'page' : undefined} onClick={() => changeArea(key)}>{t(`admin.areas.${key}`)}</button>)}
          </nav>
          <UnsavedContext.Provider value={guard}>
          <AdminNavigation.Provider value={{ route, navigate }}>
            {area === 'events' && <EventsAdmin csrfToken={session.csrfToken} />}
            {area === 'pages' && <PageCatalogAdmin csrfToken={session.csrfToken} />}
            {area === 'media' && <MediaAdmin csrfToken={session.csrfToken} />}
            {area === 'collections' && <CollectionsAdmin csrfToken={session.csrfToken} />}
            {area === 'content' && <EditorialAdmin csrfToken={session.csrfToken} />}
            {area === 'settings' && <SiteSettingsAdmin csrfToken={session.csrfToken} />}
          </AdminNavigation.Provider>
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
