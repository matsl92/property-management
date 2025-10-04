import { MovementTypes } from '@/shared/types/base'
import { ExpenseMovement, Movement, RentMovement } from '@/shared/types/local'
import { ExpenseWithMovement, RentWithMovement } from '@/types/property'

export const isRentWithMovement = (
  item: RentWithMovement | ExpenseWithMovement,
): item is RentWithMovement => {
  return 'tenant' in item
}

export const isExpenseWithMovement = (
  item: RentWithMovement | ExpenseWithMovement,
): item is ExpenseWithMovement => {
  return 'category' in item
}

export const isExpenseMovement = (
  movement: Movement,
): movement is ExpenseMovement => {
  return movement.type === MovementTypes.EXPENSE && 'expenseId' in movement
}

export const isRentMovement = (
  movement: Movement,
): movement is RentMovement => {
  return movement.type === MovementTypes.RENT && 'rentId' in movement
}
