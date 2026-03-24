import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Phone, Mail, MapPin, ExternalLink } from 'lucide-react'
import './Footer.css'

export default function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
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
              href="https://www.facebook.com/montefoscoli.comitatopromozioneculturale"
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social"
              aria-label="Facebook"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              <span>Seguici su Facebook</span>
            </a>
          </div>

          {/* Quick links */}
          <div className="footer__col">
            <h3 className="footer__col-title">{t('footer.links_title')}</h3>
            <nav className="footer__links">
              <Link to="/">{t('nav.home')}</Link>
              <Link to="/museo">{t('nav.museum')}</Link>
              <Link to="/museo-e-dintorni">{t('nav.around')}</Link>
              <Link to="/galleria">{t('nav.gallery')}</Link>
              <Link to="/eventi">{t('nav.events')}</Link>
              <Link to="/contatti">{t('nav.contact')}</Link>
            </nav>
          </div>

          {/* Contact */}
          <div className="footer__col">
            <h3 className="footer__col-title">Contatti</h3>
            <ul className="footer__contact">
              <li>
                <MapPin size={14} />
                <span>Via Andrea Vaccà, 49<br/>Montefoscoli – Palaia (PI)</span>
              </li>
              <li>
                <Phone size={14} />
                <a href="tel:+393200291217">+39 320 0291217</a>
              </li>
              <li>
                <Mail size={14} />
                <a href="mailto:museoccm@gmail.com">museoccm@gmail.com</a>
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
            © {year} ASSOCIAZIONE MUSEO DELLA CIVILTÀ CONTADINA DI MONTEFOSCOLI —&nbsp;
            {t('footer.tax_code')}: 90061820503
          </span>
          <Link to="/contatti" className="footer__privacy">{t('footer.privacy')}</Link>
        </div>
      </div>
    </footer>
  )
}
