import { Label } from '@/components/atoms/Label'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { Currency } from '@/shared/types/base'
import { formatCurrency, formatRecordDate } from '@/shared/utils/formatters'
import { RentWithMovement } from '@/types/property'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

interface RentCardProps {
  rent: RentWithMovement
  currency: Currency
  onPress: (rent: RentWithMovement) => void
}

export const RentCard = ({ rent, currency, onPress }: RentCardProps) => {
  const { colors, spacing, borderRadius } = useTheme()
  const { i18n } = useI18n()

  const formatCurrencyForRent = (amount: number) => {
    return formatCurrency(amount, currency)
  }

  const formatDateForRent = (date: Date) => {
    return formatRecordDate(date)
  }

  return (
    <TouchableOpacity
      style={{
        backgroundColor: colors.backgroundSecondary,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        marginBottom: spacing.sm,
      }}
      onPress={() => onPress(rent)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={[styles.info, { marginRight: spacing.md }]}>
          <Label variant="primary" size="medium" weight="medium">
            {rent.description || `${i18n.t('rents:name')} - ${rent.tenant}`}
          </Label>
          <Label variant="tertiary" size="small">
            {formatDateForRent(rent.date)}
          </Label>
        </View>
        <View style={styles.amount}>
          <Label
            variant="primary"
            size="medium"
            weight="bold"
            style={{
              color: colors.success,
            }}
          >
            +{formatCurrencyForRent(rent.amount)}
          </Label>
          <Label variant="tertiary" size="small">
            {rent.platform}
          </Label>
        </View>
      </View>
      <View style={{ marginTop: spacing.xs }}>
        <Label variant="secondary" size="small">
          {i18n.t('shared:period')}: {formatDateForRent(rent.start)} -{' '}
          {formatDateForRent(rent.end)}
        </Label>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  info: {
    flex: 1,
  },
  amount: {
    alignItems: 'flex-end',
  },
})
