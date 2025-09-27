import enAuth from '@/assets/translations/en/auth.json'
import enExpenses from '@/assets/translations/en/expenses.json'
import enMedia from '@/assets/translations/en/media.json'
import enPermission from '@/assets/translations/en/permission.json'
import enProfile from '@/assets/translations/en/profile.json'
import enProperties from '@/assets/translations/en/properties.json'
import enRents from '@/assets/translations/en/rents.json'
import enShared from '@/assets/translations/en/shared.json'
import esAuth from '@/assets/translations/es/auth.json'
import esExpenses from '@/assets/translations/es/expenses.json'
import esMedia from '@/assets/translations/es/media.json'
import esPermission from '@/assets/translations/es/permission.json'
import esProfile from '@/assets/translations/es/profile.json'
import esProperties from '@/assets/translations/es/properties.json'
import esRents from '@/assets/translations/es/rents.json'
import esShared from '@/assets/translations/es/shared.json'
import { DEFAULT_LANGUAGE } from '@/constants/defaultValues'
import { LanguageCode } from '@/shared/types/base'
import { formatDistanceToNow, Locale } from 'date-fns'
import { enUS, es } from 'date-fns/locale'
import * as Localization from 'expo-localization'
import i18n from 'i18next'
import React, {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: {
    shared: enShared,
    auth: enAuth,
    profile: enProfile,
    permission: enPermission,
    media: enMedia,
    properties: enProperties,
    rents: enRents,
    expenses: enExpenses,
  },
  es: {
    shared: esShared,
    auth: esAuth,
    profile: esProfile,
    permission: esPermission,
    media: esMedia,
    properties: esProperties,
    rents: esRents,
    expenses: esExpenses,
  },
}

const SUPPORTED_LANGUAGES: LanguageCode[] = ['en', 'es']

const getDeviceLanguageCode = (): LanguageCode => {
  const deviceLanguage = Localization.getLocales()[0]
    .languageCode as LanguageCode
  return SUPPORTED_LANGUAGES.includes(deviceLanguage)
    ? deviceLanguage
    : DEFAULT_LANGUAGE
}

interface I18nContextType {
  i18n: typeof i18n
  languageCode: LanguageCode
  setLanguageCode: (code: LanguageCode) => Promise<void>
  getDeviceLanguageCode: () => LanguageCode
  getDateLocale: () => Locale
  formatRelativeTime: (date: Date, options?: { addSuffix?: boolean }) => string
  formatDate: (date: Date) => string
}

interface I18nProviderProps {
  children: ReactNode
}

const I18nContext = createContext<I18nContextType | null>(null)

export const I18nProvider: FC<I18nProviderProps> = ({ children }) => {
  const [languageCode, setLanguageCode] = useState<LanguageCode>(
    getDeviceLanguageCode(),
  )
  const [isInitialized, setIsInitialized] = useState(false)

  const initializeI18n = useCallback(async (initialLanguage: LanguageCode) => {
    await i18n.use(initReactI18next).init({
      resources,
      lng: initialLanguage,
      fallbackLng: DEFAULT_LANGUAGE,
      interpolation: {
        escapeValue: false,
      },
      react: {
        useSuspense: false,
      },
    })

    setIsInitialized(true)
    return i18n
  }, [])

  const changeLanguageCode = useCallback(async (code: LanguageCode) => {
    if (!SUPPORTED_LANGUAGES.includes(code)) {
      console.warn(`Language ${code} is not supported`)
      return
    }

    try {
      await i18n.changeLanguage(code)
      setLanguageCode(code)
    } catch (error) {
      console.error('Failed to change language:', error)
    }
  }, [])

  const getDateLocale = useCallback((): Locale => {
    switch (languageCode) {
      case 'es':
        return es
      case 'en':
      default:
        return enUS
    }
  }, [languageCode])

  const formatRelativeTime = useCallback(
    (date: Date, options?: { addSuffix?: boolean }) => {
      return formatDistanceToNow(date, {
        addSuffix: options?.addSuffix ?? true,
        locale: getDateLocale(),
      })
    },
    [getDateLocale],
  )

  const formatDate = useCallback(
    (date: Date) => {
      const locale = languageCode === 'es' ? 'es-ES' : 'en-US'
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(date)
    },
    [languageCode],
  )

  useEffect(() => {
    if (!isInitialized) {
      initializeI18n(languageCode)
    }
  }, [initializeI18n, isInitialized, languageCode])

  const contextValue = useMemo(
    () => ({
      i18n,
      languageCode,
      setLanguageCode: changeLanguageCode,
      getDeviceLanguageCode,
      getDateLocale,
      formatRelativeTime,
      formatDate,
    }),
    [
      languageCode,
      changeLanguageCode,
      getDateLocale,
      formatRelativeTime,
      formatDate,
    ],
  )

  if (!isInitialized) {
    return null
  }

  return (
    <I18nContext.Provider value={contextValue}>{children}</I18nContext.Provider>
  )
}

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return context
}
