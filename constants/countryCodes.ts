export type CountryCode = {
  name: string
  code: string
  flag: string
  dialCode: string
}

export const COUNTRY_CODES: CountryCode[] = [
  {
    name: 'United States',
    code: 'US',
    flag: '🇺🇸',
    dialCode: '+1',
  },
  {
    name: 'Colombia',
    code: 'CO',
    flag: '🇨🇴',
    dialCode: '+57',
  },
]
