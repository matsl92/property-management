export type LanguageCode = 'en' | 'es'

export type Platform = 'booking' | 'airbnb'

export type Currency = 'USD' | 'COP'

export type CategoryNature = 'lost' | 'maintained'

export enum MovementTypes {
  ACCOUNT_TO_ACCOUNT = 'accountToAccount',
  FOUND_TO_INVESTMENT = 'foundToInvestment',
  EXPENSE = 'expense',
  RENT = 'rent',
}
