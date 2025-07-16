import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { Label } from '@/components/atoms/Label'
import { COUNTRY_CODES, CountryCode } from '@/constants/countryCodes'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import React, { useState } from 'react'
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

export const LoginForm = ({ onLoginSuccess }: LoginFormProps) => {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(
    COUNTRY_CODES[0],
  )
  const [phoneNumber, setPhoneNumber] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [showCountryPicker, setShowCountryPicker] = useState(false)
  const [step, setStep] = useState<'phone' | 'verification'>('phone')
  const [localError, setLocalError] = useState<string>('')
  const { colors, spacing, borderRadius } = useTheme()

  const { signInPhoneNumber, verifyCode, isAuthenticated, isLoading, error } =
    useAuth()

  const handleSendCode = async () => {
    setLocalError('')

    if (!phoneNumber.trim()) {
      setLocalError('Please enter a phone number')
      return
    }

    try {
      await signInPhoneNumber(selectedCountry.dialCode, phoneNumber.trim())
      setStep('verification')
    } catch (err) {
      console.error('Failed to send verification code:', err)
      setLocalError('Failed to send verification code. Please try again.')
    }
  }

  const handleVerifyCode = async () => {
    setLocalError('')

    if (!verificationCode.trim()) {
      setLocalError('Please enter the verification code')
      return
    }

    try {
      await verifyCode(verificationCode.trim())
      if (isAuthenticated) {
        onLoginSuccess?.()
      }
    } catch (err) {
      console.error('Failed to verify code:', err)
      setLocalError('Invalid verification code. Please try again.')
    }
  }

  const handleCountrySelect = (country: CountryCode) => {
    setSelectedCountry(country)
    setShowCountryPicker(false)
  }

  const renderCountryItem = ({ item }: { item: CountryCode }) => (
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
  )

  const displayError = localError || error

  if (step === 'verification') {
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
        <Label
          variant="primary"
          size="large"
          weight="bold"
          align="center"
          style={{ marginBottom: spacing.sm }}
        >
          Enter Verification Code
        </Label>

        <Label
          variant="secondary"
          align="center"
          style={{ marginBottom: spacing.lg }}
        >
          We sent a code to {selectedCountry.dialCode} {phoneNumber}
        </Label>

        <View style={{ marginBottom: spacing.lg }}>
          <InputField
            label="Verification Code"
            value={verificationCode}
            onChangeText={text => {
              setVerificationCode(text)
              setLocalError('')
            }}
            placeholder="Enter 6-digit code"
            keyboardType="numeric"
            maxLength={6}
            variant="outline"
            error={displayError || undefined}
            containerStyle={{ marginBottom: spacing.md }}
          />
        </View>

        <Button
          title={isLoading ? 'Verifying...' : 'Verify Code'}
          onPress={handleVerifyCode}
          loading={isLoading}
          disabled={isLoading}
          variant="primary"
          size="large"
        />

        <Button
          title="Back to Phone Number"
          onPress={() => {
            setStep('phone')
            setLocalError('')
          }}
          variant="text"
          size="medium"
        />
      </View>
    )
  }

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
      <Label
        variant="primary"
        size="large"
        weight="bold"
        align="center"
        style={{ marginBottom: spacing.sm }}
      >
        Sign In with Phone Number
      </Label>

      <View style={{ marginBottom: spacing.lg }}>
        <Label
          variant="primary"
          weight="semibold"
          style={{ marginBottom: spacing.sm }}
        >
          Country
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
          label="Phone Number"
          value={phoneNumber}
          onChangeText={text => {
            setPhoneNumber(text)
            setLocalError('')
          }}
          placeholder="Enter phone number"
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
        title={isLoading ? 'Sending...' : 'Send Verification Code'}
        onPress={handleSendCode}
        loading={isLoading}
        disabled={isLoading}
        variant="primary"
        size="large"
      />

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
              Select Country
            </Label>
            <TouchableOpacity
              style={{ padding: spacing.sm }}
              onPress={() => setShowCountryPicker(false)}
            >
              <Label variant="primary" weight="semibold">
                Close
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
