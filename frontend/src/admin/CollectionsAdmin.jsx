import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { mediaApi } from '../api/client'
import { collectionSlots, useAdminNavigation } from './AdminNavigation'
import AdminDataTable from './AdminDataTable'
import MediaCollectionAdmin from './MediaCollectionAdmin'

export default function CollectionsAdmin({ csrfToken }) {
  const { t } = useTranslation()
  const { route, navigate } = useAdminNavigation()
  const [items, setItems] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => { let active = true; mediaApi.list().then(data => { if (active) setItems(data) }).catch(() => { if (active) setError(true) }); return () => { active = false } }, [])
  return <section className="admin-events"><header className="admin-toolbar"><h2>{t('admin.areas.collections')}</h2>{route.view !== 'list' && <button type="button" onClick={() => navigate({ view: 'list', slot: '' })}>{t('admin.ui.backToList')}</button>}</header>
    {error && <p role="alert">{t('admin.editorial.mediaLoad')}</p>}
    {route.view === 'list' ? <AdminDataTable caption={t('admin.areas.collections')} rows={collectionSlots.map(id => ({ id }))} columns={[
      { key: 'name', label: t('admin.ui.destination'), render: row => t(`media.slots.${row.id}`) },
      { key: 'actions', label: t('admin.ui.actions'), render: row => <div className="admin-row-actions"><button type="button" onClick={() => navigate({ view: 'detail', slot: row.id })}>{t('admin.ui.view')}</button><button type="button" onClick={() => navigate({ view: 'edit', slot: row.id })}>{t('admin.edit')}</button></div> },
    ]} /> : !route.slot ? <p role="alert">{t('admin.ui.notFound')}</p> : items ? <MediaCollectionAdmin key={route.slot} slot={route.slot} items={items} csrfToken={csrfToken} readOnly={route.view !== 'edit'} /> : !error && <p role="status">{t('admin.loading')}</p>}
  </section>
}
