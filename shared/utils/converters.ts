import { DEFAULT_CURRENCY, DEFAULT_PLATFORM } from '@/constants/defaultValues'
import {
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
} from '@/shared/types/api'
import {
  Account,
  Category,
  Expense,
  Found,
  Investment,
  Label,
  Movement,
  Property,
  Rent,
  User,
} from '@/shared/types/local'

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
    operatingAccountId: apiProperty.operatingAccountId || '',
    investmentAccountId: apiProperty.investmentAccountId || '',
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

export const convertUserToAPIUser = (user: User): APIUser => {
  return {
    email: user.email,
    displayName: user.displayName,
    createdAt: user.createdAt.getTime(),
    updatedAt: user.updatedAt.getTime(),
    managedProperties: user.managedProperties,
    investedProperties: user.investedProperties,
  }
}

export const convertFoundToAPIFound = (found: Found): APIFound => {
  return {
    initialAmount: found.initialAmount,
    availableAmount: found.availableAmount,
    investorId: found.investorId,
    date: found.date.getTime(),
    createdAt: found.createdAt.getTime(),
    updatedAt: found.updatedAt.getTime(),
  }
}

export const convertInvestmentToAPIInvestment = (
  investment: Investment,
): APIInvestment => {
  return {
    totalAmount: investment.totalAmount,
    description: investment.description,
    date: investment.date.getTime(),
    createdAt: investment.createdAt.getTime(),
    updatedAt: investment.updatedAt.getTime(),
  }
}

export const convertAccountToAPIAccount = (account: Account): APIAccount => {
  return {
    name: account.name,
    balance: account.balance,
    currency: account.currency,
    createdAt: account.createdAt.getTime(),
    updatedAt: account.updatedAt.getTime(),
  }
}

export const convertExpenseToAPIExpense = (expense: Expense): APIExpense => {
  return {
    movementId: expense.movementId,
    description: expense.description,
    labels: expense.labels,
    category: expense.category,
    date: expense.date.getTime(),
    createdAt: expense.createdAt.getTime(),
    updatedAt: expense.updatedAt.getTime(),
  }
}

export const convertRentToAPIRent = (rent: Rent): APIRent => {
  return {
    movementId: rent.movementId,
    description: rent.description,
    tenant: rent.tenant,
    platform: rent.platform,
    propertyId: rent.propertyId,
    start: rent.start.getTime(),
    end: rent.end.getTime(),
    createdAt: rent.createdAt.getTime(),
    updatedAt: rent.updatedAt.getTime(),
  }
}

export const convertMovementToAPIMovement = (
  movement: Movement,
): APIMovement => {
  return {
    ...movement,
    date: movement.date.getTime(),
  }
}

export const convertPropertyToAPIProperty = (
  property: Property,
): APIProperty => {
  return {
    name: property.name,
    image: property.image,
    managers: property.managers,
    investors: property.investors,
    operatingAccountId: property.operatingAccountId,
    investmentAccountId: property.investmentAccountId,
    createdAt: property.createdAt.getTime(),
    updatedAt: property.updatedAt.getTime(),
    createdBy: property.createdBy,
  }
}

export const convertLabelToAPILabel = (label: Label): APILabel => {
  return {
    name: label.name,
    color: label.color,
  }
}

export const convertCategoryToAPICategory = (
  category: Category,
): APICategory => {
  return {
    name: category.name,
    categoryNature: category.categoryNature,
  }
}
