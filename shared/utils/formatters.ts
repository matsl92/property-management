import { Currency } from '@/shared/types/base'

export const formatCurrency = (
  amount: number,
  currency: Currency = 'USD',
  locale: string = 'en-US',
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount)
}

export const formatRecordDate = (
  date: Date,
  locale: string = 'en-US',
): string => {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
