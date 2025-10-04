import { EmptyState } from '@/components/molecules/EmptyState'
import { Tab, TabSelector } from '@/components/molecules/TabSelector'
import { OperatingRecordsList } from '@/components/organisms/OperatingRecordsList'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { Account } from '@/shared/types/local'
import { ExpenseWithMovement, RentWithMovement } from '@/types/property'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

type TabOption = 'records' | 'statistics'

interface PropertyDetailsContentProps {
  records: (RentWithMovement | ExpenseWithMovement)[]
  account: Account | null
  onRecordPress: (record: RentWithMovement | ExpenseWithMovement) => void
  onAddRecord: () => void
}

export const PropertyDetailsContent = ({
  records,
  account,
  onRecordPress,
  onAddRecord,
}: PropertyDetailsContentProps) => {
  const { colors, spacing, borderRadius } = useTheme()
  const { i18n } = useI18n()
  const [activeTab, setActiveTab] = useState<TabOption>('records')

  const tabs: Tab<TabOption>[] = [
    {
      key: 'records',
      title: i18n.t('properties:details.tabs.records'),
    },
    {
      key: 'statistics',
      title: i18n.t('properties:details.tabs.statistics'),
    },
  ]

  const StatisticsEmpty = () => (
    <EmptyState
      title={i18n.t('properties:details.empty.statistics.title')}
      subtitle={i18n.t('properties:details.empty.statistics.subtitle')}
    />
  )

  const renderStatisticsTab = () => (
    <View
      style={[
        styles.listContainer,
        {
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.xl,
          flexGrow: 1,
          justifyContent: 'center',
        },
      ]}
    >
      <StatisticsEmpty />
    </View>
  )

  const renderContent = () => {
    switch (activeTab) {
      case 'records':
        return (
          <OperatingRecordsList
            records={records}
            account={account}
            onRecordPress={onRecordPress}
            onAddRecord={onAddRecord}
          />
        )
      case 'statistics':
        return renderStatisticsTab()
      default:
        return null
    }
  }

  return (
    <>
      <TabSelector
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        containerStyle={{
          marginTop: spacing.lg,
          marginHorizontal: spacing.lg,
        }}
      />
      {renderContent()}
    </>
  )
}

const styles = StyleSheet.create({
  listContainer: {
    flexGrow: 1,
  },
})
