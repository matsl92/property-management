import { Label } from '@/components/atoms/Label'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { Currency } from '@/shared/types/base'
import { formatCurrency, formatRecordDate } from '@/shared/utils/formatters'
import { ExpenseWithMovement } from '@/types/property'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

interface ExpenseCardProps {
  expense: ExpenseWithMovement
  currency: Currency
  onPress: (expense: ExpenseWithMovement) => void
}

export const ExpenseCard = ({
  expense,
  currency,
  onPress,
}: ExpenseCardProps) => {
  const { colors, spacing, borderRadius } = useTheme()
  const { i18n } = useI18n()

  const formatCurrencyForExpense = (amount: number) => {
    return formatCurrency(amount, currency)
  }

  const formatDateForExpense = (date: Date) => {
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
      onPress={() => onPress(expense)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={[styles.info, { marginRight: spacing.md }]}>
          <Label variant="primary" size="medium" weight="medium">
            {expense.description || i18n.t('expenses:name')}
          </Label>
          <Label variant="tertiary" size="small">
            {formatDateForExpense(expense.date)}
          </Label>
        </View>
        <View style={styles.amount}>
          <Label
            variant="primary"
            size="medium"
            weight="bold"
            style={{
              color: colors.error,
            }}
          >
            -{formatCurrencyForExpense(expense.amount)}
          </Label>
          <Label variant="tertiary" size="small">
            {expense.category}
          </Label>
        </View>
      </View>
      {expense.labels.length > 0 && (
        <View style={{ marginTop: spacing.xs }}>
          <Label variant="secondary" size="small">
            {i18n.t('shared:labels')}: {expense.labels.join(', ')}
          </Label>
        </View>
      )}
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
