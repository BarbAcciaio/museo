import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
export default function AdminLanguageSelect() {
  const {t,i18n}=useTranslation()
  const navigate=useNavigate()
  function change(language) {
    i18n.changeLanguage(language)
    localStorage.setItem('museo-lang',language)
    const url=new URL(window.location.href)
    if(language==='it')url.searchParams.delete('lang');else url.searchParams.set('lang',language)
    navigate(`${url.pathname}${url.search}${url.hash}`,{replace:true})
  }
  return <label>{t('public.changeLanguage')}<select aria-label={t('public.changeLanguage')} value={i18n.language} onChange={e=>change(e.target.value)}><option value="it">Italiano</option><option value="en">English</option><option value="de">Deutsch</option></select></label>
}
