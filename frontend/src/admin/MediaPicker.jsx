import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ImagePreviewDialog from './ImagePreviewDialog'
export default function MediaPicker({ items, value, onChange, multiple = false, disabled = false, label }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [preview, setPreview] = useState(null)
  const ids = multiple ? value || [] : value ? [value] : []
  const approved = items.filter(item => item.approved && item.alt_it?.trim())
  const shown = approved.filter(item => (!category || item.category === category) && `${item.title} ${item.alt_it}`.toLowerCase().includes(query.toLowerCase()))
  const update = (next) => onChange(multiple ? next : next[0] || null)
  const move = (index, delta) => { const next = [...ids]; [next[index], next[index + delta]] = [next[index + delta], next[index]]; update(next) }
  return <fieldset className="media-picker" disabled={disabled}>
    <legend>{label || t('media.choose')}</legend>
    <label>{t('media.search')}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
    <label>{t('admin.editorial.category')}<select value={category} onChange={e => setCategory(e.target.value)}><option value="">{t('media.allCategories')}</option>{[...new Set(items.map(item => item.category))].map(key => <option key={key} value={key}>{t(`media.categories.${key}`, { defaultValue: key })}</option>)}</select></label>
    <ol className="media-picker__selected">{ids.map((id, index) => { const item = items.find(m => m.id === id); return <li key={id}>
      <span>{item?.title || item?.alt_it || t('media.unavailable')} {item && !item.approved && `(${t('admin.editorial.unapproved')})`}</span>
      {multiple && <><button type="button" aria-label={`${t('media.up')} ${item?.title || id}`} disabled={index === 0} onClick={() => move(index, -1)}>↑</button><button type="button" aria-label={`${t('media.down')} ${item?.title || id}`} disabled={index === ids.length - 1} onClick={() => move(index, 1)}>↓</button></>}
      <button type="button" onClick={() => update(ids.filter(n => n !== id))}>{t('media.remove')}</button>
    </li> })}</ol>
    <div className="media-picker__grid">{shown.map(item => <div className="media-picker__card" key={item.id}><button type="button" aria-pressed={ids.includes(item.id)} onClick={() => update(ids.includes(item.id) ? ids.filter(id => id !== item.id) : multiple ? [...ids, item.id] : [item.id])}>
      <img src={`/api/v1/admin/media/${item.id}/file`} alt={item.alt_it} loading="lazy" /><span>{item.title || item.alt_it}</span>
    </button><button type="button" onClick={() => setPreview(item)}>{t('admin.ui.preview')}</button></div>)}</div>
    {shown.length === 0 && <p>{t('media.noImages')}</p>}
    {preview && <ImagePreviewDialog item={preview} onClose={() => setPreview(null)} />}
  </fieldset>
}
