import { EMPTY_API_USER, EMPTY_USER } from '@/constants/defaultValues'
import { auth } from '@/firebase/config'
import { docs } from '@/firebase/firestore'
import { APIUser } from '@/shared/types/api'
import { User } from '@/shared/types/local'
import {
  convertAPIUserToUser,
  convertUserToAPIUser,
} from '@/shared/utils/converters'
import { onAuthStateChanged, signOut } from '@react-native-firebase/auth'
import {
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore'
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

interface UserContextType {
  user: User
  userLoading: boolean
  authInitializing: boolean
  createUser: (userId: User['id']) => Promise<void>
  removeAccount: () => Promise<void>
  setUser: (payload: Partial<User>) => Promise<void>
}

const UserContext = createContext<UserContextType | null>(null)

interface UserProviderProps {
  children: ReactNode
}

export const UserProvider: FC<UserProviderProps> = ({ children }) => {
  const [user, setUserState] = useState<User>(EMPTY_USER)
  const [userLoading, setUserLoading] = useState<boolean>(true)
  const [authInitializing, setAuthInitializing] = useState<boolean>(true)
  const [userId, setUserId] = useState<string>(EMPTY_USER.id)

  const createUser = useCallback(async (userId: User['id']) => {
    try {
      if (!userId) throw new Error('No userId provided')
      const userRef = docs.user(userId)
      const userDoc = await getDoc(userRef)
      if (userDoc.exists()) return

      const now = Date.now()
      const initUser: APIUser = {
        ...EMPTY_API_USER,
        createdAt: now,
        updatedAt: now,
      }
      await setDoc(userRef, initUser)

      setUserId(userId)
    } catch (e) {
      console.error('Error creating user', e)
      throw new Error('Error creating user', e as Error)
    }
  }, [])

  useEffect(() => {
    if (!userId) {
      setUserLoading(false)
      return
    }

    setUserLoading(true)
    const userRef = docs.user(userId)

    const unsubscribe = onSnapshot(
      userRef,
      doc => {
        const data = doc.data()
        if (doc.exists() && data) {
          const convertedUser = convertAPIUserToUser(userId, data)
          setUserState(convertedUser)
        }
        setUserLoading(false)
      },
      error => {
        console.error('User document observer error:', error)
        setUserLoading(false)
      },
    )

    return () => unsubscribe()
  }, [userId])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async authUser => {
      if (authUser) {
        try {
          await createUser(authUser.uid)
          setUserId(authUser.uid)
        } catch (error) {
          console.error('Error creating user on sign in:', error)
        }
      } else {
        setUserId('')
        setUserState(EMPTY_USER)
      }

      if (authInitializing) setAuthInitializing(false)
    })

    return () => unsubscribe()
  }, [createUser, authInitializing])

  const setUser = useCallback(
    async (payload: Partial<User>) => {
      try {
        if (!user.id) throw new Error('No user available')
        const docRef = docs.user(user.id)
        const userDoc = await getDoc(docRef)
        const userData = userDoc.data()
        if (!userDoc.exists() || !userData) throw new Error('User not found')
        const convertedUser = convertAPIUserToUser(user.id, userData)
        const updatedUser = { ...convertedUser, ...payload }
        await updateDoc(docRef, convertUserToAPIUser(updatedUser))
      } catch (e) {
        console.error('Error setting user data', e)
        throw new Error('Error setting user data', e as Error)
      }
    },
    [user.id],
  )

  const removeAccount = useCallback(async () => {
    try {
      if (!auth.currentUser) throw new Error('No user signed in')
      // await deleteAccount()
      await signOut(auth)
    } catch (e) {
      console.error('Error deleting account', e)
      throw new Error('Error deleting account', e as Error)
    }
  }, [])

  const contextValue = useMemo(
    () => ({
      user,
      userLoading,
      authInitializing,
      createUser,
      removeAccount,
      setUser,
    }),
    [user, userLoading, authInitializing, createUser, removeAccount, setUser],
  )

  return (
    <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>
  )
}

export const useUser = (): UserContextType => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}
