import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { useI18n } from '@/contexts/I18nContext'
import { useProperty } from '@/contexts/PropertyContext'
import { db } from '@/firebase/config'
import { subcollections } from '@/firebase/firestore'
import { useTheme } from '@/hooks/useTheme'
import { APIMovement, APIRent, Rent } from '@/shared/types/models'
import { convertRentToAPIRent } from '@/utils/converters'
import { doc, runTransaction } from '@react-native-firebase/firestore'
import { useMemo, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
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

  const [description, setDescription] = useState('')
  const [tenant, setTenant] = useState('')
  const [platform, setPlatform] = useState<'booking' | 'airbnb'>('booking')
  const [amount, setAmount] = useState('')
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [movementDate, setMovementDate] = useState<Date | null>(new Date())
  const [isSubmitting, setIsSubmitting] = useState(false)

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

      await runTransaction(db, async transaction => {
        const apiMovement: APIMovement = {
          type: 'rent',
          rentId: rentRef.id,
          amount: Number(amount),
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

        transaction.set(movementRef, apiMovement)
        transaction.set(rentRef, apiRent)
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={{
          padding: spacing.md,
          paddingBottom: spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ marginBottom: spacing.lg }}>
          <InputField
            label={i18n.t('properties:form.fields.name.label')}
            placeholder={i18n.t('properties:form.fields.name.placeholder')}
            value={description}
            onChangeText={setDescription}
            variant="outline"
            size="large"
          />
        </View>
        <View style={{ marginBottom: spacing.md }}>
          <InputField
            label="Tenant"
            placeholder="Tenant name"
            value={tenant}
            onChangeText={setTenant}
            variant="outline"
            size="large"
          />
        </View>
        <View style={{ marginBottom: spacing.md }}>
          <InputField
            label="Platform"
            placeholder="booking | airbnb"
            value={platform}
            onChangeText={text => setPlatform((text as any) || 'booking')}
            variant="outline"
            size="large"
          />
        </View>
        <View style={{ marginBottom: spacing.md }}>
          <InputField
            label="Amount"
            placeholder="0"
            value={amount}
            onChangeText={setAmount}
            variant="outline"
            size="large"
            keyboardType="numeric"
          />
        </View>
        <View style={{ marginBottom: spacing.md }}>
          <InputField
            label="Start (timestamp ms)"
            placeholder="e.g. 1719964800000"
            value={startDate ? String(startDate.getTime()) : ''}
            onChangeText={text =>
              setStartDate(text ? new Date(Number(text)) : null)
            }
            variant="outline"
            size="large"
          />
        </View>
        <View style={{ marginBottom: spacing.md }}>
          <InputField
            label="End (timestamp ms)"
            placeholder="e.g. 1722556800000"
            value={endDate ? String(endDate.getTime()) : ''}
            onChangeText={text =>
              setEndDate(text ? new Date(Number(text)) : null)
            }
            variant="outline"
            size="large"
          />
        </View>
        <View style={{ marginBottom: spacing.md }}>
          <InputField
            label="Movement date (timestamp ms)"
            placeholder="e.g. 1719964800000"
            value={movementDate ? String(movementDate.getTime()) : ''}
            onChangeText={text =>
              setMovementDate(text ? new Date(Number(text)) : null)
            }
            variant="outline"
            size="large"
          />
        </View>
      </ScrollView>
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
          title="Create Rent"
          onPress={handleSubmit}
          variant="primary"
          size="medium"
          loading={isSubmitting || loading}
          disabled={isSubmitting || loading || !isValid()}
        />
        {onCancel && (
          <View style={{ marginTop: spacing.md }}>
            <Button
              title="Cancel"
              onPress={onCancel}
              variant="outline"
              size="medium"
              disabled={isSubmitting || loading}
            />
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flex: 1 },
})
