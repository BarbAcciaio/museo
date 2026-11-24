import { useState } from 'react'
import { Link } from '../LanguageLink'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { useTranslation } from 'react-i18next'
import { Phone, Mail, MapPin, ExternalLink, ShieldCheck, Lock, Accessibility } from 'lucide-react'
import LegalModal from '../LegalModal'
import './Footer.css'

export default function Footer() {
  const { t } = useTranslation()
  const {settings:s,fieldLocales}=useSiteSettings()
  const year = new Date().getFullYear()
  const [modalType, setModalType] = useState(null)

  return (
    <>
      <footer className="footer">
        <div className="footer__top">
          <div className="container footer__grid">
            {/* Brand */}
            <div className="footer__brand">
              <div className="footer__logo-text">
                <span className="footer__logo-name">Museo della Civiltà Contadina</span>
                <span className="footer__logo-sub">Montefoscoli · Palaia · Pisa</span>
              </div>
              <p className="footer__tagline">{t('footer.tagline')}</p>
              <a
                href={s.facebook || undefined} hidden={!s.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social"
                aria-label={t('public.followFacebook')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                <span>{t('public.followFacebook')}</span>
              </a>
              <a href={s.instagram || undefined} hidden={!s.instagram} target="_blank" rel="noopener noreferrer" className="footer__social" aria-label={t('public.followInstagram')}>{t('public.followInstagram')}</a>
            </div>

            {/* Quick links */}
            <div className="footer__col">
              <h3 className="footer__col-title">{t('footer.links_title')}</h3>
              <nav className="footer__links">
                <Link to="/">{t('nav.home')}</Link>
                <Link to="/museo">{t('nav.museum')}</Link>
                <Link to="/casa-museo">{t('nav.house')}</Link>
                <Link to="/eventi">{t('nav.events')}</Link>
                <Link to="/galleria">{t('nav.gallery')}</Link>
                <Link to="/contatti">{t('nav.contact')}</Link>
              </nav>
            </div>

            {/* Contact */}
            <div className="footer__col">
              <h3 className="footer__col-title">{t('nav.contact')}</h3>
              <ul className="footer__contact">
                <li>
                  <MapPin size={14} />
                  <span><span lang={fieldLocales.address}>{s.address}</span><br/><span lang={fieldLocales.city}>{s.city}</span></span>
                </li>
                <li>
                  <Phone size={14} />
                  <a href={`tel:${s.phone.replace(/[^+0-9]/g,'')}`}>{s.phone}</a>
                </li>
                <li>
                  <Mail size={14} />
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </li>
              </ul>
            </div>

            {/* Partners */}
            <div className="footer__col">
              <h3 className="footer__col-title">{t('footer.partners_title')}</h3>
              <ul className="footer__partners">
                <li>
                  <a href="http://www.rmvaldera.it/" target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={13} /> Rete Museale Valdera
                  </a>
                </li>
                <li>
                  <a href="http://www.famigliealmuseo.it/" target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={13} /> Famiglie al Museo
                  </a>
                </li>
                <li>
                  <a href="http://www.piccolimusei.com/" target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={13} /> Piccoli Musei
                  </a>
                </li>
                <li>
                  <a href="https://www.terredipisalab.it/" target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={13} /> Terre di Pisa
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <div className="container footer__bottom-inner">
            <span>
              © {year} ASSOCIAZIONE MUSEO DELLA CIVILTÀ CONTADINA DI MONTEFOSCOLI ETS
            </span>
            <div className="footer__legal-links">
              <button type="button" onClick={() => setModalType('privacy')} className="footer__legal-btn">
                <Lock size={12} /> {t('footer.privacy')}
              </button>
              <button type="button" onClick={() => setModalType('cookie')} className="footer__legal-btn">
                <ShieldCheck size={12} /> {t('public.cookiePolicy')}
              </button>
              <button type="button" onClick={() => setModalType('accessibility')} className="footer__legal-btn">
                <Accessibility size={12} /> {t('footer.accessibility')}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal Modal */}
      {modalType && <LegalModal type={modalType} onClose={() => setModalType(null)} />}
    </>
  )
}
