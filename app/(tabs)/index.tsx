import { ThemedView } from '@/components/ThemedView'
import { LoginForm } from '@/components/organisms/LoginForm'
import { useUser } from '@/contexts/UserContext'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { Image } from 'expo-image'
import React from 'react'
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

export default function HomeScreen() {
  const { isAuthenticated, signOut, isLoading } = useAuth()
  const { user, userLoading } = useUser()
  const { colors } = useTheme()

  const handleLoginSuccess = () => {
    console.log('User successfully logged in!')
  }

  const handleSignOut = async () => {
    await signOut()
  }

  const renderUserData = () => (
    <ThemedView style={styles.userDataContainer}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        User Information
      </Text>

      <View style={styles.dataRow}>
        <Text style={styles.dataLabel}>ID:</Text>
        <Text style={[styles.dataValue, { color: colors.textSecondary }]}>
          {user.id || 'Not available'}
        </Text>
      </View>

      <View style={styles.dataRow}>
        <Text style={styles.dataLabel}>Email:</Text>
        <Text style={[styles.dataValue, { color: colors.textSecondary }]}>
          {user.email || 'Not provided'}
        </Text>
      </View>

      <View style={styles.dataRow}>
        <Text style={styles.dataLabel}>Display Name:</Text>
        <Text style={[styles.dataValue, { color: colors.textSecondary }]}>
          {user.displayName || 'Not provided'}
        </Text>
      </View>

      <View style={styles.dataRow}>
        <Text style={styles.dataLabel}>Created At:</Text>
        <Text style={[styles.dataValue, { color: colors.textSecondary }]}>
          {user.createdAt ? user.createdAt.toLocaleString() : 'Not available'}
        </Text>
      </View>

      <View style={styles.dataRow}>
        <Text style={styles.dataLabel}>Updated At:</Text>
        <Text style={[styles.dataValue, { color: colors.textSecondary }]}>
          {user.updatedAt ? user.updatedAt.toLocaleString() : 'Not available'}
        </Text>
      </View>
    </ThemedView>
  )

  if (userLoading) {
    return (
      <ScrollView style={styles.container}>
        <ThemedView style={styles.header}>
          <Image
            source={require('@/assets/images/partial-react-logo.png')}
            style={styles.logo}
          />
          <Text style={styles.title}>Property Management</Text>
          <Text style={styles.subtitle}>Loading...</Text>
        </ThemedView>

        <ThemedView style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading user data...
          </Text>
        </ThemedView>
      </ScrollView>
    )
  }

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.logo}
        />
        <Text style={styles.title}>Property Management</Text>
        <Text style={styles.subtitle}>
          {isAuthenticated
            ? `Welcome back! Manage your accounts, expenses, and investments`
            : 'Sign in to manage your accounts, expenses, and investments'}
        </Text>
      </ThemedView>

      {!isAuthenticated ? (
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      ) : (
        <>
          {renderUserData()}

          <ThemedView style={styles.signOutContainer}>
            <TouchableOpacity
              style={[
                styles.signOutButton,
                isLoading && styles.signOutButtonDisabled,
              ]}
              onPress={handleSignOut}
              disabled={isLoading}
            >
              <Text style={styles.signOutButtonText}>
                {isLoading ? 'Signing Out...' : 'Sign Out'}
              </Text>
            </TouchableOpacity>
          </ThemedView>
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    backgroundColor: '#A1CEDC',
  },
  logo: {
    height: 80,
    width: 120,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 32,
    marginBottom: 8,
    textAlign: 'center',
    color: '#1D3D47',
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 16,
    color: '#1D3D47',
    opacity: 0.8,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
    marginTop: 50,
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.7,
  },
  userDataContainer: {
    padding: 20,
    borderRadius: 12,
    marginVertical: 16,
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  dataRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  dataLabel: {
    fontSize: 16,
    fontWeight: '600',
    width: 120,
    color: '#333',
  },
  dataValue: {
    fontSize: 16,
    flex: 1,
  },
  signOutContainer: {
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 20,
  },
  signOutButton: {
    backgroundColor: '#FF3B30',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  signOutButtonDisabled: {
    backgroundColor: '#ccc',
  },
  signOutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
})
