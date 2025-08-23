import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { Label } from '@/components/atoms/Label'
import { Switch } from '@/components/atoms/Switch'
import { DEFAULT_CURRENCY } from '@/constants/defaultValues'
import { useI18n } from '@/contexts/I18nContext'
import { useUser } from '@/contexts/UserContext'
import { db } from '@/firebase/config'
import { collections, docs, subcollections } from '@/firebase/firestore'
import { useTheme } from '@/hooks/useTheme'
import { APIAccount, APIProperty } from '@/shared/types/api'
import { Property } from '@/shared/types/local'
import { convertPropertyToAPIProperty } from '@/shared/utils/converters'
import {
  doc,
  runTransaction,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore'
import { Image } from 'expo-image'
import { useState } from 'react'
import {
  Alert,
  Keyboard,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type ModifiableProperty = Omit<
  Property,
  'id' | 'createdAt' | 'updatedAt' | 'createdBy'
>

interface PropertyFormProps {
  formData?: Partial<Property>
  onSubmitSuccess: (data: Partial<Property>) => void
  onSubmitError: (error: Error) => void
  variant: 'create' | 'update'
  onCancel?: () => void
  loading?: boolean
}

export const PropertyForm = ({
  formData = {},
  onSubmitSuccess,
  onSubmitError,
  variant,
  onCancel,
  loading = false,
}: PropertyFormProps) => {
  const { colors, spacing, borderRadius } = useTheme()
  const { user, setUser } = useUser()
  const { i18n } = useI18n()
  const insets = useSafeAreaInsets()

  const [localFormData, setLocalFormData] = useState<ModifiableProperty>({
    name: formData.name || '',
    image: formData.image || '',
    managers: variant === 'create' ? [user.id] : formData.managers || [],
    investors: formData.investors || [],
    operatingAccountId: formData.operatingAccountId || '',
    investmentAccountId: formData.investmentAccountId || '',
  })
  const [errors, setErrors] = useState<Partial<ModifiableProperty>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateForm = (): boolean => {
    const newErrors: Partial<ModifiableProperty> = {}

    if (!localFormData.name?.trim()) {
      newErrors.name = i18n.t('properties:form.fields.name.required')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const preparePropertyForSubmission = (
    modifiableData: ModifiableProperty,
  ): Property => {
    const now = new Date()

    if (variant === 'create') {
      return {
        id: '',
        ...modifiableData,
        createdBy: user.id,
        createdAt: now,
        updatedAt: now,
      }
    } else {
      return {
        id: formData.id || '',
        ...modifiableData,
        createdBy: formData.createdBy || user.id,
        createdAt: formData.createdAt || now,
        updatedAt: now,
      }
    }
  }

  const updateUserPropertyLists = async (
    propertyId: string,
    managers: string[],
    investors: string[],
  ) => {
    try {
      const currentManagedProperties = user.managedProperties
      const currentInvestedProperties = user.investedProperties

      let managedProperties = [...currentManagedProperties]
      let investedProperties = [...currentInvestedProperties]

      const shouldBeManager = managers.includes(user.id)
      const isCurrentlyManager = currentManagedProperties.includes(propertyId)

      if (shouldBeManager && !isCurrentlyManager) {
        managedProperties.push(propertyId)
      } else if (!shouldBeManager && isCurrentlyManager) {
        managedProperties = managedProperties.filter(id => id !== propertyId)
      }

      const shouldBeInvestor = investors.includes(user.id)
      const isCurrentlyInvestor = currentInvestedProperties.includes(propertyId)

      if (shouldBeInvestor && !isCurrentlyInvestor) {
        investedProperties.push(propertyId)
      } else if (!shouldBeInvestor && isCurrentlyInvestor) {
        investedProperties = investedProperties.filter(id => id !== propertyId)
      }

      const hasChanges =
        managedProperties.length !== currentManagedProperties.length ||
        investedProperties.length !== currentInvestedProperties.length ||
        !managedProperties.every(id => currentManagedProperties.includes(id)) ||
        !investedProperties.every(id => currentInvestedProperties.includes(id))

      if (hasChanges) {
        await setUser({
          managedProperties,
          investedProperties,
        })
      }
    } catch (error) {
      console.error('Error updating user property lists:', error)
      throw error
    }
  }

  const handleCreateProperty = async (propertyData: Property) => {
    try {
      const now = Date.now()

      // First, create the property document with user as manager to avoid permission errors
      const propertyRef = doc(collections.properties)
      const apiProperty: APIProperty = {
        ...convertPropertyToAPIProperty({
          ...propertyData,
          operatingAccountId: '', // Will be set after account creation
          investmentAccountId: '', // Will be set after account creation
        }),
        createdAt: now,
        updatedAt: now,
      }

      await setDoc(propertyRef, apiProperty)

      const operatingAccountRef = doc(subcollections.accounts(propertyRef.id))
      const investmentAccountRef = doc(subcollections.accounts(propertyRef.id))

      await runTransaction(db, async transaction => {
        const operatingAccount: APIAccount = {
          name: 'Operating',
          balance: 0,
          currency: DEFAULT_CURRENCY,
          createdAt: now,
          updatedAt: now,
        }
        const investmentAccount: APIAccount = {
          name: 'Investment',
          balance: 0,
          currency: DEFAULT_CURRENCY,
          createdAt: now,
          updatedAt: now,
        }

        transaction.set(operatingAccountRef, operatingAccount)
        transaction.set(investmentAccountRef, investmentAccount)
      })

      await updateDoc(propertyRef, {
        operatingAccountId: operatingAccountRef.id,
        investmentAccountId: investmentAccountRef.id,
        updatedAt: now,
      })

      await updateUserPropertyLists(
        propertyRef.id,
        localFormData.managers,
        localFormData.investors,
      )

      return {
        id: propertyRef.id,
        ...localFormData,
        operatingAccountId: operatingAccountRef.id,
        investmentAccountId: investmentAccountRef.id,
      }
    } catch (error) {
      throw error as Error
    }
  }

  const handleUpdateProperty = async (propertyData: Property) => {
    try {
      if (!formData.id) {
        throw new Error('Property ID is required for updates')
      }

      const now = Date.now()
      const apiPropertyUpdates: Partial<APIProperty> = {
        ...convertPropertyToAPIProperty(propertyData),
        updatedAt: now,
      }

      delete apiPropertyUpdates.createdAt
      delete apiPropertyUpdates.createdBy

      const propertyRef = docs.property(formData.id)

      await Promise.all([
        updateDoc(propertyRef, apiPropertyUpdates),
        updateUserPropertyLists(
          formData.id,
          localFormData.managers,
          localFormData.investors,
        ),
      ])

      return { ...formData, ...localFormData }
    } catch (error) {
      throw error
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    try {
      const propertyData = preparePropertyForSubmission(localFormData)

      let result: Partial<Property>
      if (variant === 'create') {
        result = await handleCreateProperty(propertyData)
      } else {
        result = await handleUpdateProperty(propertyData)
      }

      onSubmitSuccess(result)
    } catch (error) {
      console.error(`Property ${variant} error:`, error)
      onSubmitError(error as Error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const pickImage = async () => {
    Alert.alert(
      i18n.t('properties:form.fields.image.comingSoon'),
      i18n.t('properties:form.fields.image.comingSoonMessage'),
    )
  }

  const removeImage = () => {
    setLocalFormData(prev => ({
      ...prev,
      image: '',
    }))
  }

  const renderImageSection = () => (
    <View style={{ marginBottom: spacing.lg }}>
      <Label
        variant="secondary"
        size="medium"
        weight="medium"
        style={{ marginBottom: spacing.sm }}
      >
        {i18n.t('properties:form.fields.image.label')}
      </Label>

      {localFormData.image ? (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: localFormData.image }}
            style={[styles.image, { borderRadius: borderRadius.md }]}
            resizeMode="cover"
          />
          <TouchableOpacity
            style={[
              styles.removeImageButton,
              {
                backgroundColor: colors.error,
                borderRadius: borderRadius.round,
                top: spacing.xs,
                right: spacing.xs,
              },
            ]}
            onPress={removeImage}
          >
            <Label
              variant="primary"
              size="small"
              style={{ color: colors.background }}
            >
              ×
            </Label>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={[
            styles.imagePlaceholder,
            {
              backgroundColor: colors.backgroundSecondary,
              borderColor: colors.border,
              borderRadius: borderRadius.md,
            },
          ]}
          onPress={pickImage}
        >
          <Label variant="secondary" size="medium" align="center">
            {i18n.t('properties:form.fields.image.addPlaceholder')}
          </Label>
          <Label variant="tertiary" size="small" align="center">
            {i18n.t('properties:form.fields.image.optional')}
          </Label>
        </TouchableOpacity>
      )}
    </View>
  )

  const renderUserSelectionSection = () => (
    <View style={{ marginBottom: spacing.lg }}>
      <Label
        variant="secondary"
        size="medium"
        weight="medium"
        style={{ marginBottom: spacing.sm }}
      >
        {i18n.t('properties:form.fields.management.label')}
      </Label>

      <View style={[styles.switchRow, { paddingVertical: spacing.sm }]}>
        <View style={[styles.switchLabel, { marginRight: spacing.md }]}>
          <Label variant="primary" size="medium">
            {i18n.t('properties:form.fields.management.manager.label')}
          </Label>
          <Label variant="tertiary" size="small">
            {i18n.t('properties:form.fields.management.manager.description')}
          </Label>
        </View>
        <Switch value={true} disabled={true} onValueChange={() => {}} />
      </View>

      <View style={[styles.switchRow, { paddingVertical: spacing.sm }]}>
        <View style={[styles.switchLabel, { marginRight: spacing.md }]}>
          <Label variant="primary" size="medium">
            {i18n.t('properties:form.fields.management.investor.label')}
          </Label>
          <Label variant="tertiary" size="small">
            {i18n.t('properties:form.fields.management.investor.description')}
          </Label>
        </View>
        <Switch
          value={localFormData.investors?.includes(user.id) || false}
          onValueChange={value => {
            setLocalFormData(prev => ({
              ...prev,
              investors: value
                ? [...(prev.investors || []), user.id]
                : (prev.investors || []).filter(id => id !== user.id),
            }))
          }}
        />
      </View>
    </View>
  )

  const getSubmitButtonText = () => {
    if (variant === 'create') {
      return i18n.t('properties:form.create.submit')
    }
    return i18n.t('properties:form.update.submit')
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
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View>
            <View style={{ marginBottom: spacing.lg }}>
              <InputField
                label={i18n.t('properties:form.fields.name.label')}
                placeholder={i18n.t('properties:form.fields.name.placeholder')}
                value={localFormData.name || ''}
                onChangeText={text => {
                  setLocalFormData(prev => ({ ...prev, name: text }))
                  if (errors.name) {
                    setErrors(prev => ({ ...prev, name: undefined }))
                  }
                }}
                error={errors.name}
                variant="outline"
                size="large"
              />
            </View>

            {renderImageSection()}
            {renderUserSelectionSection()}
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>

      <View
        style={[
          styles.buttonContainer,
          {
            paddingHorizontal: spacing.lg,
            paddingBottom: insets.bottom + spacing.md,
            paddingTop: spacing.md,
            borderTopColor: colors.border,
            borderTopWidth: 1,
          },
        ]}
      >
        <View style={{ marginBottom: spacing.md }}>
          <Button
            title={getSubmitButtonText()}
            onPress={handleSubmit}
            variant="primary"
            size="medium"
            loading={isSubmitting || loading}
            disabled={isSubmitting || loading}
          />
        </View>

        {onCancel && (
          <Button
            title={i18n.t('shared:actions.cancel')}
            onPress={onCancel}
            variant="outline"
            size="medium"
            disabled={isSubmitting || loading}
          />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 200,
  },
  removeImageButton: {
    position: 'absolute',
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    flex: 1,
  },
  buttonContainer: {
    backgroundColor: 'transparent',
  },
})
