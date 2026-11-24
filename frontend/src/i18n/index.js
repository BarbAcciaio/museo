import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import it from './locales/it.json';
import en from './locales/en.json';
import de from './locales/de.json';

const requestedLanguage = new URLSearchParams(window.location.search).get('lang');
const storedLanguage = localStorage.getItem('museo-lang');
const initialLanguage = ['it', 'en', 'de'].includes(requestedLanguage) ? requestedLanguage : ['it', 'en', 'de'].includes(storedLanguage) ? storedLanguage : 'it';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      it: { translation: it },
      en: { translation: en },
      de: { translation: de },
    },
    lng: initialLanguage,
    fallbackLng: 'it',
    interpolation: { escapeValue: false },
  });

document.documentElement.lang = initialLanguage;
i18n.on('languageChanged', (language) => { document.documentElement.lang = language; });

export default i18n;
