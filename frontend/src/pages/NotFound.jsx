import { Link } from '../components/LanguageLink'
import { useTranslation } from 'react-i18next'
export default function NotFound() { const {t}=useTranslation();return <section className="section"><div className="container-narrow"><h1 className="text-h2">404 — {t('public.notFound')}</h1><Link className="btn btn-primary" to="/">{t('public.backHome')}</Link></div></section> }
