import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import AdminDataTable from './AdminDataTable'
import ImagePreviewDialog from './ImagePreviewDialog'

export default function AssignedImages({ items, ids, caption }) {
  const { t } = useTranslation()
  const [preview, setPreview] = useState(null)
  const rows = (ids || []).map(id => items.find(item => item.id === id) || { id, title: t('media.unavailable'), unavailable: true })
  return <><AdminDataTable searchable={false} caption={caption || t('admin.ui.images')} rows={rows} columns={[
    { key: 'title', label: t('admin.ui.name'), render: item => item.title || item.alt_it },
    { key: 'actions', label: t('admin.ui.actions'), render: item => <button type="button" disabled={item.unavailable} onClick={() => setPreview(item)}>{t('admin.ui.preview')}</button> },
  ]} />{preview && <ImagePreviewDialog item={preview} onClose={() => setPreview(null)} />}</>
}
