import { useEffect, useId, useRef } from 'react'
import { useTranslation } from 'react-i18next'

export default function ImagePreviewDialog({ item, onClose }) {
  const { t } = useTranslation()
  const dialog = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const previous = document.activeElement
    const node = dialog.current
    node.showModal()
    return () => { node.close(); previous?.focus() }
  }, [])
  return <dialog ref={dialog} className="admin-image-dialog" aria-labelledby={titleId} onCancel={onClose}>
    <header className="admin-toolbar"><h2 id={titleId}>{item.title || item.alt_it}</h2><button type="button" autoFocus onClick={onClose}>{t('public.close')}</button></header>
    <img src={`/api/v1/admin/media/${item.id}/file`} alt={item.alt_it || ''} />
  </dialog>
}
