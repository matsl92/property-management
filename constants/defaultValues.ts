import { APIUser } from '@/shared/types/api'
import { Currency, Platform } from '@/shared/types/base'
import { User } from '@/shared/types/local'
import { COUNTRY_CODES } from './countryCodes'

export interface PlatformOption {
  value: Platform
  label: string
}

export const getPlatformOptions = (
  t: (key: string) => string,
): PlatformOption[] => [
  { value: 'booking', label: t('rents:form.fields.platform.options.booking') },
  { value: 'airbnb', label: t('rents:form.fields.platform.options.airbnb') },
]

export const EMPTY_API_USER: APIUser = {
  email: '',
  displayName: '',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  managedProperties: [],
  investedProperties: [],
}

export const EMPTY_USER: User = {
  id: '',
  email: '',
  displayName: '',
  createdAt: new Date(),
  updatedAt: new Date(),
  managedProperties: [],
  investedProperties: [],
}

export const DEFAULT_COUNTRY_CODE = COUNTRY_CODES[0]

export const DEFAULT_LANGUAGE = 'en'

export const DEFAULT_PLATFORM: Platform = 'booking'

export const DEFAULT_CURRENCY: Currency = 'USD'
