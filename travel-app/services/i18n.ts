import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';


import en from '../locales/en/translation.json';
import hi from '../locales/hi/translation.json';
import gu from '../locales/gu/translation.json';
import pa from '../locales/pa/translation.json';
import bn from '../locales/bn/translation.json';
import as from '../locales/as/translation.json';
import ur from '../locales/ur/translation.json';

// the translations
const resources = {
  en: {
    translation: en,
  },
  hi: {
    translation: hi,
  },
  gu: {
    translation: gu,
  },
  pa: {
    translation: pa,
  },
  bn: {
    translation: bn,
  },
  as: {
    translation: as,
  },
  ur: {
    translation: ur,
  },
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: Localization.getLocales()[0].languageCode, // default language
    fallbackLng: 'en', // fallback language if the user's language is not available

    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

export default i18n;
