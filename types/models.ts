export type Platform = 'booking' | 'airbnb'

export type Currency = 'USD' | 'COP'

export type CategoryNature = 'lost' | 'maintained'

export type APIMovement =
  | {
      type: 'expense'
      expenseId: string
      amount: number
      from: string // accountId
      to: null
    }
  | {
      type: 'rent'
      rentId: string
      amount: number
      from: null
      to: string // accountId
    }
  | {
      type: 'foundToInvestment'
      investmentId: string
      amount: number
      from: string // foundId
      to: string // investmentId
    }
  | {
      type: 'accountToAccount'
      transferId: string
      amount: number
      from: string // accountId
      to: string // accountId
    }

// Generic types
type WithId<T> = T & {
  id: string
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
  movements: string[] // movementId[]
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
  movements: string[] // movementId[]
  totalAmount: number
  description: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

type GenericFound<Timestamp> = {
  movements: string[] // movementId[]
  initialAmount: number
  availableAmount: number
  investorId: string
  date: Timestamp
  createdAt: Timestamp
  updatedAt: Timestamp
}

// API types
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

// Non-prefixed types
export type Expense = WithId<GenericExpense<Date>>

export type Rent = WithId<GenericRent<Date>>

export type Investment = WithId<GenericInvestment<Date>>

export type Found = WithId<GenericFound<Date>>

export type Movement = WithId<APIMovement>

export type User = WithId<GenericUser<Date>>

export type Account = WithId<GenericAccount<Date>>

export type Label = WithId<APILabel>

export type Category = WithId<APICategory>
