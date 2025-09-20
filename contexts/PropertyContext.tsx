import { docs, subcollections } from '@/firebase/firestore'
import { MovementTypes } from '@/shared/types/base'
import {
  Account,
  Expense,
  ExpenseMovement,
  Movement,
  Property,
  Rent,
  RentMovement,
} from '@/shared/types/local'
import {
  convertAPIAccountToAccount,
  convertAPIExpenseToExpense,
  convertAPIMovementToMovement,
  convertAPIPropertyToProperty,
  convertAPIRentToRent,
} from '@/shared/utils/converters'
import {
  AccountWithInnerData,
  ExpenseWithMovement,
  PropertyWithInnerData,
  RentWithMovement,
} from '@/types/property'
import { onSnapshot } from '@react-native-firebase/firestore'
import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useUser } from './UserContext'

interface PropertyContextType {
  managedProperties: PropertyWithInnerData[]
  investedProperties: PropertyWithInnerData[]
  propertiesLoading: boolean
  getPropertyById: (propertyId: string) => PropertyWithInnerData | undefined
  getAllProperties: () => PropertyWithInnerData[]
}

const PropertyContext = createContext<PropertyContextType | null>(null)

interface PropertyProviderProps {
  children: ReactNode
}

export const PropertyProvider: FC<PropertyProviderProps> = ({ children }) => {
  const { user } = useUser()
  const [managedProperties, setManagedProperties] = useState<
    PropertyWithInnerData[]
  >([])
  const [investedProperties, setInvestedProperties] = useState<
    PropertyWithInnerData[]
  >([])
  const [propertiesLoading, setPropertiesLoading] = useState<boolean>(false)

  // State to store documents from Firestore
  const [rawProperties, setRawProperties] = useState<Map<string, Property>>(
    () => new Map<string, Property>(),
  )
  const [rawAccounts, setRawAccounts] = useState<
    Map<string, Map<string, Account>>
  >(() => new Map<string, Map<string, Account>>())
  const [rawMovements, setRawMovements] = useState<
    Map<string, Map<string, Movement>>
  >(() => new Map<string, Map<string, Movement>>())
  const [rawExpenses, setRawExpenses] = useState<
    Map<string, Map<string, Expense>>
  >(() => new Map<string, Map<string, Expense>>())
  const [rawRents, setRawRents] = useState<Map<string, Map<string, Rent>>>(
    () => new Map<string, Map<string, Rent>>(),
  )

  // Type guards for movement types
  const isExpenseMovement = (
    movement: Movement,
  ): movement is ExpenseMovement => {
    return movement.type === MovementTypes.EXPENSE && 'expenseId' in movement
  }

  const isRentMovement = (movement: Movement): movement is RentMovement => {
    return movement.type === MovementTypes.RENT && 'rentId' in movement
  }

  const aggregatePropertyData = useCallback(
    (propertyId: string): PropertyWithInnerData | null => {
      const property = rawProperties.get(propertyId)
      if (!property) return null

      const accounts: Map<string, Account> =
        rawAccounts.get(propertyId) || new Map<string, Account>()
      const movements: Map<string, Movement> =
        rawMovements.get(propertyId) || new Map<string, Movement>()
      const expenses: Map<string, Expense> =
        rawExpenses.get(propertyId) || new Map<string, Expense>()
      const rents: Map<string, Rent> =
        rawRents.get(propertyId) || new Map<string, Rent>()

      const accountsWithMovements: AccountWithInnerData[] = Array.from(
        accounts.values(),
      ).map((account: Account) => {
        const accountMovements: (RentWithMovement | ExpenseWithMovement)[] = []

        // Find movements for this account
        Array.from(movements.values()).forEach((movement: Movement) => {
          const isFromThisAccount = movement.from === account.id
          const isToThisAccount = movement.to === account.id

          if (!isFromThisAccount && !isToThisAccount) return

          if (isExpenseMovement(movement)) {
            const expense: Expense | undefined = expenses.get(
              movement.expenseId,
            )
            if (expense) {
              const expenseWithMovement: ExpenseWithMovement = {
                ...expense,
                ...movement,
              }
              accountMovements.push(expenseWithMovement)
            }
          }

          if (isRentMovement(movement)) {
            const rent: Rent | undefined = rents.get(movement.rentId)
            if (rent) {
              const rentWithMovement: RentWithMovement = {
                ...rent,
                ...movement,
              }
              accountMovements.push(rentWithMovement)
            }
          }
        })

        const accountWithMovements: AccountWithInnerData = {
          ...account,
          movements: accountMovements,
        }
        return accountWithMovements
      })

      const propertyWithInnerData: PropertyWithInnerData = {
        ...property,
        accounts: accountsWithMovements,
      }
      return propertyWithInnerData
    },
    [rawProperties, rawAccounts, rawMovements, rawExpenses, rawRents],
  )

  const aggregateAllPropertiesData = useCallback((): void => {
    const allPropertyIds: Set<string> = new Set<string>([
      ...user.managedProperties,
      ...user.investedProperties,
    ])

    const managed: PropertyWithInnerData[] = []
    const invested: PropertyWithInnerData[] = []

    allPropertyIds.forEach((propertyId: string) => {
      const aggregatedProperty: PropertyWithInnerData | null =
        aggregatePropertyData(propertyId)
      if (aggregatedProperty) {
        if (user.managedProperties.includes(propertyId)) {
          managed.push(aggregatedProperty)
        }
        if (user.investedProperties.includes(propertyId)) {
          invested.push(aggregatedProperty)
        }
      }
    })

    setManagedProperties(managed)
    setInvestedProperties(invested)
  }, [user.managedProperties, user.investedProperties, aggregatePropertyData])

  useEffect(() => {
    aggregateAllPropertiesData()
  }, [aggregateAllPropertiesData])

  const setupPropertyListeners = useCallback(
    (propertyId: string): Array<() => void> => {
      const unsubscribeFunctions: Array<() => void> = []

      // 1. Property document listener
      const propertyRef = docs.property(propertyId)
      const propertyUnsubscribe = onSnapshot(
        propertyRef,
        doc => {
          const data = doc.data()
          if (doc.exists() && data) {
            const convertedProperty = convertAPIPropertyToProperty(
              propertyId,
              data,
            )
            setRawProperties(prev =>
              new Map(prev).set(propertyId, convertedProperty),
            )
          } else {
            setRawProperties(prev => {
              const newMap = new Map(prev)
              newMap.delete(propertyId)
              return newMap
            })
          }
        },
        error => {
          console.error(
            `Property ${propertyId} document observer error:`,
            error,
          )
          setRawProperties(prev => {
            const newMap = new Map(prev)
            newMap.delete(propertyId)
            return newMap
          })
        },
      )
      unsubscribeFunctions.push(propertyUnsubscribe)

      // 2. Accounts subcollection listener
      const accountsRef = subcollections.accounts(propertyId)
      const accountsUnsubscribe = onSnapshot(
        accountsRef,
        snapshot => {
          const accountsMap = new Map<string, Account>()
          snapshot.docs.forEach(doc => {
            const data = doc.data()
            if (data) {
              const convertedAccount = convertAPIAccountToAccount(doc.id, data)
              accountsMap.set(doc.id, convertedAccount)
            }
          })
          setRawAccounts(prev => new Map(prev).set(propertyId, accountsMap))
        },
        error => {
          console.error(
            `Property ${propertyId} accounts observer error:`,
            error,
          )
          setRawAccounts(prev => {
            const newMap = new Map(prev)
            newMap.delete(propertyId)
            return newMap
          })
        },
      )
      unsubscribeFunctions.push(accountsUnsubscribe)

      // 3. Movements subcollection listener
      const movementsRef = subcollections.movements(propertyId)
      const movementsUnsubscribe = onSnapshot(
        movementsRef,
        snapshot => {
          const movementsMap = new Map<string, Movement>()
          snapshot.docs.forEach(doc => {
            const data = doc.data()
            if (data) {
              const convertedMovement = convertAPIMovementToMovement(
                doc.id,
                data,
              )
              movementsMap.set(doc.id, convertedMovement)
            }
          })
          setRawMovements(prev => new Map(prev).set(propertyId, movementsMap))
        },
        error => {
          console.error(
            `Property ${propertyId} movements observer error:`,
            error,
          )
          setRawMovements(prev => {
            const newMap = new Map(prev)
            newMap.delete(propertyId)
            return newMap
          })
        },
      )
      unsubscribeFunctions.push(movementsUnsubscribe)

      // 4. Expenses subcollection listener
      const expensesRef = subcollections.expenses(propertyId)
      const expensesUnsubscribe = onSnapshot(
        expensesRef,
        snapshot => {
          const expensesMap = new Map<string, Expense>()
          snapshot.docs.forEach(doc => {
            const data = doc.data()
            if (data) {
              const convertedExpense = convertAPIExpenseToExpense(doc.id, data)
              expensesMap.set(doc.id, convertedExpense)
            }
          })
          setRawExpenses(prev => new Map(prev).set(propertyId, expensesMap))
        },
        error => {
          console.error(
            `Property ${propertyId} expenses observer error:`,
            error,
          )
          setRawExpenses(prev => {
            const newMap = new Map(prev)
            newMap.delete(propertyId)
            return newMap
          })
        },
      )
      unsubscribeFunctions.push(expensesUnsubscribe)

      // 5. Rents subcollection listener
      const rentsRef = subcollections.rents(propertyId)
      const rentsUnsubscribe = onSnapshot(
        rentsRef,
        snapshot => {
          const rentsMap = new Map<string, Rent>()
          snapshot.docs.forEach(doc => {
            const data = doc.data()
            if (data) {
              const convertedRent = convertAPIRentToRent(doc.id, data)
              rentsMap.set(doc.id, convertedRent)
            }
          })
          setRawRents(prev => new Map(prev).set(propertyId, rentsMap))
        },
        error => {
          console.error(`Property ${propertyId} rents observer error:`, error)
          setRawRents(prev => {
            const newMap = new Map(prev)
            newMap.delete(propertyId)
            return newMap
          })
        },
      )
      unsubscribeFunctions.push(rentsUnsubscribe)

      return unsubscribeFunctions
    },
    [],
  )

  const setupAllPropertyListeners = useCallback(():
    | (() => void)
    | undefined => {
    if (
      !user.id ||
      (user.managedProperties.length === 0 &&
        user.investedProperties.length === 0)
    ) {
      setRawProperties(new Map<string, Property>())
      setRawAccounts(new Map<string, Map<string, Account>>())
      setRawMovements(new Map<string, Map<string, Movement>>())
      setRawExpenses(new Map<string, Map<string, Expense>>())
      setRawRents(new Map<string, Map<string, Rent>>())
      setManagedProperties([])
      setInvestedProperties([])
      setPropertiesLoading(false)
      return undefined
    }

    setPropertiesLoading(true)
    const allUnsubscribeFunctions: Array<() => void> = []
    const allPropertyIds: Set<string> = new Set<string>([
      ...user.managedProperties,
      ...user.investedProperties,
    ])

    allPropertyIds.forEach((propertyId: string) => {
      if (propertyId) {
        const propertyUnsubscribes: Array<() => void> =
          setupPropertyListeners(propertyId)
        allUnsubscribeFunctions.push(...propertyUnsubscribes)
      }
    })

    setPropertiesLoading(false)

    const cleanup = (): void => {
      allUnsubscribeFunctions.forEach((unsubscribe: () => void) =>
        unsubscribe(),
      )
    }

    return cleanup
  }, [
    user.id,
    user.managedProperties,
    user.investedProperties,
    setupPropertyListeners,
  ])

  useEffect((): (() => void) | undefined => {
    const cleanup: (() => void) | undefined = setupAllPropertyListeners()
    return cleanup
  }, [setupAllPropertyListeners])

  const getPropertyById = useCallback(
    (propertyId: string): PropertyWithInnerData | undefined => {
      const managedProperty: PropertyWithInnerData | undefined =
        managedProperties.find(
          (p: PropertyWithInnerData) => p.id === propertyId,
        )
      if (managedProperty) return managedProperty

      const investedProperty: PropertyWithInnerData | undefined =
        investedProperties.find(
          (p: PropertyWithInnerData) => p.id === propertyId,
        )
      return investedProperty
    },
    [managedProperties, investedProperties],
  )

  const getAllProperties = useCallback((): PropertyWithInnerData[] => {
    const allPropertiesMap: Map<string, PropertyWithInnerData> = new Map<
      string,
      PropertyWithInnerData
    >()

    managedProperties.forEach((property: PropertyWithInnerData) => {
      allPropertiesMap.set(property.id, property)
    })

    investedProperties.forEach((property: PropertyWithInnerData) => {
      allPropertiesMap.set(property.id, property)
    })

    return Array.from(allPropertiesMap.values())
  }, [managedProperties, investedProperties])

  const contextValue: PropertyContextType = useMemo(
    (): PropertyContextType => ({
      managedProperties,
      investedProperties,
      propertiesLoading,
      getPropertyById,
      getAllProperties,
    }),
    [
      managedProperties,
      investedProperties,
      propertiesLoading,
      getPropertyById,
      getAllProperties,
    ],
  )

  return (
    <PropertyContext.Provider value={contextValue}>
      {children}
    </PropertyContext.Provider>
  )
}

export const useProperty = (): PropertyContextType => {
  const context = useContext(PropertyContext)
  if (!context) {
    throw new Error('useProperty must be used within a PropertyProvider')
  }
  return context
}
