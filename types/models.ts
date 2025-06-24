export type GenericUser<Timestamp> = {
  email: string
  displayName: string
  photoURL: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type APIUser = GenericUser<string>
export type User = GenericUser<Date> & {
  id: string
}

export type GenericOperatingExpense<Timestamp> = {
  amount: number
  description: string
  labels: string[]
  category: string
  accountId: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type APIOperatingExpense = GenericOperatingExpense<string>
export type OperatingExpense = GenericOperatingExpense<Date>

export type GenericFound<Timestamp> = {
  initialAmount: number
  availableAmount: number
  investorId: string
  charges: string[]
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type APIFound = GenericFound<string>
export type Found = GenericFound<Date>

export type GenericInvestment<Timestamp> = {
  totalAmount: number
  charges: string[]
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type APIInvestment = GenericInvestment<string>
export type Investment = GenericInvestment<Date>

export type APICharge = {
  amount: number
  foundId: string
  investmentId: string
}

export type APITransfer = {
  amount: number
  fromAccountId: string
  toAccountId: string
}

export type GenericAccount<Timestamp> = {
  name: string
  balance: number
  currency: Currency
  transfers: string[]
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type APIAccount = GenericAccount<string>
export type Account = GenericAccount<Date>

export type Currency = 'USD' | 'COP'

export type GenericExpense<Timestamp> = {
  amount: number
  accountId: string
  description: string
  labels: string[]
  category: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type APIExpense = GenericExpense<string>
export type Expense = GenericExpense<Date>

export type GenericRent<Timestamp> = {
  amount: number
  accountId: string
  description: string
  tenant: string
  platform: Platform
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type APIRent = GenericRent<string>
export type Rent = GenericRent<Date>

export type APILabel = {
  name: string
  color: string
}

export type APICategory = {
  name: string
  categoryNature: CategoryNature
}

export type CategoryNature = 'lost' | 'maintained'

export type Platform = 'booking' | 'airbnb'
