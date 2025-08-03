import { DEFAULT_CURRENCY, DEFAULT_PLATFORM } from '@/constants/defaultValues'
import {
  Account,
  APIAccount,
  APICategory,
  APIExpense,
  APIFound,
  APIInvestment,
  APILabel,
  APIMovement,
  APIProperty,
  APIRent,
  APIUser,
  Category,
  Expense,
  Found,
  Investment,
  Label,
  Movement,
  Property,
  Rent,
  User,
} from '@/shared/types/models'

export const convertAPIUserToUser = (id: string, apiUser: APIUser): User => {
  return {
    id,
    email: apiUser.email || '',
    displayName: apiUser.displayName || '',
    createdAt: new Date(apiUser.createdAt ?? Date.now()),
    updatedAt: new Date(apiUser.updatedAt ?? Date.now()),
    managedProperties: apiUser.managedProperties || [],
    investedProperties: apiUser.investedProperties || [],
  }
}

export const convertAPIFoundToFound = (
  id: string,
  apiFound: APIFound,
): Found => {
  return {
    id,
    initialAmount: apiFound.initialAmount ?? 0,
    availableAmount: apiFound.availableAmount ?? 0,
    investorId: apiFound.investorId || '',
    date: new Date(apiFound.date ?? Date.now()),
    createdAt: new Date(apiFound.createdAt ?? Date.now()),
    updatedAt: new Date(apiFound.updatedAt ?? Date.now()),
  }
}

export const convertAPIInvestmentToInvestment = (
  id: string,
  apiInvestment: APIInvestment,
): Investment => {
  return {
    id,
    totalAmount: apiInvestment.totalAmount ?? 0,
    description: apiInvestment.description || '',
    date: new Date(apiInvestment.date ?? Date.now()),
    createdAt: new Date(apiInvestment.createdAt ?? Date.now()),
    updatedAt: new Date(apiInvestment.updatedAt ?? Date.now()),
  }
}

export const convertAPIAccountToAccount = (
  id: string,
  apiAccount: APIAccount,
): Account => {
  return {
    id,
    name: apiAccount.name || '',
    balance: apiAccount.balance ?? 0,
    currency: apiAccount.currency || DEFAULT_CURRENCY,
    createdAt: new Date(apiAccount.createdAt ?? Date.now()),
    updatedAt: new Date(apiAccount.updatedAt ?? Date.now()),
  }
}

export const convertAPIExpenseToExpense = (
  id: string,
  apiExpense: APIExpense,
): Expense => {
  return {
    id,
    movementId: apiExpense.movementId || '',
    description: apiExpense.description || '',
    labels: apiExpense.labels || [],
    category: apiExpense.category || '',
    date: new Date(apiExpense.date ?? Date.now()),
    createdAt: new Date(apiExpense.createdAt ?? Date.now()),
    updatedAt: new Date(apiExpense.updatedAt ?? Date.now()),
  }
}

export const convertAPIRentToRent = (id: string, apiRent: APIRent): Rent => {
  return {
    id,
    movementId: apiRent.movementId || '',
    description: apiRent.description || '',
    tenant: apiRent.tenant || '',
    platform: apiRent.platform || DEFAULT_PLATFORM,
    propertyId: apiRent.propertyId || '',
    start: new Date(apiRent.start ?? Date.now()),
    end: new Date(apiRent.end ?? Date.now()),
    createdAt: new Date(apiRent.createdAt ?? Date.now()),
    updatedAt: new Date(apiRent.updatedAt ?? Date.now()),
  }
}

export const convertAPIMovementToMovement = (
  id: string,
  apiMovement: APIMovement,
): Movement => {
  return {
    id,
    ...apiMovement,
    date: new Date(apiMovement.date ?? Date.now()),
  }
}

export const convertAPIPropertyToProperty = (
  id: string,
  apiProperty: APIProperty,
): Property => {
  return {
    id,
    name: apiProperty.name || '',
    image: apiProperty.image,
    managers: apiProperty.managers || [],
    investors: apiProperty.investors || [],
    createdAt: new Date(apiProperty.createdAt ?? Date.now()),
    updatedAt: new Date(apiProperty.updatedAt ?? Date.now()),
    createdBy: apiProperty.createdBy || '',
  }
}

export const convertAPILabelToLabel = (
  id: string,
  apiLabel: APILabel,
): Label => {
  return {
    id,
    name: apiLabel.name || '',
    color: apiLabel.color || '#000000',
  }
}

export const convertAPICategoryToCategory = (
  id: string,
  apiCategory: APICategory,
): Category => {
  return {
    id,
    name: apiCategory.name || '',
    categoryNature: apiCategory.categoryNature || 'lost',
  }
}
