import { useUser } from '@/contexts/UserContext'
import { auth } from '@/firebase/config'
import {
  FirebaseAuthTypes,
  signInWithPhoneNumber,
  signOut,
} from '@react-native-firebase/auth'
import { useState } from 'react'

interface UseAuthReturn {
  signInPhoneNumber: (countryCode: string, phoneNumber: string) => Promise<void>
  verifyCode: (verificationCode: string) => Promise<void>
  signOut: () => Promise<void>
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

export const useAuth = (): UseAuthReturn => {
  const [confirmation, setConfirmation] =
    useState<FirebaseAuthTypes.ConfirmationResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user } = useUser()

  console.log('user', user)

  const signInPhoneNumber = async (
    countryCode: string,
    phoneNumber: string,
  ): Promise<void> => {
    try {
      setIsLoading(true)
      setError(null)

      const formattedNumber = `${countryCode} ${phoneNumber}`
      const result = await signInWithPhoneNumber(auth, formattedNumber)

      setConfirmation(result)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to send verification code',
      )
      console.error('[useAuth] signInPhoneNumber error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const verifyCode = async (verificationCode: string): Promise<void> => {
    if (!confirmation) {
      setError('No verification was sent. Please request a code first.')
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      await confirmation.confirm(verificationCode)

      setConfirmation(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code')
      console.error('[useAuth] verifyCode error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async (): Promise<void> => {
    try {
      setIsLoading(true)
      setError(null)
      await signOut(auth)
      setConfirmation(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign out')
      console.error('[useAuth] signOut error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return {
    signInPhoneNumber,
    verifyCode,
    signOut: handleSignOut,
    isAuthenticated: !!user.id,
    isLoading,
    error,
  }
}
