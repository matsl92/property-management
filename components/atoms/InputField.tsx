import { useTheme } from '@/hooks/useTheme'
import React, { useState } from 'react'
import { TextInput, TextInputProps, View } from 'react-native'
import { Label } from './Label'

interface InputFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string
  error?: string
  helperText?: string
  variant?: 'default' | 'filled' | 'outline'
  size?: 'small' | 'medium' | 'large'
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  containerStyle?: any
}

export const InputField = ({
  label,
  error,
  helperText,
  variant = 'outline',
  size = 'medium',
  leftIcon,
  rightIcon,
  containerStyle,
  editable = true,
  ...textInputProps
}: InputFieldProps) => {
  const [isFocused, setIsFocused] = useState(false)
  const { colors, spacing, borderRadius } = useTheme()

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          height: 36,
          paddingHorizontal: spacing.sm,
          fontSize: 14,
        }
      case 'large':
        return {
          height: 52,
          paddingHorizontal: spacing.lg,
          fontSize: 18,
        }
      default:
        return {
          height: 44,
          paddingHorizontal: spacing.md,
          fontSize: 16,
        }
    }
  }

  const getInputStyle = () => {
    const sizeStyles = getSizeStyles()
    const baseStyle = {
      borderRadius: borderRadius.md,
      color: colors.text,
      flex: 1,
    }

    const variantStyles = {
      default: {
        backgroundColor: 'transparent',
        borderBottomWidth: 1,
        borderBottomColor: error
          ? colors.error
          : isFocused
          ? colors.primary
          : colors.border,
        borderRadius: 0,
      },
      filled: {
        backgroundColor: colors.backgroundSecondary,
        borderWidth: 0,
      },
      outline: {
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: error
          ? colors.error
          : isFocused
          ? colors.primary
          : colors.border,
      },
    }

    const disabledStyle = !editable
      ? {
          backgroundColor: colors.backgroundSecondary,
          color: colors.textTertiary,
        }
      : {}

    return {
      ...baseStyle,
      ...sizeStyles,
      ...variantStyles[variant],
      ...disabledStyle,
    }
  }

  const getContainerStyle = () => {
    const baseStyle = {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    }

    return {
      ...baseStyle,
      ...getInputStyle(),
    }
  }

  return (
    <View style={containerStyle}>
      {label && (
        <Label
          variant="secondary"
          size="medium"
          weight="medium"
          style={{ marginBottom: spacing.xs }}
        >
          {label}
        </Label>
      )}

      <View style={getContainerStyle()}>
        {leftIcon && (
          <View style={{ marginRight: spacing.sm }}>{leftIcon}</View>
        )}

        <TextInput
          {...textInputProps}
          style={{
            flex: 1,
            color: colors.text,
            fontSize: getSizeStyles().fontSize,
          }}
          placeholderTextColor={colors.placeholder}
          onFocus={e => {
            setIsFocused(true)
            textInputProps.onFocus?.(e)
          }}
          onBlur={e => {
            setIsFocused(false)
            textInputProps.onBlur?.(e)
          }}
          editable={editable}
        />

        {rightIcon && (
          <View style={{ marginLeft: spacing.sm }}>{rightIcon}</View>
        )}
      </View>

      {error && (
        <Label variant="error" size="small" style={{ marginTop: spacing.xs }}>
          {error}
        </Label>
      )}

      {helperText && !error && (
        <Label
          variant="tertiary"
          size="small"
          style={{ marginTop: spacing.xs }}
        >
          {helperText}
        </Label>
      )}
    </View>
  )
}
