import { ThemedView } from '@/components/ThemedView'
import { COUNTRY_CODES, CountryCode } from '@/constants/countryCodes'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import React, { useState } from 'react'
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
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
  const { colors } = useTheme()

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
      style={styles.countryItem}
      onPress={() => handleCountrySelect(item)}
    >
      <Text style={styles.countryFlag}>{item.flag}</Text>
      <Text style={styles.countryName}>{item.name}</Text>
      <Text style={styles.countryCode}>{item.dialCode}</Text>
    </TouchableOpacity>
  )

  const displayError = localError || error

  if (step === 'verification') {
    return (
      <ThemedView style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>
          Enter Verification Code
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          We sent a code to {selectedCountry.dialCode} {phoneNumber}
        </Text>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text }]}>
            Verification Code
          </Text>
          <TextInput
            style={[styles.input, displayError && styles.inputError]}
            value={verificationCode}
            onChangeText={text => {
              setVerificationCode(text)
              setLocalError('')
            }}
            placeholder="Enter 6-digit code"
            placeholderTextColor="#666"
            keyboardType="numeric"
            maxLength={6}
          />
        </View>

        {displayError && <Text style={styles.errorText}>{displayError}</Text>}

        <TouchableOpacity
          style={[
            styles.submitButton,
            isLoading && styles.submitButtonDisabled,
          ]}
          onPress={handleVerifyCode}
          disabled={isLoading}
        >
          <Text style={styles.submitButtonText}>
            {isLoading ? 'Verifying...' : 'Verify Code'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            setStep('phone')
            setLocalError('')
          }}
        >
          <Text style={styles.backButtonText}>Back to Phone Number</Text>
        </TouchableOpacity>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>
        Sign In with Phone Number
      </Text>

      <View style={styles.formGroup}>
        <Text style={[styles.label, { color: colors.text }]}>Country</Text>
        <TouchableOpacity
          style={styles.countrySelector}
          onPress={() => setShowCountryPicker(true)}
        >
          <Text style={styles.countryFlag}>{selectedCountry.flag}</Text>
          <Text style={[styles.countrySelectorText, { color: colors.text }]}>
            {selectedCountry.name} ({selectedCountry.dialCode})
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.formGroup}>
        <Text style={[styles.label, { color: colors.text }]}>Phone Number</Text>
        <View
          style={[
            styles.phoneInputContainer,
            displayError && styles.inputError,
          ]}
        >
          <Text style={styles.dialCode}>{selectedCountry.dialCode}</Text>
          <TextInput
            style={styles.phoneInput}
            value={phoneNumber}
            onChangeText={text => {
              setPhoneNumber(text)
              setLocalError('')
            }}
            placeholder="Enter phone number"
            placeholderTextColor="#666"
            keyboardType="phone-pad"
          />
        </View>
      </View>

      {displayError && <Text style={styles.errorText}>{displayError}</Text>}

      <TouchableOpacity
        style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
        onPress={handleSendCode}
        disabled={isLoading}
      >
        <Text style={styles.submitButtonText}>
          {isLoading ? 'Sending...' : 'Send Verification Code'}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={showCountryPicker}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Select Country
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowCountryPicker(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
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
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 12,
    marginVertical: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 20,
    opacity: 0.7,
    fontSize: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    color: '#333',
  },
  inputError: {
    borderColor: '#ff4444',
    borderWidth: 2,
  },
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f9f9f9',
  },
  countryFlag: {
    fontSize: 20,
    marginRight: 8,
  },
  countrySelectorText: {
    fontSize: 16,
    flex: 1,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  dialCode: {
    padding: 12,
    fontSize: 16,
    color: '#333',
    borderRightWidth: 1,
    borderRightColor: '#ddd',
  },
  phoneInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  errorText: {
    color: '#ff4444',
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    color: '#007AFF',
    fontSize: 16,
  },
  countryList: {
    flex: 1,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  countryName: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    color: '#333',
  },
  countryCode: {
    fontSize: 16,
    color: '#666',
  },
})
