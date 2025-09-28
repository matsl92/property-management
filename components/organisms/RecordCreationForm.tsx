import { Label } from '@/components/atoms/Label'
import { ExpenseAndMovementForm } from '@/components/organisms/ExpenseAndMovementForm'
import { RentAndMovementForm } from '@/components/organisms/RentAndMovementForm'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { Expense, Rent } from '@/shared/types/local'
import { useEffect, useState } from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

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

  const renderTabButton = (type: RecordType, title: string) => (
    <TouchableOpacity
      style={[
        styles.tabButton,
        {
          backgroundColor:
            activeTab === type ? colors.background : colors.backgroundSecondary,
          borderRadius: borderRadius.md,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          marginRight: type === 'expense' ? spacing.sm : 0,
        },
      ]}
      onPress={() => {
        setActiveTab(type)
      }}
      disabled={loading}
    >
      <Label
        variant="primary"
        size="medium"
        weight="medium"
        style={{
          color: activeTab === type ? colors.primary : colors.text,
        }}
      >
        {title}
      </Label>
    </TouchableOpacity>
  )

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
      <View
        style={[
          styles.tabContainer,
          {
            marginHorizontal: spacing.lg,
            marginTop: spacing.md,
            marginBottom: spacing.lg,
            borderRadius: borderRadius.lg,
            padding: spacing.xs,
            backgroundColor: 'rgba(0,0,0,0.05)',
          },
        ]}
      >
        {renderTabButton('expense', i18n.t('expenses:name'))}
        {renderTabButton('rent', i18n.t('rents:name'))}
      </View>

      {renderActiveForm()}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
})
