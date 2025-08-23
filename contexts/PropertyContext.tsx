import { docs } from '@/firebase/firestore'
import { Property } from '@/shared/types/local'
import { convertAPIPropertyToProperty } from '@/shared/utils/converters'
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
  managedProperties: Property[]
  investedProperties: Property[]
  propertiesLoading: boolean
  getPropertyById: (propertyId: string) => Property | undefined
  getAllProperties: () => Property[]
}

const PropertyContext = createContext<PropertyContextType | null>(null)

interface PropertyProviderProps {
  children: ReactNode
}

export const PropertyProvider: FC<PropertyProviderProps> = ({ children }) => {
  const { user } = useUser()
  const [managedProperties, setManagedProperties] = useState<Property[]>([])
  const [investedProperties, setInvestedProperties] = useState<Property[]>([])
  const [propertiesLoading, setPropertiesLoading] = useState<boolean>(false)

  const setupPropertyListenersForArray = useCallback(
    (
      propertyIds: string[],
      setterFunction: React.Dispatch<React.SetStateAction<Property[]>>,
      errorLabel: string,
    ): Array<() => void> => {
      const unsubscribeFunctions: Array<() => void> = []

      propertyIds.forEach(propertyId => {
        if (propertyId) {
          const propertyRef = docs.property(propertyId)
          const unsubscribe = onSnapshot(
            propertyRef,
            doc => {
              const data = doc.data()
              if (doc.exists() && data) {
                const convertedProperty = convertAPIPropertyToProperty(
                  propertyId,
                  data,
                )
                setterFunction(prev => {
                  const filtered = prev.filter(p => p.id !== propertyId)
                  return [...filtered, convertedProperty]
                })
              } else {
                setterFunction(prev => prev.filter(p => p.id !== propertyId))
              }
            },
            error => {
              console.error(
                `${errorLabel} property document observer error:`,
                error,
              )
              setterFunction(prev => prev.filter(p => p.id !== propertyId))
            },
          )
          unsubscribeFunctions.push(unsubscribe)
        }
      })

      return unsubscribeFunctions
    },
    [],
  )

  const setupPropertyListeners = useCallback(() => {
    if (
      !user.id ||
      (user.managedProperties.length === 0 &&
        user.investedProperties.length === 0)
    ) {
      setManagedProperties([])
      setInvestedProperties([])
      setPropertiesLoading(false)
      return
    }

    setPropertiesLoading(true)
    const allUnsubscribeFunctions: Array<() => void> = []

    // Set up listeners for managed properties
    if (user.managedProperties.length > 0) {
      const managedUnsubscribes = setupPropertyListenersForArray(
        user.managedProperties,
        setManagedProperties,
        'Managed',
      )
      allUnsubscribeFunctions.push(...managedUnsubscribes)
    }

    if (user.investedProperties.length > 0) {
      const investedUnsubscribes = setupPropertyListenersForArray(
        user.investedProperties,
        setInvestedProperties,
        'Invested',
      )
      allUnsubscribeFunctions.push(...investedUnsubscribes)
    }

    setPropertiesLoading(false)

    return () => {
      allUnsubscribeFunctions.forEach(unsubscribe => unsubscribe())
    }
  }, [
    user.id,
    user.managedProperties,
    user.investedProperties,
    setupPropertyListenersForArray,
  ])

  useEffect(() => {
    const cleanup = setupPropertyListeners()
    return cleanup
  }, [setupPropertyListeners])

  const getPropertyById = useCallback(
    (propertyId: string): Property | undefined => {
      const managedProperty = managedProperties.find(p => p.id === propertyId)
      if (managedProperty) return managedProperty

      const investedProperty = investedProperties.find(p => p.id === propertyId)
      return investedProperty
    },
    [managedProperties, investedProperties],
  )

  const getAllProperties = useCallback((): Property[] => {
    const allPropertiesMap = new Map<string, Property>()

    managedProperties.forEach(property => {
      allPropertiesMap.set(property.id, property)
    })

    investedProperties.forEach(property => {
      allPropertiesMap.set(property.id, property)
    })

    return Array.from(allPropertiesMap.values())
  }, [managedProperties, investedProperties])

  const contextValue = useMemo(
    () => ({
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
