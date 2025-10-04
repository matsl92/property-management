import { Label } from '@/components/atoms/Label'
import { FormModal } from '@/components/molecules/FormModal'
import { PropertyHeader } from '@/components/molecules/PropertyHeader'
import { ExpenseAndMovementForm } from '@/components/organisms/ExpenseAndMovementForm'
import { PropertyDetailsContent } from '@/components/organisms/PropertyDetailsContent'
import { PropertyForm } from '@/components/organisms/PropertyForm'
import { RecordCreationForm } from '@/components/organisms/RecordCreationForm'
import { RentAndMovementForm } from '@/components/organisms/RentAndMovementForm'
import { useI18n } from '@/contexts/I18nContext'
import { useProperty } from '@/contexts/PropertyContext'
import { useUser } from '@/contexts/UserContext'
import { useTheme } from '@/hooks/useTheme'
import { isRentWithMovement } from '@/shared/utils/typeGuards'
import {
  ExpenseWithMovement,
  PropertyWithInnerData,
  RentWithMovement,
} from '@/types/property'
import { Stack, useLocalSearchParams } from 'expo-router'
import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

export const PropertyDetailsPage = () => {
  const { colors, spacing } = useTheme()
  const { i18n } = useI18n()
  const { getPropertyById } = useProperty()
  const { propertyId } = useLocalSearchParams<{ propertyId: string }>()
  const [isEditModalVisible, setIsEditModalVisible] = useState(false)
  const [isAddRecordModalVisible, setIsAddRecordModalVisible] = useState(false)
  const [isEditExpenseModalVisible, setIsEditExpenseModalVisible] =
    useState(false)
  const [isEditRentModalVisible, setIsEditRentModalVisible] = useState(false)
  const [selectedExpenseData, setSelectedExpenseData] =
    useState<ExpenseWithMovement | null>(null)
  const [selectedRentData, setSelectedRentData] =
    useState<RentWithMovement | null>(null)
  const [recordModalTitle, setRecordModalTitle] = useState(
    i18n.t('expenses:form.title'),
  )
  const { user } = useUser()

  const property = getPropertyById(propertyId || '')

  // Get operating account and its movements
  const operatingAccountData = useMemo(() => {
    if (!property) return null

    const operatingAccount = property.accounts.find(
      account => account.id === property.operatingAccountId,
    )

    if (!operatingAccount) return null

    // Sort movements by date (most recent first)
    const sortedMovements = [...operatingAccount.movements].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    )

    return {
      account: operatingAccount,
      movements: sortedMovements,
    }
  }, [property])

  if (!property) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen
          options={{
            headerShown: true,
            title: i18n.t('properties:details.notFound'),
            headerBackTitle: i18n.t('properties:page.title'),
          }}
        />
        <View style={[styles.errorContainer, { padding: spacing.xl }]}>
          <Label variant="primary" size="large" align="center">
            {i18n.t('properties:details.notFound')}
          </Label>
        </View>
      </View>
    )
  }

  const handleAddRecord = () => {
    setIsAddRecordModalVisible(true)
  }

  const handleEditAction = () => {
    setIsEditModalVisible(true)
  }

  const handleFormSuccess = (_data: Partial<PropertyWithInnerData>) => {
    setIsEditModalVisible(false)
  }

  const handleFormError = (_error: Error) => {}

  const handleFormCancel = () => {
    setIsEditModalVisible(false)
  }

  const handleRecordSuccess = () => {
    setIsAddRecordModalVisible(false)
  }

  const handleRecordError = (_e: Error) => {}

  const handleRecordCancel = () => {
    setIsAddRecordModalVisible(false)
  }

  const handleRecordItemTap = (
    item: RentWithMovement | ExpenseWithMovement,
  ) => {
    if (isRentWithMovement(item)) {
      setSelectedRentData(item)
      setIsEditRentModalVisible(true)
    } else {
      setSelectedExpenseData(item)
      setIsEditExpenseModalVisible(true)
    }
  }

  const handleEditExpenseSuccess = () => {
    setIsEditExpenseModalVisible(false)
    setSelectedExpenseData(null)
  }

  const handleEditExpenseError = (_e: Error) => {}

  const handleEditExpenseCancel = () => {
    setIsEditExpenseModalVisible(false)
    setSelectedExpenseData(null)
  }

  const handleEditRentSuccess = () => {
    setIsEditRentModalVisible(false)
    setSelectedRentData(null)
  }

  const handleEditRentError = (_e: Error) => {}

  const handleEditRentCancel = () => {
    setIsEditRentModalVisible(false)
    setSelectedRentData(null)
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: property.name,
          headerBackTitle: i18n.t('properties:page.title'),
        }}
      />
      <View
        style={[
          styles.propertyHeader,
          {
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.lg,
          },
        ]}
      >
        <PropertyHeader
          property={property}
          canEdit={property.managers.includes(user.id)}
          onEdit={handleEditAction}
        />
      </View>
      <PropertyDetailsContent
        records={operatingAccountData?.movements || []}
        account={operatingAccountData?.account || null}
        onRecordPress={handleRecordItemTap}
        onAddRecord={handleAddRecord}
      />
      <FormModal
        visible={isAddRecordModalVisible}
        title={recordModalTitle}
        onClose={handleRecordCancel}
        size="default"
        presentationStyle="pageSheet"
        animationType="slide"
      >
        <RecordCreationForm
          propertyId={property.id}
          onSubmitSuccess={handleRecordSuccess}
          onSubmitError={handleRecordError}
          onCancel={handleRecordCancel}
          onTitleChange={setRecordModalTitle}
        />
      </FormModal>
      <FormModal
        visible={isEditModalVisible}
        title={i18n.t('properties:form.update.title')}
        onClose={handleFormCancel}
        size="default"
        presentationStyle="pageSheet"
        animationType="slide"
      >
        <PropertyForm
          formData={property}
          variant="update"
          onSubmitSuccess={handleFormSuccess}
          onSubmitError={handleFormError}
          onCancel={handleFormCancel}
        />
      </FormModal>
      <FormModal
        visible={isEditExpenseModalVisible}
        title={i18n.t('expenses:form.update')}
        onClose={handleEditExpenseCancel}
        size="default"
        presentationStyle="pageSheet"
        animationType="slide"
      >
        <ExpenseAndMovementForm
          propertyId={property.id}
          variant="update"
          formData={selectedExpenseData || undefined}
          onSubmitSuccess={handleEditExpenseSuccess}
          onSubmitError={handleEditExpenseError}
          onCancel={handleEditExpenseCancel}
        />
      </FormModal>
      <FormModal
        visible={isEditRentModalVisible}
        title={i18n.t('rents:form.update')}
        onClose={handleEditRentCancel}
        size="default"
        presentationStyle="pageSheet"
        animationType="slide"
      >
        <RentAndMovementForm
          propertyId={property.id}
          variant="update"
          formData={selectedRentData || undefined}
          onSubmitSuccess={handleEditRentSuccess}
          onSubmitError={handleEditRentError}
          onCancel={handleEditRentCancel}
        />
      </FormModal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  propertyHeader: {
    backgroundColor: 'transparent',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
