import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from './Header'
import Footer from './Footer'
import CookieBanner from '../CookieBanner'
import LegalModal from '../LegalModal'
import EditorialSection from '../EditorialSection'
import SiteSettingsProvider from '../../context/SiteSettingsProvider'

export default function Layout() {
  const { pathname } = useLocation()
  const [legalModal, setLegalModal] = useState(null)

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <SiteSettingsProvider><div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main id="main-content" tabIndex="-1" style={{ flex: 1, outline: 'none' }}>
        <Outlet />
        {pathname === '/museo' && <EditorialSection type="rooms" slug="rooms" list />}
      </main>
      <Footer />
      <CookieBanner
        onOpenCookiePolicy={() => setLegalModal('cookie')}
      />
      {legalModal && <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />}
    </div></SiteSettingsProvider>
  )
}
