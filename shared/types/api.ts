import { CategoryNature } from './base'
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

export type APIMovement =
  | GenericAccountToAccountMovement<number>
  | GenericFoundToInvestmentMovement<number>
  | GenericExpenseMovement<number>
  | GenericRentMovement<number>

export type APIExpense = GenericExpense<number>

export type APIRent = GenericRent<number>

export type APIInvestment = GenericInvestment<number>

export type APIFound = GenericFound<number>

export type APIUser = GenericUser<number>

export type APIAccount = GenericAccount<number>

export type APIProperty = GenericProperty<number>

export type APILabel = {
  name: string
  color: string
}

export type APICategory = {
  name: string
  categoryNature: CategoryNature
}
