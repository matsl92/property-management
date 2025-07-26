import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { Label } from '@/components/atoms/Label'
import { CountryPickerModal } from '@/components/molecules/CountryPickerModal'
import { CountryCode } from '@/constants/countryCodes'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { useCallback, useState } from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

interface PhoneInputStepProps {
  selectedCountry: CountryCode
  phoneNumber: string
  isLoading: boolean
  error?: string
  onCountrySelect: (country: CountryCode) => void
  onPhoneNumberChange: (phoneNumber: string) => void
  onSendCode: () => void
}

export const PhoneInputStep = ({
  selectedCountry,
  phoneNumber,
  isLoading,
  error,
  onCountrySelect,
  onPhoneNumberChange,
  onSendCode,
}: PhoneInputStepProps) => {
  const { i18n } = useI18n()
  const { colors, spacing, borderRadius } = useTheme()
  const [showCountryPicker, setShowCountryPicker] = useState(false)

  const handleCountrySelect = useCallback(
    (country: CountryCode) => {
      onCountrySelect(country)
      setShowCountryPicker(false)
    },
    [onCountrySelect],
  )

  return (
    <>
      <Label
        variant="primary"
        size="large"
        weight="bold"
        align="center"
        style={{ marginBottom: spacing.sm }}
      >
        {i18n.t('auth:signIn.title')}
      </Label>

      <View style={{ marginBottom: spacing.lg }}>
        <Label
          variant="primary"
          weight="semibold"
          style={{ marginBottom: spacing.sm }}
        >
          {i18n.t('auth:signIn.country')}
        </Label>
        <TouchableOpacity
          style={[
            styles.countrySelector,
            {
              borderColor: colors.border,
              backgroundColor: colors.backgroundSecondary,
              borderRadius: borderRadius.md,
              padding: spacing.md,
            },
          ]}
          onPress={() => setShowCountryPicker(true)}
        >
          <Label size="large" style={{ marginRight: spacing.sm }}>
            {selectedCountry.flag}
          </Label>
          <Label variant="primary" style={styles.countrySelectorText}>
            {selectedCountry.name} ({selectedCountry.dialCode})
          </Label>
        </TouchableOpacity>
      </View>

      <View style={{ marginBottom: spacing.lg }}>
        <InputField
          label={i18n.t('auth:signIn.phoneNumber')}
          value={phoneNumber}
          onChangeText={onPhoneNumberChange}
          placeholder={i18n.t('auth:signIn.phoneNumberPlaceholder')}
          keyboardType="phone-pad"
          variant="outline"
          error={error || undefined}
          leftIcon={
            <Label
              variant="secondary"
              style={{ paddingHorizontal: spacing.sm }}
            >
              {selectedCountry.dialCode}
            </Label>
          }
          containerStyle={{ marginBottom: spacing.md }}
        />
      </View>

      <Button
        title={
          isLoading
            ? i18n.t('auth:signIn.sending')
            : i18n.t('auth:signIn.sendCode')
        }
        onPress={onSendCode}
        loading={isLoading}
        disabled={isLoading}
        variant="primary"
        size="medium"
      />

      <CountryPickerModal
        visible={showCountryPicker}
        onClose={() => setShowCountryPicker(false)}
        onSelect={handleCountrySelect}
      />
    </>
  )
}

const styles = StyleSheet.create({
  countrySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  countrySelectorText: {
    flex: 1,
  },
})
