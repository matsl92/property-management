import { Currency, MovementTypes, Platform } from './base'

export type GenericExpenseMovement<Timestamp> = {
  type: MovementTypes.EXPENSE
  expenseId: string
  amount: number
  from: string // accountId
  to: null
  date: Timestamp
}

export type GenericRentMovement<Timestamp> = {
  type: MovementTypes.RENT
  rentId: string
  amount: number
  from: null
  to: string // accountId
  date: Timestamp
}

export type GenericFoundToInvestmentMovement<Timestamp> = {
  type: MovementTypes.FOUND_TO_INVESTMENT
  investmentId: string
  amount: number
  from: string // foundId
  to: string // investmentId
  date: Timestamp
}

export type GenericAccountToAccountMovement<Timestamp> = {
  type: MovementTypes.ACCOUNT_TO_ACCOUNT
  transferId: string
  amount: number
  from: string // accountId
  to: string // accountId
  date: Timestamp
}

export type GenericUser<Timestamp> = {
  email: string
  displayName: string
  managedProperties: string[]
  investedProperties: string[]
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type GenericAccount<Timestamp> = {
  name: string
  balance: number
  currency: Currency
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type GenericExpense<Timestamp> = {
  movementId: string
  description: string
  labels: string[] // labelId[]
  category: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type GenericRent<Timestamp> = {
  movementId: string
  description: string
  tenant: string
  platform: Platform
  propertyId: string
  start: Timestamp
  end: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}
export type GenericInvestment<Timestamp> = {
  totalAmount: number
  description: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type GenericFound<Timestamp> = {
  initialAmount: number
  availableAmount: number
  investorId: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type GenericProperty<Timestamp> = {
  name: string
  image?: string
  managers: string[]
  investors: string[]
  operatingAccountId: string
  investmentAccountId: string
  createdBy: string
  createdAt: Timestamp
  updatedAt: Timestamp
}
