import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ShieldCheck } from 'lucide-react'
import './CookieBanner.css'

export default function CookieBanner({ onOpenCookiePolicy }) {
  const { t } = useTranslation()
  const [show, setShow] = useState(() => !localStorage.getItem('museo-cookie-consent'))

  const handleAccept = (type) => {
    localStorage.setItem('museo-cookie-consent', JSON.stringify({
      type,
      timestamp: new Date().toISOString()
    }))
    setShow(false)
  }

  if (!show) return null

  return (
    <div className="cookie-banner" role="dialog" aria-live="polite" aria-label={t('legal.cookie_title')}>
      <div className="container cookie-banner__inner">
        <div className="cookie-banner__content">
          <div className="cookie-banner__icon">
            <ShieldCheck size={24} />
          </div>
          <div className="cookie-banner__text">
            <p>
              <strong>{t('legal.cookie_title')}:</strong> {t('legal.cookie_banner_text')}{' '}
              <button type="button" onClick={onOpenCookiePolicy} className="cookie-banner__link">
                {t('footer.privacy')}
              </button>.
            </p>
          </div>
        </div>

        <div className="cookie-banner__actions">
          <button
            type="button"
            className="btn btn-sm btn-ghost-dark"
            onClick={() => handleAccept('essential')}
          >
            {t('legal.cookie_essential')}
          </button>
        </div>
      </div>
    </div>
  )
}
