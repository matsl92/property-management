import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { Label } from '@/components/atoms/Label'
import { IconSymbol } from '@/components/ui/IconSymbol'
import { getPlatformOptions } from '@/constants/defaultValues'
import { useI18n } from '@/contexts/I18nContext'
import { useProperty } from '@/contexts/PropertyContext'
import { db } from '@/firebase/config'
import { subcollections, subdocs } from '@/firebase/firestore'
import { useTheme } from '@/hooks/useTheme'
import { APIAccount, APIMovement, APIRent } from '@/shared/types/api'
import { MovementTypes } from '@/shared/types/base'
import { Rent } from '@/shared/types/local'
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

interface RentFormProps {
  propertyId: string
  onSubmitSuccess: (rent: Partial<Rent>) => void
  onSubmitError: (error: Error) => void
  onCancel?: () => void
  loading?: boolean
}

export const RentForm = ({
  propertyId,
  onSubmitSuccess,
  onSubmitError,
  onCancel,
  loading = false,
}: RentFormProps) => {
  const { colors, spacing } = useTheme()
  const { i18n } = useI18n()
  const insets = useSafeAreaInsets()
  const { getPropertyById } = useProperty()

  const property = useMemo(
    () => getPropertyById(propertyId),
    [getPropertyById, propertyId],
  )

  const platformOptions = useMemo(() => getPlatformOptions(i18n.t), [i18n.t])

  const [description, setDescription] = useState('')
  const [tenant, setTenant] = useState('')
  const [platform, setPlatform] = useState<'booking' | 'airbnb'>('booking')
  const [amount, setAmount] = useState('')
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [movementDate, setMovementDate] = useState<Date | null>(new Date())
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
    }
  }

  const isValid = () => {
    return (
      !!property &&
      description.trim().length > 0 &&
      tenant.trim().length > 0 &&
      !!movementDate &&
      !!startDate &&
      !!endDate &&
      !Number.isNaN(Number(amount))
    )
  }

  const handleSubmit = async () => {
    if (!isValid()) return
    setIsSubmitting(true)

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
          date: movementDate!.getTime(),
        }

        const apiRent: APIRent = {
          ...convertRentToAPIRent({
            id: rentRef.id,
            movementId: movementRef.id,
            description,
            tenant,
            platform,
            propertyId,
            start: startDate!,
            end: endDate!,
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

      onSubmitSuccess({
        id: rentRef.id,
        movementId: movementRef.id,
        description,
        tenant,
        platform,
        propertyId,
        start: startDate!,
        end: endDate!,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    } catch (e) {
      console.error(e)
      onSubmitError(e as Error)
    } finally {
      setIsSubmitting(false)
    }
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
                  value={startDate || new Date()}
                  mode="datetime"
                  display="default"
                  onChange={(_event, selectedDate) => {
                    if (selectedDate) {
                      setStartDate(selectedDate)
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
                  value={endDate || new Date()}
                  mode="datetime"
                  display="default"
                  onChange={(_event, selectedDate) => {
                    if (selectedDate) {
                      setEndDate(selectedDate)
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
                  value={movementDate || new Date()}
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
                  {platformOptions.find(option => option.value === platform)
                    ?.label || i18n.t('rents:form.fields.platform.placeholder')}
                </Label>
                <IconSymbol name="chevron.down" size={16} color={colors.text} />
              </TouchableOpacity>
            </View>
            <View style={{ marginBottom: spacing.md }}>
              <InputField
                label={i18n.t('rents:form.fields.tenant.label')}
                placeholder={i18n.t('rents:form.fields.tenant.placeholder')}
                value={tenant}
                onChangeText={setTenant}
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
                value={description}
                onChangeText={setDescription}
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
            title={i18n.t('rents:form.submit')}
            onPress={handleSubmit}
            variant="primary"
            size="medium"
            loading={isSubmitting || loading}
            disabled={isSubmitting || loading || !isValid()}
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
                      platform === option.value
                        ? colors.primary
                        : colors.backgroundSecondary,
                    borderRadius: 8,
                    padding: spacing.md,
                    marginBottom: spacing.sm,
                  },
                ]}
                onPress={() => {
                  setPlatform(option.value as 'booking' | 'airbnb')
                  setShowPlatformDropdown(false)
                }}
              >
                <Label
                  variant="primary"
                  size="medium"
                  style={{
                    color:
                      platform === option.value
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
  dateButton: {
    borderWidth: 1,
  },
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
