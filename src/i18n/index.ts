import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import zh from './locales/zh.json'
import zhTW from './locales/zh-TW.json'
import en from './locales/en.json'

export const SUPPORTED_LANGUAGES = [
  { code: 'en_US', label: 'English' },
  { code: 'zh_CN', label: '简体中文' },
  { code: 'zh_TW', label: '繁體中文' },
] as const

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code']

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en_US: { translation: en },
      zh_CN: { translation: zh },
      zh_TW: { translation: zhTW },
    },
    // 默认英文
    fallbackLng: 'en_US',
    supportedLngs: ['en_US', 'zh_CN', 'zh_TW'],
    // 仅按 localStorage 记忆用户选择，首次访问默认英文
    detection: {
      order: ['localStorage'],
      lookupLocalStorage: 'rwa_lang',
      caches: ['localStorage'],
    },
    interpolation: { escapeValue: false },
  })

export default i18n
