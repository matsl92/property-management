import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { Label } from '@/components/atoms/Label'
import { COUNTRY_CODES, CountryCode } from '@/constants/countryCodes'
import { useI18n } from '@/contexts/I18nContext'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { useCallback, useState } from 'react'
import {
  FlatList,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'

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
  const [showCountryPicker, setShowCountryPicker] = useState(false)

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
    setShowCountryPicker(false)
  }, [])

  const renderCountryItem = useCallback(
    ({ item }: { item: CountryCode }) => (
      <TouchableOpacity
        style={[
          styles.countryItem,
          {
            borderBottomColor: colors.borderSecondary,
            padding: spacing.md,
          },
        ]}
        onPress={() => handleCountrySelect(item)}
      >
        <Label size="large" style={{ marginRight: spacing.sm }}>
          {item.flag}
        </Label>
        <Label
          variant="primary"
          style={{ ...styles.countryName, marginLeft: spacing.md }}
        >
          {item.name}
        </Label>
        <Label variant="secondary">{item.dialCode}</Label>
      </TouchableOpacity>
    ),
    [colors.borderSecondary, spacing, handleCountrySelect],
  )

  const displayError = localError || error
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
        <>
          <Label
            variant="primary"
            size="large"
            weight="bold"
            align="center"
            style={{ marginBottom: spacing.sm }}
          >
            {i18n.t('auth:signIn.verification.title')}
          </Label>

          <Label
            variant="secondary"
            align="center"
            style={{ marginBottom: spacing.lg }}
          >
            {i18n.t('auth:signIn.verification.subtitle', {
              phoneNumber: fullPhoneNumber,
            })}
          </Label>

          <View style={{ marginBottom: spacing.lg }}>
            <InputField
              label={i18n.t('auth:signIn.phoneNumber')}
              value={verificationCode}
              onChangeText={handleVerificationCodeChange}
              placeholder={i18n.t('auth:signIn.verification.placeholder')}
              keyboardType="numeric"
              maxLength={6}
              variant="outline"
              error={displayError || undefined}
              containerStyle={{ marginBottom: spacing.md }}
            />
          </View>

          <Button
            title={
              isLoading
                ? i18n.t('auth:signIn.verification.verifying')
                : i18n.t('auth:signIn.verification.verify')
            }
            onPress={handleVerifyCode}
            loading={isLoading}
            disabled={isLoading}
            variant="primary"
            size="medium"
          />

          <Button
            title={i18n.t('auth:signIn.verification.backToPhone')}
            onPress={handleBackToPhone}
            variant="text"
            size="medium"
          />
        </>
      ) : (
        <>
          <Label
            variant="primary"
            size="large"
            weight="bold"
            align="center"
            style={{ marginBottom: spacing.sm }}
          >
            {i18n.t('auth:signIn.title')}
          </Label>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="primary"
              weight="semibold"
              style={{ marginBottom: spacing.sm }}
            >
              {i18n.t('auth:signIn.country')}
            </Label>
            <TouchableOpacity
              style={[
                styles.countrySelector,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.backgroundSecondary,
                  borderRadius: borderRadius.md,
                  padding: spacing.md,
                },
              ]}
              onPress={() => setShowCountryPicker(true)}
            >
              <Label size="large" style={{ marginRight: spacing.sm }}>
                {selectedCountry.flag}
              </Label>
              <Label variant="primary" style={styles.countrySelectorText}>
                {selectedCountry.name} ({selectedCountry.dialCode})
              </Label>
            </TouchableOpacity>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <InputField
              label={i18n.t('auth:signIn.phoneNumber')}
              value={phoneNumber}
              onChangeText={handlePhoneNumberChange}
              placeholder={i18n.t('auth:signIn.phoneNumberPlaceholder')}
              keyboardType="phone-pad"
              variant="outline"
              error={displayError || undefined}
              leftIcon={
                <Label
                  variant="secondary"
                  style={{ paddingHorizontal: spacing.sm }}
                >
                  {selectedCountry.dialCode}
                </Label>
              }
              containerStyle={{ marginBottom: spacing.md }}
            />
          </View>

          <Button
            title={
              isLoading
                ? i18n.t('auth:signIn.sending')
                : i18n.t('auth:signIn.sendCode')
            }
            onPress={handleSendCode}
            loading={isLoading}
            disabled={isLoading}
            variant="primary"
            size="medium"
          />
        </>
      )}

      <Modal
        visible={showCountryPicker}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.background },
          ]}
        >
          <View
            style={[
              styles.modalHeader,
              {
                borderBottomColor: colors.border,
                padding: spacing.lg,
              },
            ]}
          >
            <Label variant="primary" size="large" weight="bold">
              {i18n.t('auth:signIn.countryPicker.title')}
            </Label>
            <TouchableOpacity
              style={{ padding: spacing.sm }}
              onPress={() => setShowCountryPicker(false)}
            >
              <Label variant="primary" weight="semibold">
                {i18n.t('auth:signIn.countryPicker.close')}
              </Label>
            </TouchableOpacity>
          </View>
          <FlatList
            data={COUNTRY_CODES}
            renderItem={renderCountryItem}
            keyExtractor={item => item.code}
            style={styles.countryList}
          />
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {},
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  countrySelectorText: {
    flex: 1,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  countryList: {
    flex: 1,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  countryName: {
    flex: 1,
  },
})
