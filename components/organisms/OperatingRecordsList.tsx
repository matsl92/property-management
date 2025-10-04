import { Label } from '@/components/atoms/Label'
import { EmptyState } from '@/components/molecules/EmptyState'
import { ExpenseCard } from '@/components/molecules/ExpenseCard'
import { RentCard } from '@/components/molecules/RentCard'
import { useBottomTabOverflow } from '@/components/ui/TabBarBackground'
import { DEFAULT_CURRENCY } from '@/constants/defaultValues'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { Account } from '@/shared/types/local'
import { formatCurrency } from '@/shared/utils/formatters'
import { isRentWithMovement } from '@/shared/utils/typeGuards'
import { ExpenseWithMovement, RentWithMovement } from '@/types/property'
import { FlatList, StyleSheet, TouchableOpacity } from 'react-native'

interface OperatingRecordsListProps {
  records: (RentWithMovement | ExpenseWithMovement)[]
  account: Account | null
  onRecordPress: (record: RentWithMovement | ExpenseWithMovement) => void
  onAddRecord: () => void
}

export const OperatingRecordsList = ({
  records,
  account,
  onRecordPress,
  onAddRecord,
}: OperatingRecordsListProps) => {
  const { colors, spacing } = useTheme()
  const { i18n } = useI18n()
  const bottomTabOverflow = useBottomTabOverflow()

  const renderRecord = ({
    item,
  }: {
    item: RentWithMovement | ExpenseWithMovement
  }) => {
    const currency = account?.currency || DEFAULT_CURRENCY

    if (isRentWithMovement(item)) {
      return (
        <RentCard rent={item} currency={currency} onPress={onRecordPress} />
      )
    } else {
      return (
        <ExpenseCard
          expense={item}
          currency={currency}
          onPress={onRecordPress}
        />
      )
    }
  }

  const RecordsEmpty = () => (
    <EmptyState
      title={
        account
          ? i18n.t('properties:details.empty.records.title')
          : i18n.t('accounts:noOperatingAccount')
      }
      subtitle={
        account
          ? i18n.t('properties:details.empty.records.subtitle')
          : i18n.t('accounts:noOperatingAccountDescription')
      }
    >
      {account && (
        <Label
          variant="tertiary"
          size="small"
          align="center"
          style={{ fontStyle: 'italic' }}
        >
          {i18n.t('accounts:account')}: {account.name}(
          {formatCurrency(account.balance, account.currency)})
        </Label>
      )}
    </EmptyState>
  )

  return (
    <>
      <FlatList
        data={records}
        renderItem={renderRecord}
        keyExtractor={(item, index) =>
          `${item.movementId || item.type}-${index}`
        }
        contentContainerStyle={[
          styles.listContainer,
          {
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.xs,
            paddingBottom: bottomTabOverflow + spacing.xl + 60,
            flexGrow: 1,
          },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<RecordsEmpty />}
      />

      <TouchableOpacity
        style={[
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: bottomTabOverflow + spacing.lg,
            right: spacing.lg,
            borderRadius: 28,
            shadowColor: colors.text,
          },
        ]}
        onPress={onAddRecord}
        activeOpacity={0.8}
      >
        <Label
          variant="primary"
          size="xlarge"
          weight="bold"
          style={{ color: colors.background, fontSize: 24 }}
        >
          +
        </Label>
      </TouchableOpacity>
    </>
  )
}

const styles = StyleSheet.create({
  listContainer: {
    flexGrow: 1,
  },
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
})
