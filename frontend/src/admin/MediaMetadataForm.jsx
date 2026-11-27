import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AdvancedFields, FormGuide } from './FormSections'
import useUnsavedChanges from './useUnsavedChanges'

export default function MediaMetadataForm({ item, busy, onSave, onCancel }) {
  const { t } = useTranslation()
  const [values, setValues] = useState(() => Object.fromEntries(['title', 'alt_it', 'alt_en', 'alt_de', 'category'].map(key => [key, item[key] || ''])))
  const [dirty, setDirty] = useState(false)
  useUnsavedChanges(dirty)
  function change(event) {
    setValues(current => ({ ...current, [event.target.name]: event.target.value }))
    setDirty(true)
  }
  return <form className="admin-event-form" onSubmit={event => { event.preventDefault(); void onSave(values) }}>
    <fieldset className="admin-form-fields" disabled={busy}>
      <FormGuide kind="mediaEdit" />
      <label>{t('admin.editorial.mediaTitle')}<input name="title" maxLength={255} value={values.title} onChange={change} /></label>
      <label>{t('admin.editorial.altIt')}<input name="alt_it" maxLength={255} required pattern=".*\S.*" value={values.alt_it} onChange={change} /><small>{t('admin.ui.altHelp')}</small></label>
      <label>{t('admin.editorial.category')}<select name="category" value={values.category} onChange={change}>{['museum', 'casa', 'eventi', 'presepe', 'hero'].map(key => <option key={key} value={key}>{t('media.categories.' + key)}</option>)}</select></label>
      <AdvancedFields label={t('admin.ui.translations')}>
        <label>{t('admin.editorial.altEn')}<input name="alt_en" maxLength={255} value={values.alt_en} onChange={change} /></label>
        <label>{t('admin.editorial.altDe')}<input name="alt_de" maxLength={255} value={values.alt_de} onChange={change} /></label>
      </AdvancedFields>
      <div className="admin-event-form__actions"><button type="submit">{t('admin.save')}</button><button type="button" onClick={onCancel}>{t('admin.cancel')}</button></div>
    </fieldset>
  </form>
}
