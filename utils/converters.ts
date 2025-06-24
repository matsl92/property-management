import {
  Account,
  APIAccount,
  APIExpense,
  APIFound,
  APIInvestment,
  APIOperatingExpense,
  APIRent,
  APIUser,
  Expense,
  Found,
  Investment,
  OperatingExpense,
  Rent,
  User,
} from '@/types/models'

export const convertAPIUserToUser = (
  userId: string,
  apiUser: APIUser,
): User => {
  return {
    id: userId,
    email: apiUser.email,
    displayName: apiUser.displayName,
    photoURL: apiUser.photoURL,
    createdAt: new Date(apiUser.createdAt),
    updatedAt: new Date(apiUser.updatedAt),
  }
}

export const convertAPIOperatingExpenseToOperatingExpense = (
  apiOperatingExpense: APIOperatingExpense,
): OperatingExpense => {
  return {
    ...apiOperatingExpense,
    date: new Date(apiOperatingExpense.date),
    createdAt: new Date(apiOperatingExpense.createdAt),
    updatedAt: new Date(apiOperatingExpense.updatedAt),
  }
}

export const convertAPIFoundToFound = (apiFound: APIFound): Found => {
  return {
    ...apiFound,
    date: new Date(apiFound.date),
    createdAt: new Date(apiFound.createdAt),
    updatedAt: new Date(apiFound.updatedAt),
  }
}

export const convertAPIInvestmentToInvestment = (
  apiInvestment: APIInvestment,
): Investment => {
  return {
    ...apiInvestment,
    date: new Date(apiInvestment.date),
    createdAt: new Date(apiInvestment.createdAt),
    updatedAt: new Date(apiInvestment.updatedAt),
  }
}

export const convertAPIAccountToAccount = (apiAccount: APIAccount): Account => {
  return {
    ...apiAccount,
    createdAt: new Date(apiAccount.createdAt),
    updatedAt: new Date(apiAccount.updatedAt),
  }
}

export const convertAPIExpenseToExpense = (apiExpense: APIExpense): Expense => {
  return {
    ...apiExpense,
    date: new Date(apiExpense.date),
    createdAt: new Date(apiExpense.createdAt),
    updatedAt: new Date(apiExpense.updatedAt),
  }
}

export const convertAPIRentToRent = (apiRent: APIRent): Rent => {
  return {
    ...apiRent,
    date: new Date(apiRent.date),
    createdAt: new Date(apiRent.createdAt),
    updatedAt: new Date(apiRent.updatedAt),
  }
}
