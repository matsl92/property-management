export type Platform = 'booking' | 'airbnb'

export type Currency = 'USD' | 'COP'

export type CategoryNature = 'lost' | 'maintained'

type WithId<T> = T & {
  id: string
}

type GenericMovement<Timestamp> =
  | {
      type: 'expense'
      expenseId: string
      amount: number
      from: string // accountId
      to: null
      date: Timestamp
    }
  | {
      type: 'rent'
      rentId: string
      amount: number
      from: null
      to: string // accountId
      date: Timestamp
    }
  | {
      type: 'foundToInvestment'
      investmentId: string
      amount: number
      from: string // foundId
      to: string // investmentId
      date: Timestamp
    }
  | {
      type: 'accountToAccount'
      transferId: string
      amount: number
      from: string // accountId
      to: string // accountId
      date: Timestamp
    }

type GenericUser<Timestamp> = {
  email: string
  displayName: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

type GenericAccount<Timestamp> = {
  name: string
  balance: number
  currency: Currency
  createdAt: Timestamp
  updatedAt: Timestamp
}

type GenericExpense<Timestamp> = {
  movementId: string
  description: string
  labels: string[] // labelId[]
  category: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

type GenericRent<Timestamp> = {
  movementId: string
  description: string
  tenant: string
  platform: Platform
  start: Timestamp
  end: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

type GenericInvestment<Timestamp> = {
  totalAmount: number
  description: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

type GenericFound<Timestamp> = {
  initialAmount: number
  availableAmount: number
  investorId: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

export type APIMovement = GenericMovement<string>

export type APIExpense = GenericExpense<string>

export type APIRent = GenericRent<string>

export type APIInvestment = GenericInvestment<string>

export type APIFound = GenericFound<string>

export type APIUser = GenericUser<string>

export type APIAccount = GenericAccount<string>

export type APILabel = {
  name: string
  color: string
}

export type APICategory = {
  name: string
  categoryNature: CategoryNature
}

export type Expense = WithId<GenericExpense<Date>>

export type Rent = WithId<GenericRent<Date>>

export type Investment = WithId<GenericInvestment<Date>>

export type Found = WithId<GenericFound<Date>>

export type Movement = WithId<GenericMovement<Date>>

export type User = WithId<GenericUser<Date>>

export type Account = WithId<GenericAccount<Date>>

export type Label = WithId<APILabel>

export type Category = WithId<APICategory>
