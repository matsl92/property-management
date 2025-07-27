import { Label } from '@/components/atoms/Label'
import { LoadingIndicator } from '@/components/atoms/LoadingIndicator'
import { LoginForm } from '@/components/organisms/LoginForm'
import { useI18n } from '@/contexts/I18nContext'
import { useUser } from '@/contexts/UserContext'
import { useTheme } from '@/hooks/useTheme'
import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function SignInScreen() {
  const { userLoading } = useUser()
  const { i18n } = useI18n()
  const { colors, spacing, borderRadius } = useTheme()

  if (userLoading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.contentContainer,
            { paddingHorizontal: spacing.md, paddingVertical: spacing.lg },
          ]}
        >
          <View
            style={[
              styles.header,
              { marginBottom: spacing.xl, paddingTop: spacing.md },
            ]}
          >
            <Label
              variant="primary"
              size="xlarge"
              weight="bold"
              align="center"
              style={{
                ...styles.title,
                color: colors.primary,
                marginBottom: spacing.sm,
              }}
            >
              Property Management
            </Label>
            <Label
              variant="secondary"
              align="center"
              style={styles.loadingText}
            >
              {i18n.t('shared:loading.general')}
            </Label>
          </View>

          <View
            style={[
              styles.loadingContainer,
              {
                backgroundColor: colors.card,
                padding: spacing.lg,
                borderRadius: borderRadius.lg,
              },
            ]}
          >
            <LoadingIndicator
              size="large"
              text={i18n.t('shared:loading.general')}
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
        contentContainerStyle={[
          styles.contentContainer,
          { paddingHorizontal: spacing.md, paddingVertical: spacing.lg },
        ]}
      >
        <View
          style={[
            styles.header,
            { marginBottom: spacing.xl, paddingTop: spacing.md },
          ]}
        >
          <Label
            variant="primary"
            size="xlarge"
            weight="bold"
            align="center"
            style={{
              ...styles.title,
              color: colors.primary,
              marginBottom: spacing.sm,
            }}
          >
            Property Management
          </Label>
          <Label
            variant="secondary"
            align="center"
            weight="medium"
            style={{ ...styles.subtitle, paddingHorizontal: spacing.lg }}
          >
            {i18n.t('auth:signIn.subtitle')}
          </Label>
        </View>

        <LoginForm />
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
  },
  header: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    opacity: 0.8,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  loadingText: {
    fontSize: 16,
    lineHeight: 20,
    opacity: 0.6,
  },
  loadingContainer: {
    alignItems: 'center',
  },
})
