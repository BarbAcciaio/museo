import { useState, useEffect } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Menu, X, Globe, Phone, Ticket, CalendarCheck } from 'lucide-react'
import './Header.css'

export default function Header() {
  const { t, i18n } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng)
    localStorage.setItem('museo-lang', lng)
    setLangOpen(false)
  }

  const navLinks = [
    { to: '/',                 label: t('nav.home'),     end: true },
    { to: '/museo',            label: t('nav.museum') },
    { to: '/pianifica-visita', label: t('nav.plan') },
    { to: '/prenotazioni',     label: t('nav.booking') },
    { to: '/museo-e-dintorni', label: t('nav.around') },
    { to: '/galleria',         label: t('nav.gallery') },
    { to: '/eventi',           label: t('nav.events') },
    { to: '/contatti',         label: t('nav.contact') },
  ]

  const getCurrentLangLabel = () => {
    if (i18n.language === 'en') return 'EN'
    if (i18n.language === 'de') return 'DE'
    return 'IT'
  }

  return (
    <>
      {/* Accessibility Skip Link */}
      <a href="#main-content" className="skip-link">
        Salta al contenuto principale (Skip to main content)
      </a>

      {/* Top info bar */}
      <div className="topbar">
        <div className="container topbar__inner">
          <span className="topbar__info">
            <Phone size={13} />
            {t('topbar.info')}&nbsp;
            <a href="tel:+393200291217" className="topbar__phone">320 0291217</a>
            &nbsp;{t('topbar.riccardo')}
          </span>
          <div className="topbar__quick-actions">
            <Link to="/pianifica-visita" className="topbar__action-link">
              <Ticket size={12} /> {t('nav.plan')}
            </Link>
            <Link to="/prenotazioni" className="topbar__action-link topbar__action-link--gold">
              <CalendarCheck size={12} /> {t('common.book_visit')}
            </Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className={`header ${scrolled ? 'header--scrolled' : ''}`}>
        <div className="container header__inner">
          {/* Logo */}
          <Link to="/" className="header__logo" onClick={() => setMenuOpen(false)}>
            <div className="header__logo-emblem">
              <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="30" cy="30" r="28" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M15 38 C20 28, 28 24, 30 22 C32 24, 40 28, 45 38" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                <ellipse cx="30" cy="22" rx="5" ry="7" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                <path d="M22 38 L38 38" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M10 42 L50 42" stroke="currentColor" strokeWidth="1.2"/>
              </svg>
            </div>
            <div className="header__logo-text">
              <span className="header__logo-name">Museo della Civiltà Contadina</span>
              <span className="header__logo-sub">Montefoscoli · Palaia · Pisa</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="header__nav" aria-label="Main navigation">
            {navLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `header__nav-link ${isActive ? 'header__nav-link--active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Language + hamburger */}
          <div className="header__actions">
            <div className="lang-switcher" onMouseLeave={() => setLangOpen(false)}>
              <button
                className="lang-switcher__btn"
                onClick={() => setLangOpen(!langOpen)}
                aria-label="Change language"
                aria-expanded={langOpen}
              >
                <Globe size={16} />
                <span>{getCurrentLangLabel()}</span>
              </button>
              {langOpen && (
                <div className="lang-switcher__dropdown">
                  <button
                    className={`lang-switcher__option ${i18n.language === 'it' ? 'active' : ''}`}
                    onClick={() => changeLanguage('it')}
                  >
                    🇮🇹 Italiano
                  </button>
                  <button
                    className={`lang-switcher__option ${i18n.language === 'en' ? 'active' : ''}`}
                    onClick={() => changeLanguage('en')}
                  >
                    🇬🇧 English
                  </button>
                  <button
                    className={`lang-switcher__option ${i18n.language === 'de' ? 'active' : ''}`}
                    onClick={() => changeLanguage('de')}
                  >
                    🇩🇪 Deutsch
                  </button>
                </div>
              )}
            </div>

            <button
              className="header__hamburger"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={`mobile-menu ${menuOpen ? 'mobile-menu--open' : ''}`} aria-hidden={!menuOpen}>
        <nav className="mobile-menu__nav">
          {navLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `mobile-menu__link ${isActive ? 'mobile-menu__link--active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="mobile-menu__lang">
          <button className={i18n.language === 'it' ? 'active' : ''} onClick={() => { changeLanguage('it'); setMenuOpen(false) }}>🇮🇹 Italiano</button>
          <button className={i18n.language === 'en' ? 'active' : ''} onClick={() => { changeLanguage('en'); setMenuOpen(false) }}>🇬🇧 English</button>
          <button className={i18n.language === 'de' ? 'active' : ''} onClick={() => { changeLanguage('de'); setMenuOpen(false) }}>🇩🇪 Deutsch</button>
        </div>
        <div className="mobile-menu__contact">
          <a href="tel:+393200291217">📞 320 0291217</a>
          <a href="mailto:museoccm@gmail.com">✉️ museoccm@gmail.com</a>
        </div>
      </div>
      {menuOpen && <div className="mobile-menu__overlay" onClick={() => setMenuOpen(false)} />}
    </>
  )
}
