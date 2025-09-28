import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { Label } from '@/components/atoms/Label'
import { useI18n } from '@/contexts/I18nContext'
import { useProperty } from '@/contexts/PropertyContext'
import { db } from '@/firebase/config'
import { subcollections, subdocs } from '@/firebase/firestore'
import { useTheme } from '@/hooks/useTheme'
import { APIAccount, APIExpense, APIMovement } from '@/shared/types/api'
import { MovementTypes } from '@/shared/types/base'
import { Expense } from '@/shared/types/local'
import {
  convertAPIAccountToAccount,
  convertExpenseToAPIExpense,
} from '@/shared/utils/converters'
import { ExpenseWithMovement } from '@/types/property'
import DateTimePicker from '@react-native-community/datetimepicker'
import { doc, runTransaction } from '@react-native-firebase/firestore'
import { useEffect, useMemo, useState } from 'react'
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type ModifiableExpense = Omit<
  Expense,
  'id' | 'movementId' | 'propertyId' | 'createdAt' | 'updatedAt'
>

interface ExpenseAndMovementFormProps {
  propertyId: string
  formData?: ExpenseWithMovement
  onSubmitSuccess: (expense: Partial<Expense>) => void
  onSubmitError: (error: Error) => void
  variant: 'create' | 'update'
  onCancel?: () => void
  loading?: boolean
}

export const ExpenseAndMovementForm = ({
  propertyId,
  formData,
  onSubmitSuccess,
  onSubmitError,
  variant,
  onCancel,
  loading = false,
}: ExpenseAndMovementFormProps) => {
  const { colors, spacing } = useTheme()
  const { i18n } = useI18n()
  const insets = useSafeAreaInsets()
  const { getPropertyById } = useProperty()

  const property = useMemo(
    () => getPropertyById(propertyId),
    [getPropertyById, propertyId],
  )

  const [localFormData, setLocalFormData] = useState<ModifiableExpense>({
    description: formData?.description || '',
    labels: formData?.labels || [],
    category: formData?.category || '',
    date: formData?.date || new Date(),
  })
  const [amount, setAmount] = useState(formData?.amount?.toString() || '')
  const [movementDate, setMovementDate] = useState<Date>(
    variant === 'create' ? new Date() : formData?.date || new Date(),
  )
  const [errors, setErrors] = useState<
    Partial<ModifiableExpense & { amount: string }>
  >({})
  const [isSubmitting, setIsSubmitting] = useState(false)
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
    const newErrors: Partial<ModifiableExpense & { amount: string }> = {}

    if (!localFormData.description?.trim()) {
      newErrors.description = i18n.t(
        'expenses:form.fields.description.required',
      )
    }

    if (!localFormData.category?.trim()) {
      newErrors.category = i18n.t('expenses:form.fields.category.required')
    }

    if (!amount.trim() || Number.isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = i18n.t('expenses:form.fields.amount.required')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const prepareExpenseForSubmission = (
    modifiableData: ModifiableExpense,
  ): Expense => {
    const now = new Date()

    if (variant === 'create') {
      return {
        id: '',
        movementId: '',
        ...modifiableData,
        createdAt: now,
        updatedAt: now,
      }
    } else {
      if (!formData) {
        throw new Error('Form data is required for updates')
      }
      return {
        id: formData.expenseId,
        movementId: formData.movementId,
        ...modifiableData,
        createdAt: formData.createdAt,
        updatedAt: now,
      }
    }
  }

  const handleCreateExpense = async () => {
    try {
      const now = Date.now()
      const movementRef = doc(subcollections.movements(propertyId))
      const expenseRef = doc(subcollections.expenses(propertyId))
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
        const expenseAmount = Number(amount)

        if (typeof currentAccount.balance !== 'number') {
          throw new Error('Invalid account balance data')
        }

        const apiMovement: APIMovement = {
          type: MovementTypes.EXPENSE,
          expenseId: expenseRef.id,
          amount: expenseAmount,
          from: property!.operatingAccountId,
          to: null,
          date: movementDate.getTime(),
        }

        const apiExpense: APIExpense = {
          ...convertExpenseToAPIExpense({
            id: expenseRef.id,
            movementId: movementRef.id,
            description: localFormData.description,
            labels: localFormData.labels,
            category: localFormData.category,
            date: localFormData.date,
            createdAt: new Date(now),
            updatedAt: new Date(now),
          }),
        }

        const newBalance = currentAccount.balance - expenseAmount
        const updatedAccountData: APIAccount = {
          ...apiAccountData,
          balance: newBalance,
          updatedAt: now,
        }

        transaction.set(movementRef, apiMovement)
        transaction.set(expenseRef, apiExpense)
        transaction.update(operatingAccountRef, updatedAccountData)
      })

      return {
        id: expenseRef.id,
        movementId: movementRef.id,
        description: localFormData.description,
        labels: localFormData.labels,
        category: localFormData.category,
        date: localFormData.date,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    } catch (error) {
      throw error as Error
    }
  }

  const handleUpdateExpense = async (expenseData: Expense) => {
    try {
      if (!formData) {
        throw new Error('Form data is required for updates')
      }

      if (!formData.expenseId) {
        throw new Error('Expense ID is required for updates')
      }

      if (!formData.movementId) {
        throw new Error('Movement ID is required for updates')
      }

      const now = Date.now()
      const expenseRef = subdocs.expense(propertyId, formData.expenseId)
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
        const balanceAdjustment = oldAmount - newAmount // Note: reversed for expenses (subtract)
        const newBalance = currentAccount.balance + balanceAdjustment

        const apiExpenseUpdates: Partial<APIExpense> = {
          ...convertExpenseToAPIExpense(expenseData),
          updatedAt: now,
        }
        delete apiExpenseUpdates.createdAt

        const apiMovementUpdates: Partial<APIMovement> = {
          amount: newAmount,
          date: movementDate.getTime(),
        }

        const updatedAccountData: APIAccount = {
          ...apiAccountData,
          balance: newBalance,
          updatedAt: now,
        }

        transaction.update(expenseRef, apiExpenseUpdates)
        transaction.update(movementRef, apiMovementUpdates)
        transaction.update(operatingAccountRef, updatedAccountData)
      })

      return {
        ...formData,
        ...localFormData,
        id: formData.expenseId,
        movementId: formData.movementId,
      }
    } catch (error) {
      throw error
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const expenseData = prepareExpenseForSubmission(localFormData)

      let result: Partial<Expense>
      if (variant === 'create') {
        result = await handleCreateExpense()
      } else {
        result = await handleUpdateExpense(expenseData)
      }

      onSubmitSuccess(result)
    } catch (error) {
      console.error(`Expense ${variant} error:`, error)
      onSubmitError(error as Error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getSubmitButtonText = () => {
    if (variant === 'create') {
      return i18n.t('expenses:form.submit')
    }
    return i18n.t('expenses:form.update')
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
                label={i18n.t('expenses:form.fields.amount.label')}
                placeholder={i18n.t('expenses:form.fields.amount.placeholder')}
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
                {i18n.t('expenses:form.fields.date.label')}
              </Label>
              <View style={styles.datePickerContainer}>
                <DateTimePicker
                  value={localFormData.date}
                  mode="datetime"
                  display="default"
                  onChange={(_event, selectedDate) => {
                    if (selectedDate) {
                      setLocalFormData(prev => ({
                        ...prev,
                        date: selectedDate,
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
                {i18n.t('expenses:form.fields.movementDate.label')}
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
              <InputField
                label={i18n.t('expenses:form.fields.category.label')}
                placeholder={i18n.t(
                  'expenses:form.fields.category.placeholder',
                )}
                value={localFormData.category}
                onChangeText={text => {
                  setLocalFormData(prev => ({ ...prev, category: text }))
                  if (errors.category) {
                    setErrors(prev => ({ ...prev, category: undefined }))
                  }
                }}
                error={errors.category}
                variant="outline"
                size="large"
              />
            </View>
            <View style={{ marginBottom: spacing.lg }}>
              <InputField
                label={i18n.t('expenses:form.fields.description.label')}
                placeholder={i18n.t(
                  'expenses:form.fields.description.placeholder',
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
                title={i18n.t('expenses:form.cancel')}
                onPress={onCancel}
                variant="outline"
                size="medium"
                disabled={isSubmitting || loading}
              />
            </View>
          )}
        </View>
      )}
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flex: 1 },
  datePickerContainer: {},
})
