import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { editorialApi } from '../api/client'
import EditorialAdmin from './EditorialAdmin'
import useUnsavedChanges from './useUnsavedChanges'
export default function PageCatalogAdmin({ csrfToken }) {
  const { t } = useTranslation()
  const [entries, setEntries] = useState(null)
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const confirmLeave = useUnsavedChanges(false)
  useEffect(() => { let active = true; editorialApi.catalog().then(data => { if (active) setEntries(data) }).catch(() => { if (active) setError(t('admin.editorial.load')) }); return () => { active = false } }, [t])
  return <section><h2>{t('cms.catalog')}</h2>{error && <p role="alert">{error}</p>}
    {selected ? <><button type="button" onClick={() => { if (confirmLeave()) setSelected(null) }}>{t('common.back')}</button><h3>{t(selected.labelKey)}</h3><EditorialAdmin key={selected.id} csrfToken={csrfToken} fixedEntry={selected} onDone={() => setSelected(null)} /></> : <div className="admin-catalog">{entries === null ? <p role="status">{t('admin.loading')}</p> : entries.map(entry => <button type="button" key={entry.id} onClick={() => setSelected(entry)}>{t(entry.labelKey)}</button>)}</div>}
  </section>
}
