import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { editorialApi } from '../api/client'
import EditorialAdmin from './EditorialAdmin'
import { useAdminNavigation } from './AdminNavigation'
import AdminDataTable from './AdminDataTable'
export default function PageCatalogAdmin({ csrfToken }) {
  const { t } = useTranslation()
  const [entries, setEntries] = useState(null)
  const { route, navigate } = useAdminNavigation()
  const selected = entries?.find(entry => entry.id === route.id)
  const [error, setError] = useState('')
  useEffect(() => { let active = true; editorialApi.catalog().then(data => { if (active) setEntries(data) }).catch(() => { if (active) setError('load') }); return () => { active = false } }, [])
  return <section><h2>{t('cms.catalog')}</h2>{error && <p role="alert">{t('admin.editorial.load')}</p>}
    {entries === null && !error ? <p role="status">{t('admin.loading')}</p> : route.view !== 'list' ? selected ? <EditorialAdmin key={selected.id} csrfToken={csrfToken} fixedEntry={selected} /> : <p role="alert">{t('admin.ui.notFound')}</p> : <AdminDataTable caption={t('cms.catalog')} rows={entries || []} columns={[
      { key: 'name', label: t('admin.ui.name'), render: entry => t(entry.labelKey) },
      { key: 'path', label: t('admin.ui.destination'), render: entry => entry.path },
      { key: 'actions', label: t('admin.ui.actions'), render: entry => <div className="admin-row-actions"><button type="button" onClick={() => navigate({ view: 'detail', id: entry.id })}>{t('admin.ui.view')}</button><button type="button" onClick={() => navigate({ view: 'edit', id: entry.id })}>{t('admin.edit')}</button></div> },
    ]} />}
  </section>
}
