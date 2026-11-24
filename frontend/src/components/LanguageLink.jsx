import { Link as RouterLink, NavLink as RouterNavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
function target(to, locale) {
  if (typeof to !== 'string' || !to.startsWith('/')) return to
  const url = new URL(to, window.location.origin)
  if (locale !== 'it') url.searchParams.set('lang', locale)
  else url.searchParams.delete('lang')
  return `${url.pathname}${url.search}${url.hash}`
}
export function Link({ to, ...props }) { const { i18n } = useTranslation(); return <RouterLink to={target(to, i18n.language)} {...props} /> }
export function NavLink({ to, ...props }) { const { i18n } = useTranslation(); return <RouterNavLink to={target(to, i18n.language)} {...props} /> }
