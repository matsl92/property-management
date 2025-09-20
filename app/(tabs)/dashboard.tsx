import { Button } from '@/components/atoms/Button'
import { Label } from '@/components/atoms/Label'
import { LoadingIndicator } from '@/components/atoms/LoadingIndicator'
import { useI18n } from '@/contexts/I18nContext'
import { useUser } from '@/contexts/UserContext'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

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
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.contentContainer}
        >
          <View
            style={[
              styles.loadingContainer,
              {
                backgroundColor: colors.card,
                padding: spacing.lg,
                marginTop: spacing.xl,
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
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
      >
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
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    paddingTop: 16,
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
