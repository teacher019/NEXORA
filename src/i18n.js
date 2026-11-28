import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import bnTranslation from './locales/bn/translation.json'
import enTranslation from './locales/en/translation.json'

const LANGUAGE_STORAGE_KEY = 'nexora-language'

function getInitialLanguage() {
  try {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)

    return savedLanguage === 'en' ? 'en' : 'bn'
  } catch {
    return 'bn'
  }
}

i18n
  .use(initReactI18next)
  .init({
    resources: {
      bn: {
        translation: bnTranslation,
      },
      en: {
        translation: enTranslation,
      },
    },
    lng: getInitialLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  })

i18n.on('languageChanged', (language) => {
  try {
    localStorage.setItem(
      LANGUAGE_STORAGE_KEY,
      language.startsWith('en') ? 'en' : 'bn'
    )
  } catch {
    // Storage may be unavailable.
  }
})

export default i18n
