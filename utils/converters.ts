import {
  Account,
  APIAccount,
  APIExpense,
  APIFound,
  APIInvestment,
  APIRent,
  APIUser,
  Expense,
  Found,
  Investment,
  Rent,
  User,
} from '@/shared/types/models'

export const convertAPIUserToUser = (id: string, apiUser: APIUser): User => {
  return {
    id,
    email: apiUser.email,
    displayName: apiUser.displayName,
    createdAt: new Date(apiUser.createdAt),
    updatedAt: new Date(apiUser.updatedAt),
    managedProperties: apiUser.managedProperties,
    investedProperties: apiUser.investedProperties,
  }
}

export const convertAPIFoundToFound = (
  id: string,
  apiFound: APIFound,
): Found => {
  return {
    id,
    ...apiFound,
    date: new Date(apiFound.date),
    createdAt: new Date(apiFound.createdAt),
    updatedAt: new Date(apiFound.updatedAt),
  }
}

export const convertAPIInvestmentToInvestment = (
  id: string,
  apiInvestment: APIInvestment,
): Investment => {
  return {
    id,
    ...apiInvestment,
    date: new Date(apiInvestment.date),
    createdAt: new Date(apiInvestment.createdAt),
    updatedAt: new Date(apiInvestment.updatedAt),
  }
}

export const convertAPIAccountToAccount = (
  id: string,
  apiAccount: APIAccount,
): Account => {
  return {
    id,
    ...apiAccount,
    createdAt: new Date(apiAccount.createdAt),
    updatedAt: new Date(apiAccount.updatedAt),
  }
}

export const convertAPIExpenseToExpense = (
  id: string,
  apiExpense: APIExpense,
): Expense => {
  return {
    id,
    ...apiExpense,
    date: new Date(apiExpense.date),
    createdAt: new Date(apiExpense.createdAt),
    updatedAt: new Date(apiExpense.updatedAt),
  }
}

export const convertAPIRentToRent = (id: string, apiRent: APIRent): Rent => {
  return {
    id,
    ...apiRent,
    start: new Date(apiRent.start),
    end: new Date(apiRent.end),
    createdAt: new Date(apiRent.createdAt),
    updatedAt: new Date(apiRent.updatedAt),
  }
}
