import {
  Account,
  Expense,
  ExpenseMovement,
  Property,
  Rent,
  RentMovement,
} from '@/shared/types/local'

export type RentWithMovement = Omit<Rent, 'id'> & Omit<RentMovement, 'id'>

export type ExpenseWithMovement = Omit<Expense, 'id'> &
  Omit<ExpenseMovement, 'id'>

export type AccountWithInnerData = Account & {
  movements: (RentWithMovement | ExpenseWithMovement)[]
}

export type PropertyWithInnerData = Property & {
  accounts: AccountWithInnerData[]
}
