import { Label } from '@/components/atoms/Label'
import { LoadingIndicator } from '@/components/atoms/LoadingIndicator'
import { LoginForm } from '@/components/organisms/LoginForm'
import { useUser } from '@/contexts/UserContext'
import { useTheme } from '@/hooks/useTheme'
import { Image } from 'expo-image'
import { ScrollView, StyleSheet, View } from 'react-native'

export default function SignInScreen() {
  const { userLoading } = useUser()
  const { colors, spacing, borderRadius } = useTheme()

  const handleLoginSuccess = () => {
    console.log('User successfully logged in!')
  }

  if (userLoading) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.backgroundSecondary,
              paddingVertical: spacing.xxl,
              paddingHorizontal: spacing.lg,
            },
          ]}
        >
          <Image
            source={require('@/assets/images/partial-react-logo.png')}
            style={[styles.logo, { marginBottom: spacing.md }]}
          />
          <Label
            variant="primary"
            size="xlarge"
            weight="bold"
            align="center"
            style={{ marginBottom: spacing.sm }}
          >
            Property Management
          </Label>
          <Label variant="secondary" align="center">
            Loading...
          </Label>
        </View>

        <View
          style={[
            styles.loadingContainer,
            {
              backgroundColor: colors.card,
              padding: spacing.lg,
              marginTop: spacing.xxl + spacing.sm,
              marginHorizontal: spacing.md,
              borderRadius: borderRadius.lg,
            },
          ]}
        >
          <LoadingIndicator
            size="large"
            text="Loading..."
            style={{ padding: spacing.lg }}
          />
        </View>
      </ScrollView>
    )
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.backgroundSecondary,
            paddingVertical: spacing.xxl,
            paddingHorizontal: spacing.lg,
          },
        ]}
      >
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={[styles.logo, { marginBottom: spacing.md }]}
        />
        <Label
          variant="primary"
          size="xlarge"
          weight="bold"
          align="center"
          style={{ marginBottom: spacing.sm }}
        >
          Property Management
        </Label>
        <Label variant="secondary" align="center" style={styles.subtitle}>
          Sign in to manage your accounts, expenses, and investments
        </Label>
      </View>

      <LoginForm onLoginSuccess={handleLoginSuccess} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
  },
  logo: {
    height: 80,
    width: 120,
  },
  subtitle: {
    opacity: 0.8,
  },
  loadingContainer: {
    alignItems: 'center',
  },
})
