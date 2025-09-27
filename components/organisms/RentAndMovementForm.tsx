import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { Label } from '@/components/atoms/Label'
import { IconSymbol } from '@/components/ui/IconSymbol'
import { DEFAULT_PLATFORM, getPlatformOptions } from '@/constants/defaultValues'
import { useI18n } from '@/contexts/I18nContext'
import { useProperty } from '@/contexts/PropertyContext'
import { db } from '@/firebase/config'
import { subcollections, subdocs } from '@/firebase/firestore'
import { useTheme } from '@/hooks/useTheme'
import { APIAccount, APIMovement, APIRent } from '@/shared/types/api'
import { MovementTypes } from '@/shared/types/base'
import { Rent } from '@/shared/types/local'
import { RentWithMovement } from '@/types/property'
import {
  convertAPIAccountToAccount,
  convertRentToAPIRent,
} from '@/shared/utils/converters'
import DateTimePicker from '@react-native-community/datetimepicker'
import { doc, runTransaction } from '@react-native-firebase/firestore'
import { useEffect, useMemo, useState } from 'react'
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type ModifiableRent = Omit<
  Rent,
  'id' | 'movementId' | 'propertyId' | 'createdAt' | 'updatedAt'
>

interface RentAndMovementFormProps {
  propertyId: string
  formData?: RentWithMovement
  onSubmitSuccess: (rent: Partial<Rent>) => void
  onSubmitError: (error: Error) => void
  variant: 'create' | 'update'
  onCancel?: () => void
  loading?: boolean
}

export const RentAndMovementForm = ({
  propertyId,
  formData,
  onSubmitSuccess,
  onSubmitError,
  variant,
  onCancel,
  loading = false,
}: RentAndMovementFormProps) => {
  const { colors, spacing } = useTheme()
  const { i18n } = useI18n()
  const insets = useSafeAreaInsets()
  const { getPropertyById } = useProperty()

  const property = useMemo(
    () => getPropertyById(propertyId),
    [getPropertyById, propertyId],
  )

  const platformOptions = useMemo(() => getPlatformOptions(i18n.t), [i18n.t])

  const [localFormData, setLocalFormData] = useState<ModifiableRent>({
    description: formData?.description || '',
    tenant: formData?.tenant || '',
    platform: formData?.platform || DEFAULT_PLATFORM,
    start: formData?.start || new Date(),
    end: formData?.end || new Date(),
  })
  const [amount, setAmount] = useState(formData?.amount?.toString() || '')
  const [movementDate, setMovementDate] = useState<Date>(
    variant === 'create' ? new Date() : formData?.date || new Date(),
  )
  const [errors, setErrors] = useState<
    Partial<ModifiableRent & { amount: string }>
  >({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPlatformDropdown, setShowPlatformDropdown] = useState(false)
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false)

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => {
        setIsKeyboardVisible(true)
      },
    )
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setIsKeyboardVisible(false)
      },
    )

    return () => {
      keyboardDidShowListener?.remove()
      keyboardDidHideListener?.remove()
    }
  }, [])

  const handleAmountChange = (text: string) => {
    const numericText = text.replace(/[^0-9.]/g, '')
    const decimalCount = (numericText.match(/\./g) || []).length
    if (decimalCount <= 1) {
      setAmount(numericText)
      if (errors.amount) {
        setErrors(prev => ({ ...prev, amount: undefined }))
      }
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<ModifiableRent & { amount: string }> = {}

    if (!localFormData.description?.trim()) {
      newErrors.description = i18n.t('rents:form.fields.description.required')
    }

    if (!localFormData.tenant?.trim()) {
      newErrors.tenant = i18n.t('rents:form.fields.tenant.required')
    }

    if (!amount.trim() || Number.isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = i18n.t('rents:form.fields.amount.required')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const prepareRentForSubmission = (modifiableData: ModifiableRent): Rent => {
    const now = new Date()

    if (variant === 'create') {
      return {
        id: '',
        movementId: '',
        ...modifiableData,
        propertyId,
        createdAt: now,
        updatedAt: now,
      }
    } else {
      if (!formData) {
        throw new Error('Form data is required for updates')
      }
      return {
        id: formData.rentId,
        movementId: formData.movementId,
        ...modifiableData,
        propertyId,
        createdAt: formData.createdAt,
        updatedAt: now,
      }
    }
  }

  const handleCreateRent = async () => {
    try {
      const now = Date.now()
      const movementRef = doc(subcollections.movements(propertyId))
      const rentRef = doc(subcollections.rents(propertyId))
      const operatingAccountRef = subdocs.account(
        propertyId,
        property!.operatingAccountId,
      )

      await runTransaction(db, async transaction => {
        const operatingAccountDoc = await transaction.get(operatingAccountRef)

        if (!operatingAccountDoc.exists()) {
          throw new Error(
            `Operating account ${
              property!.operatingAccountId
            } not found for property ${propertyId}`,
          )
        }

        const apiAccountData = operatingAccountDoc.data()
        if (!apiAccountData) {
          throw new Error(
            `Operating account ${
              property!.operatingAccountId
            } has no data for property ${propertyId}`,
          )
        }

        const currentAccount = convertAPIAccountToAccount(
          property!.operatingAccountId,
          apiAccountData,
        )
        const rentAmount = Number(amount)

        if (typeof currentAccount.balance !== 'number') {
          throw new Error('Invalid account balance data')
        }

        const apiMovement: APIMovement = {
          type: MovementTypes.RENT,
          rentId: rentRef.id,
          amount: rentAmount,
          from: null,
          to: property!.operatingAccountId,
          date: movementDate.getTime(),
        }

        const apiRent: APIRent = {
          ...convertRentToAPIRent({
            id: rentRef.id,
            movementId: movementRef.id,
            description: localFormData.description,
            tenant: localFormData.tenant,
            platform: localFormData.platform,
            propertyId,
            start: localFormData.start,
            end: localFormData.end,
            createdAt: new Date(now),
            updatedAt: new Date(now),
          }),
        }

        const newBalance = currentAccount.balance + rentAmount
        const updatedAccountData: APIAccount = {
          ...apiAccountData,
          balance: newBalance,
          updatedAt: now,
        }

        transaction.set(movementRef, apiMovement)
        transaction.set(rentRef, apiRent)
        transaction.update(operatingAccountRef, updatedAccountData)
      })

      return {
        id: rentRef.id,
        movementId: movementRef.id,
        description: localFormData.description,
        tenant: localFormData.tenant,
        platform: localFormData.platform,
        propertyId,
        start: localFormData.start,
        end: localFormData.end,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    } catch (error) {
      throw error as Error
    }
  }

  const handleUpdateRent = async (rentData: Rent) => {
    try {
      if (!formData) {
        throw new Error('Form data is required for updates')
      }

      if (!formData.rentId) {
        throw new Error('Rent ID is required for updates')
      }

      if (!formData.movementId) {
        throw new Error('Movement ID is required for updates')
      }

      const now = Date.now()
      const rentRef = subdocs.rent(propertyId, formData.rentId)
      const movementRef = subdocs.movement(propertyId, formData.movementId)
      const operatingAccountRef = subdocs.account(
        propertyId,
        property!.operatingAccountId,
      )

      await runTransaction(db, async transaction => {
        const [operatingAccountDoc, currentMovementDoc] = await Promise.all([
          transaction.get(operatingAccountRef),
          transaction.get(movementRef),
        ])

        if (!operatingAccountDoc.exists()) {
          throw new Error(
            `Operating account ${
              property!.operatingAccountId
            } not found for property ${propertyId}`,
          )
        }

        if (!currentMovementDoc.exists()) {
          throw new Error(
            `Movement ${formData.movementId} not found for property ${propertyId}`,
          )
        }

        const apiAccountData = operatingAccountDoc.data()
        const currentMovementData = currentMovementDoc.data()

        if (!apiAccountData) {
          throw new Error(
            `Operating account ${
              property!.operatingAccountId
            } has no data for property ${propertyId}`,
          )
        }

        if (!currentMovementData) {
          throw new Error(
            `Movement ${formData.movementId} has no data for property ${propertyId}`,
          )
        }

        const currentAccount = convertAPIAccountToAccount(
          property!.operatingAccountId,
          apiAccountData,
        )

        if (typeof currentAccount.balance !== 'number') {
          throw new Error('Invalid account balance data')
        }

        const oldAmount = currentMovementData.amount || 0
        const newAmount = Number(amount)
        const balanceAdjustment = newAmount - oldAmount
        const newBalance = currentAccount.balance + balanceAdjustment

        const apiRentUpdates: Partial<APIRent> = {
          ...convertRentToAPIRent(rentData),
          updatedAt: now,
        }
        delete apiRentUpdates.createdAt

        const apiMovementUpdates: Partial<APIMovement> = {
          amount: newAmount,
          date: movementDate.getTime(),
        }

        const updatedAccountData: APIAccount = {
          ...apiAccountData,
          balance: newBalance,
          updatedAt: now,
        }

        transaction.update(rentRef, apiRentUpdates)
        transaction.update(movementRef, apiMovementUpdates)
        transaction.update(operatingAccountRef, updatedAccountData)
      })

      return {
        ...formData,
        ...localFormData,
        id: formData.rentId,
        movementId: formData.movementId
      }
    } catch (error) {
      throw error
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const rentData = prepareRentForSubmission(localFormData)

      let result: Partial<Rent>
      if (variant === 'create') {
        result = await handleCreateRent()
      } else {
        result = await handleUpdateRent(rentData)
      }

      onSubmitSuccess(result)
    } catch (error) {
      console.error(`Rent ${variant} error:`, error)
      onSubmitError(error as Error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getSubmitButtonText = () => {
    if (variant === 'create') {
      return i18n.t('rents:form.submit')
    }
    return i18n.t('rents:form.update')
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={{
          padding: spacing.md,
          paddingBottom: spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View>
            <View style={{ marginBottom: spacing.md }}>
              <InputField
                label={i18n.t('rents:form.fields.amount.label')}
                placeholder={i18n.t('rents:form.fields.amount.placeholder')}
                value={amount}
                onChangeText={handleAmountChange}
                error={errors.amount}
                variant="outline"
                size="large"
                keyboardType="numeric"
              />
            </View>
            <View style={{ marginBottom: spacing.md }}>
              <Label
                variant="secondary"
                size="medium"
                weight="medium"
                style={{ marginBottom: spacing.sm }}
              >
                {i18n.t('rents:form.fields.startDate.label')}
              </Label>
              <View style={styles.datePickerContainer}>
                <DateTimePicker
                  value={localFormData.start}
                  mode="datetime"
                  display="default"
                  onChange={(_event, selectedDate) => {
                    if (selectedDate) {
                      setLocalFormData(prev => ({
                        ...prev,
                        start: selectedDate,
                      }))
                    }
                  }}
                />
              </View>
            </View>
            <View style={{ marginBottom: spacing.md }}>
              <Label
                variant="secondary"
                size="medium"
                weight="medium"
                style={{ marginBottom: spacing.sm }}
              >
                {i18n.t('rents:form.fields.endDate.label')}
              </Label>
              <View style={styles.datePickerContainer}>
                <DateTimePicker
                  value={localFormData.end}
                  mode="datetime"
                  display="default"
                  onChange={(_event, selectedDate) => {
                    if (selectedDate) {
                      setLocalFormData(prev => ({ ...prev, end: selectedDate }))
                    }
                  }}
                />
              </View>
            </View>
            <View style={{ marginBottom: spacing.md }}>
              <Label
                variant="secondary"
                size="medium"
                weight="medium"
                style={{ marginBottom: spacing.sm }}
              >
                {i18n.t('rents:form.fields.movementDate.label')}
              </Label>
              <View style={styles.datePickerContainer}>
                <DateTimePicker
                  value={movementDate}
                  mode="datetime"
                  display="default"
                  onChange={(_event, selectedDate) => {
                    if (selectedDate) {
                      setMovementDate(selectedDate)
                    }
                  }}
                />
              </View>
            </View>
            <View style={{ marginBottom: spacing.md }}>
              <Label
                variant="secondary"
                size="medium"
                weight="medium"
                style={{ marginBottom: spacing.sm }}
              >
                {i18n.t('rents:form.fields.platform.label')}
              </Label>
              <TouchableOpacity
                style={[
                  styles.dropdownContainer,
                  {
                    backgroundColor: colors.backgroundSecondary,
                    borderColor: colors.border,
                    borderRadius: 8,
                    padding: spacing.md,
                  },
                ]}
                onPress={() => setShowPlatformDropdown(true)}
              >
                <Label variant="primary" size="medium">
                  {platformOptions.find(
                    option => option.value === localFormData.platform,
                  )?.label || i18n.t('rents:form.fields.platform.placeholder')}
                </Label>
                <IconSymbol name="chevron.down" size={16} color={colors.text} />
              </TouchableOpacity>
            </View>
            <View style={{ marginBottom: spacing.md }}>
              <InputField
                label={i18n.t('rents:form.fields.tenant.label')}
                placeholder={i18n.t('rents:form.fields.tenant.placeholder')}
                value={localFormData.tenant}
                onChangeText={text => {
                  setLocalFormData(prev => ({ ...prev, tenant: text }))
                  if (errors.tenant) {
                    setErrors(prev => ({ ...prev, tenant: undefined }))
                  }
                }}
                error={errors.tenant}
                variant="outline"
                size="large"
              />
            </View>
            <View style={{ marginBottom: spacing.lg }}>
              <InputField
                label={i18n.t('rents:form.fields.description.label')}
                placeholder={i18n.t(
                  'rents:form.fields.description.placeholder',
                )}
                value={localFormData.description}
                onChangeText={text => {
                  setLocalFormData(prev => ({ ...prev, description: text }))
                  if (errors.description) {
                    setErrors(prev => ({ ...prev, description: undefined }))
                  }
                }}
                error={errors.description}
                variant="outline"
                size="large"
              />
            </View>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
      {!isKeyboardVisible && (
        <View
          style={{
            paddingHorizontal: spacing.lg,
            paddingBottom: insets.bottom + spacing.md,
            paddingTop: spacing.md,
            borderTopColor: colors.border,
            borderTopWidth: 1,
          }}
        >
          <Button
            title={getSubmitButtonText()}
            onPress={handleSubmit}
            variant="primary"
            size="medium"
            loading={isSubmitting || loading}
            disabled={isSubmitting || loading}
          />
          {onCancel && (
            <View style={{ marginTop: spacing.md }}>
              <Button
                title={i18n.t('rents:form.cancel')}
                onPress={onCancel}
                variant="outline"
                size="medium"
                disabled={isSubmitting || loading}
              />
            </View>
          )}
        </View>
      )}
      <Modal
        visible={showPlatformDropdown}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPlatformDropdown(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowPlatformDropdown(false)}
        >
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.background,
                borderRadius: 12,
                padding: spacing.lg,
              },
            ]}
          >
            <Label
              variant="primary"
              size="large"
              weight="bold"
              style={{ marginBottom: spacing.lg, textAlign: 'center' }}
            >
              {i18n.t('rents:form.modal.title')}
            </Label>
            {platformOptions.map(option => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.optionItem,
                  {
                    backgroundColor:
                      localFormData.platform === option.value
                        ? colors.primary
                        : colors.backgroundSecondary,
                    borderRadius: 8,
                    padding: spacing.md,
                    marginBottom: spacing.sm,
                  },
                ]}
                onPress={() => {
                  setLocalFormData(prev => ({
                    ...prev,
                    platform: option.value,
                  }))
                  setShowPlatformDropdown(false)
                }}
              >
                <Label
                  variant="primary"
                  size="medium"
                  style={{
                    color:
                      localFormData.platform === option.value
                        ? colors.background
                        : colors.text,
                  }}
                >
                  {option.label}
                </Label>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flex: 1 },
  datePickerContainer: {},
  dropdownContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    maxWidth: 350,
  },
  optionItem: {},
})
