import { APIUser, User } from '@/types/models'
import { COUNTRY_CODES } from './countryCodes'

export const EMPTY_API_USER: APIUser = {
  email: '',
  displayName: '',
  photoURL: '',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

export const EMPTY_USER: User = {
  id: '',
  email: '',
  displayName: '',
  photoURL: '',
  createdAt: new Date(),
  updatedAt: new Date(),
}

export const DEFAULT_COUNTRY_CODE = COUNTRY_CODES[0]
