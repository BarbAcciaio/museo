import { useTranslation } from 'react-i18next'

export function FormGuide({ kind = 'content' }) {
  const { t } = useTranslation()
  return <p className="admin-form-guide">{t(`admin.ui.guide.${kind}`)}</p>
}

export function TranslationSection({ locale, children }) {
  const { t } = useTranslation()
  const fields = <fieldset className="admin-translation"><legend>{t(`lang.${locale}`)}</legend>{children}</fieldset>
  return locale === 'it' ? fields : <details className="admin-disclosure"><summary>{t('admin.ui.translation', { language: t(`lang.${locale}`) })}</summary>{fields}</details>
}

export function AdvancedFields({ children, label }) {
  const { t } = useTranslation()
  return <details className="admin-disclosure"><summary>{label || t('admin.ui.advanced')}</summary><div className="admin-field-group">{children}</div></details>
}
