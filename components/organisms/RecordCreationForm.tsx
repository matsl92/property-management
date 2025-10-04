import { Tab, TabSelector } from '@/components/molecules/TabSelector'
import { ExpenseAndMovementForm } from '@/components/organisms/ExpenseAndMovementForm'
import { RentAndMovementForm } from '@/components/organisms/RentAndMovementForm'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { Expense, Rent } from '@/shared/types/local'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

type RecordType = 'expense' | 'rent'

interface RecordCreationFormProps {
  propertyId: string
  onSubmitSuccess: (data: Partial<Expense> | Partial<Rent>) => void
  onSubmitError: (error: Error) => void
  onCancel?: () => void
  defaultTab?: RecordType
  loading?: boolean
  onTitleChange?: (title: string) => void
}

export const RecordCreationForm = ({
  propertyId,
  onSubmitSuccess,
  onSubmitError,
  onCancel,
  defaultTab = 'expense',
  loading = false,
  onTitleChange,
}: RecordCreationFormProps) => {
  const { colors, spacing, borderRadius } = useTheme()
  const { i18n } = useI18n()
  const [activeTab, setActiveTab] = useState<RecordType>(defaultTab)

  const tabs: Tab<RecordType>[] = [
    {
      key: 'expense',
      title: i18n.t('expenses:name'),
    },
    {
      key: 'rent',
      title: i18n.t('rents:name'),
    },
  ]

  const getModalTitle = () => {
    return activeTab === 'expense'
      ? i18n.t('expenses:form.title')
      : i18n.t('rents:form.title')
  }

  useEffect(() => {
    if (onTitleChange) {
      onTitleChange(getModalTitle())
    }
  }, [activeTab, i18n, onTitleChange])

  const renderActiveForm = () => {
    if (activeTab === 'expense') {
      return (
        <ExpenseAndMovementForm
          propertyId={propertyId}
          variant="create"
          onSubmitSuccess={onSubmitSuccess}
          onSubmitError={onSubmitError}
          onCancel={onCancel}
          loading={loading}
        />
      )
    }

    return (
      <RentAndMovementForm
        propertyId={propertyId}
        variant="create"
        onSubmitSuccess={onSubmitSuccess}
        onSubmitError={onSubmitError}
        onCancel={onCancel}
        loading={loading}
      />
    )
  }

  return (
    <View style={styles.container}>
      <TabSelector
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        containerStyle={{
          marginHorizontal: spacing.lg,
          marginTop: spacing.md,
          marginBottom: spacing.lg,
        }}
      />

      {renderActiveForm()}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
