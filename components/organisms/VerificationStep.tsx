import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { Label } from '@/components/atoms/Label'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { View } from 'react-native'

interface VerificationStepProps {
  phoneNumber: string
  verificationCode: string
  isLoading: boolean
  error?: string
  onVerificationCodeChange: (code: string) => void
  onVerifyCode: () => void
  onBackToPhone: () => void
}

export const VerificationStep = ({
  phoneNumber,
  verificationCode,
  isLoading,
  error,
  onVerificationCodeChange,
  onVerifyCode,
  onBackToPhone,
}: VerificationStepProps) => {
  const { i18n } = useI18n()
  const { spacing } = useTheme()

  const fullPhoneNumber = phoneNumber

  return (
    <>
      <Label
        variant="primary"
        size="large"
        weight="bold"
        align="center"
        style={{ marginBottom: spacing.sm }}
      >
        {i18n.t('auth:signIn.verification.title')}
      </Label>

      <Label
        variant="secondary"
        align="center"
        style={{ marginBottom: spacing.lg }}
      >
        {i18n.t('auth:signIn.verification.subtitle', {
          phoneNumber: fullPhoneNumber,
        })}
      </Label>

      <View style={{ marginBottom: spacing.lg }}>
        <InputField
          label={i18n.t('auth:signIn.phoneNumber')}
          value={verificationCode}
          onChangeText={onVerificationCodeChange}
          placeholder={i18n.t('auth:signIn.verification.placeholder')}
          keyboardType="numeric"
          maxLength={6}
          variant="outline"
          error={error || undefined}
          containerStyle={{ marginBottom: spacing.md }}
        />
      </View>

      <Button
        title={
          isLoading
            ? i18n.t('auth:signIn.verification.verifying')
            : i18n.t('auth:signIn.verification.verify')
        }
        onPress={onVerifyCode}
        loading={isLoading}
        disabled={isLoading}
        variant="primary"
        size="medium"
      />

      <Button
        title={i18n.t('auth:signIn.verification.backToPhone')}
        onPress={onBackToPhone}
        variant="text"
        size="medium"
      />
    </>
  )
}
