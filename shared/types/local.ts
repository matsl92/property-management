import { APICategory, APILabel } from './api'
import {
  GenericAccount,
  GenericAccountToAccountMovement,
  GenericExpense,
  GenericExpenseMovement,
  GenericFound,
  GenericFoundToInvestmentMovement,
  GenericInvestment,
  GenericProperty,
  GenericRent,
  GenericRentMovement,
  GenericUser,
} from './generics'

type WithId<T> = T & {
  id: string
}

export type AccountToAccountMovement = WithId<
  GenericAccountToAccountMovement<Date>
>

export type FoundToInvestmentMovement = WithId<
  GenericFoundToInvestmentMovement<Date>
>

export type ExpenseMovement = WithId<GenericExpenseMovement<Date>>

export type RentMovement = WithId<GenericRentMovement<Date>>

export type Movement =
  | AccountToAccountMovement
  | FoundToInvestmentMovement
  | ExpenseMovement
  | RentMovement

export type Expense = WithId<GenericExpense<Date>>

export type Rent = WithId<GenericRent<Date>>

export type Investment = WithId<GenericInvestment<Date>>

export type Found = WithId<GenericFound<Date>>

export type User = WithId<GenericUser<Date>>

export type Account = WithId<GenericAccount<Date>>

export type Label = WithId<APILabel>

export type Category = WithId<APICategory>

export type Property = WithId<GenericProperty<Date>>
