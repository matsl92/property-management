import { MovementTypes } from '@/shared/types/base'
import { Expense, Movement, Rent } from '@/shared/types/local'
import { ExpenseWithMovement, RentWithMovement } from '@/types/property'

export const convertToRentWithMovement = (
  rent: Rent,
  movement: Movement,
): RentWithMovement => {
  if (movement.type !== MovementTypes.RENT) {
    throw new Error('Movement must be of type "rent"')
  }

  const { id: rentId, ...rentWithoutId } = rent
  const { id: movementId, ...movementWithoutId } = movement

  return {
    ...rentWithoutId,
    ...movementWithoutId,
  }
}

export const convertToExpenseWithMovement = (
  expense: Expense,
  movement: Movement,
): ExpenseWithMovement => {
  if (movement.type !== MovementTypes.EXPENSE) {
    throw new Error('Movement must be of type "expense"')
  }

  const { id: expenseId, ...expenseWithoutId } = expense
  const { id: movementId, ...movementWithoutId } = movement

  return {
    ...expenseWithoutId,
    ...movementWithoutId,
  }
}
