import { Button } from '@/components/atoms/Button'
import { Label } from '@/components/atoms/Label'
import { LoadingIndicator } from '@/components/atoms/LoadingIndicator'
import { useI18n } from '@/contexts/I18nContext'
import { useUser } from '@/contexts/UserContext'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { Image } from 'expo-image'
import { ScrollView, StyleSheet, View } from 'react-native'

export default function DashboardScreen() {
  const { signOut, isLoading } = useAuth()
  const { user, userLoading } = useUser()
  const { i18n } = useI18n()
  const { colors, spacing, borderRadius } = useTheme()

  const handleSignOut = async () => {
    await signOut()
  }

  const renderUserData = () => (
    <View
      style={[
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
        style={{ marginBottom: spacing.lg }}
      >
        User Information
      </Label>

      <View style={[styles.dataRow, { marginBottom: spacing.md }]}>
        <Label weight="semibold" style={styles.dataLabel}>
          ID:
        </Label>
        <Label variant="secondary" style={styles.dataValue}>
          {user.id || 'Not available'}
        </Label>
      </View>

      <View style={[styles.dataRow, { marginBottom: spacing.md }]}>
        <Label weight="semibold" style={styles.dataLabel}>
          Email:
        </Label>
        <Label variant="secondary" style={styles.dataValue}>
          {user.email || 'Not provided'}
        </Label>
      </View>

      <View style={[styles.dataRow, { marginBottom: spacing.md }]}>
        <Label weight="semibold" style={styles.dataLabel}>
          Display Name:
        </Label>
        <Label variant="secondary" style={styles.dataValue}>
          {user.displayName || 'Not provided'}
        </Label>
      </View>

      <View style={[styles.dataRow, { marginBottom: spacing.md }]}>
        <Label weight="semibold" style={styles.dataLabel}>
          Created At:
        </Label>
        <Label variant="secondary" style={styles.dataValue}>
          {user.createdAt ? user.createdAt.toLocaleString() : 'Not available'}
        </Label>
      </View>

      <View style={[styles.dataRow, { marginBottom: spacing.md }]}>
        <Label weight="semibold" style={styles.dataLabel}>
          Updated At:
        </Label>
        <Label variant="secondary" style={styles.dataValue}>
          {user.updatedAt ? user.updatedAt.toLocaleString() : 'Not available'}
        </Label>
      </View>
    </View>
  )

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
            Dashboard
          </Label>
          <Label variant="secondary" align="center">
            {i18n.t('shared:loading.general')}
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
            text={i18n.t('shared:loading.userData')}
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
          Dashboard
        </Label>
        <Label variant="secondary" align="center" style={styles.subtitle}>
          Welcome back! Manage your accounts, expenses, and investments
        </Label>
      </View>

      {renderUserData()}

      <View
        style={[
          {
            backgroundColor: colors.card,
            padding: spacing.lg,
            marginHorizontal: spacing.md,
            marginBottom: spacing.lg,
            borderRadius: borderRadius.lg,
          },
        ]}
      >
        <Button
          title={isLoading ? i18n.t('shared:loading.signingOut') : 'Sign Out'}
          onPress={handleSignOut}
          loading={isLoading}
          disabled={isLoading}
          variant="primary"
        />
      </View>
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
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dataLabel: {
    flex: 1,
  },
  dataValue: {
    flex: 2,
    textAlign: 'right',
  },
})
