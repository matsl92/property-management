import { ThemedView } from '@/components/ThemedView'
import { db } from '@/firebase/config'
import { useTheme } from '@/hooks/useTheme'
import { APIAccount, Currency } from '@/types/models'
import { addDoc, collection } from '@react-native-firebase/firestore'
import React, { useState } from 'react'
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'

interface CreateAccountFormProps {
  onAccountCreated?: (account: APIAccount) => void
}

export const CreateAccountForm = ({
  onAccountCreated,
}: CreateAccountFormProps) => {
  const [name, setName] = useState('')
  const [balance, setBalance] = useState('')
  const [currency, setCurrency] = useState<Currency>('USD')
  const [isLoading, setIsLoading] = useState(false)
  const { colors } = useTheme()

  const handleSubmit = async () => {
    // Validation
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter an account name')
      return
    }

    const balanceNumber = parseFloat(balance)
    if (isNaN(balanceNumber)) {
      Alert.alert('Error', 'Please enter a valid balance')
      return
    }

    setIsLoading(true)

    try {
      const now = new Date().toISOString()
      const accountData: Omit<APIAccount, 'id'> = {
        name: name.trim(),
        balance: balanceNumber,
        currency,
        transfers: [],
        createdAt: now,
        updatedAt: now,
      }

      // Add to Firestore
      const docRef = await addDoc(collection(db, 'accounts'), accountData)

      const newAccount: APIAccount = {
        ...accountData,
      }

      // Reset form
      setName('')
      setBalance('')
      setCurrency('USD')

      Alert.alert('Success', 'Account created successfully!')
      onAccountCreated?.(newAccount)
    } catch (error) {
      console.error('Error creating account:', error)
      Alert.alert('Error', 'Failed to create account. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <ThemedView style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>
        Create New Account
      </Text>

      <View style={styles.formGroup}>
        <Text style={[styles.label, { color: colors.text }]}>Account Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Enter account name"
          placeholderTextColor="#666"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={[styles.label, { color: colors.text }]}>
          Initial Balance
        </Text>
        <TextInput
          style={styles.input}
          value={balance}
          onChangeText={setBalance}
          placeholder="0.00"
          placeholderTextColor="#666"
          keyboardType="numeric"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={[styles.label, { color: colors.text }]}>Currency</Text>
        <View style={styles.currencyContainer}>
          <TouchableOpacity
            style={[
              styles.currencyButton,
              currency === 'USD' && styles.currencyButtonActive,
            ]}
            onPress={() => setCurrency('USD')}
          >
            <Text
              style={[
                styles.currencyButtonText,
                currency === 'USD' && styles.currencyButtonTextActive,
              ]}
            >
              USD
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.currencyButton,
              currency === 'COP' && styles.currencyButtonActive,
            ]}
            onPress={() => setCurrency('COP')}
          >
            <Text
              style={[
                styles.currencyButtonText,
                currency === 'COP' && styles.currencyButtonTextActive,
              ]}
            >
              COP
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={isLoading}
      >
        <Text style={styles.submitButtonText}>
          {isLoading ? 'Creating...' : 'Create Account'}
        </Text>
      </TouchableOpacity>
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
    marginBottom: 20,
    textAlign: 'center',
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
  currencyContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  currencyButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
  },
  currencyButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  currencyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  currencyButtonTextActive: {
    color: '#fff',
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
})
