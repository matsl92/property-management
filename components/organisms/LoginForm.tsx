import { PhoneInputStep } from '@/components/organisms/PhoneInputStep'
import { VerificationStep } from '@/components/organisms/VerificationStep'
import { COUNTRY_CODES, CountryCode } from '@/constants/countryCodes'
import { useI18n } from '@/contexts/I18nContext'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'

interface LoginFormProps {
  onLoginSuccess?: () => void
}

type FormStep = 'phone' | 'verification'

export const LoginForm = ({ onLoginSuccess }: LoginFormProps) => {
  const { i18n } = useI18n()
  const { colors, spacing, borderRadius } = useTheme()
  const { signInPhoneNumber, verifyCode, isAuthenticated, isLoading, error } =
    useAuth()

  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(
    COUNTRY_CODES[0],
  )
  const [phoneNumber, setPhoneNumber] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [currentStep, setCurrentStep] = useState<FormStep>('phone')
  const [localError, setLocalError] = useState<string>('')

  const clearErrors = useCallback(() => {
    setLocalError('')
  }, [])

  const handlePhoneNumberChange = useCallback(
    (text: string) => {
      setPhoneNumber(text)
      clearErrors()
    },
    [clearErrors],
  )

  const handleVerificationCodeChange = useCallback(
    (text: string) => {
      setVerificationCode(text)
      clearErrors()
    },
    [clearErrors],
  )

  const handleSendCode = useCallback(async () => {
    clearErrors()

    if (!phoneNumber.trim()) {
      setLocalError(i18n.t('auth:signIn.errors.phoneRequired'))
      return
    }

    try {
      await signInPhoneNumber(selectedCountry.dialCode, phoneNumber.trim())
      setCurrentStep('verification')
    } catch (err) {
      console.error('Failed to send verification code:', err)
      setLocalError(i18n.t('auth:signIn.errors.sendCodeFailed'))
    }
  }, [
    clearErrors,
    phoneNumber,
    selectedCountry.dialCode,
    signInPhoneNumber,
    i18n,
  ])

  const handleVerifyCode = useCallback(async () => {
    clearErrors()

    if (!verificationCode.trim()) {
      setLocalError(i18n.t('auth:signIn.errors.codeRequired'))
      return
    }

    try {
      await verifyCode(verificationCode.trim())
      if (isAuthenticated) {
        onLoginSuccess?.()
      }
    } catch (err) {
      console.error('Failed to verify code:', err)
      setLocalError(i18n.t('auth:signIn.errors.verifyCodeFailed'))
    }
  }, [
    clearErrors,
    verificationCode,
    verifyCode,
    isAuthenticated,
    onLoginSuccess,
    i18n,
  ])

  const handleBackToPhone = useCallback(() => {
    setCurrentStep('phone')
    setVerificationCode('')
    clearErrors()
  }, [clearErrors])

  const handleCountrySelect = useCallback((country: CountryCode) => {
    setSelectedCountry(country)
  }, [])

  const displayError = localError || error || undefined
  const fullPhoneNumber = `${selectedCountry.dialCode} ${phoneNumber}`

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          padding: spacing.lg,
          borderRadius: borderRadius.lg,
          marginVertical: spacing.md,
          marginHorizontal: spacing.md,
        },
      ]}
    >
      {currentStep === 'verification' ? (
        <VerificationStep
          phoneNumber={fullPhoneNumber}
          verificationCode={verificationCode}
          isLoading={isLoading}
          error={displayError}
          onVerificationCodeChange={handleVerificationCodeChange}
          onVerifyCode={handleVerifyCode}
          onBackToPhone={handleBackToPhone}
        />
      ) : (
        <PhoneInputStep
          selectedCountry={selectedCountry}
          phoneNumber={phoneNumber}
          isLoading={isLoading}
          error={displayError}
          onCountrySelect={handleCountrySelect}
          onPhoneNumberChange={handlePhoneNumberChange}
          onSendCode={handleSendCode}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {},
})
