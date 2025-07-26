import { Label } from '@/components/atoms/Label'
import { useTheme } from '@/hooks/useTheme'
import { Image } from 'expo-image'
import { ScrollView, StyleSheet, View } from 'react-native'

export default function PropertiesScreen() {
  const { colors, spacing, borderRadius } = useTheme()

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
          Properties
        </Label>
        <Label variant="secondary" align="center" style={styles.subtitle}>
          Manage your property portfolio
        </Label>
      </View>

      <View
        style={[
          {
            backgroundColor: colors.card,
            padding: spacing.lg,
            marginHorizontal: spacing.md,
            marginVertical: spacing.md,
            borderRadius: borderRadius.lg,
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
          Coming Soon
        </Label>
        <Label variant="secondary" align="center">
          Property management features will be available soon. You'll be able
          to:
        </Label>

        <View style={[styles.featureList, { marginTop: spacing.md }]}>
          <Label variant="secondary" style={styles.featureItem}>
            • Add and manage properties
          </Label>
          <Label variant="secondary" style={styles.featureItem}>
            • Track rental income and expenses
          </Label>
          <Label variant="secondary" style={styles.featureItem}>
            • Monitor property performance
          </Label>
          <Label variant="secondary" style={styles.featureItem}>
            • Generate financial reports
          </Label>
        </View>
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
  featureList: {
    alignItems: 'flex-start',
  },
  featureItem: {
    marginBottom: 8,
  },
})
