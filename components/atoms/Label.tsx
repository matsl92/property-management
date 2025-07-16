import { useTheme } from '@/hooks/useTheme'
import React from 'react'
import { Text, TextStyle } from 'react-native'

interface LabelProps {
  children: React.ReactNode
  variant?:
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'success'
    | 'warning'
    | 'error'
  size?: 'small' | 'medium' | 'large' | 'xlarge'
  weight?: 'normal' | 'medium' | 'semibold' | 'bold'
  align?: 'left' | 'center' | 'right'
  numberOfLines?: number
  style?: TextStyle
}

export const Label = ({
  children,
  variant = 'primary',
  size = 'medium',
  weight = 'normal',
  align = 'left',
  numberOfLines,
  style,
}: LabelProps) => {
  const { colors } = useTheme()

  const getTextStyle = (): TextStyle => {
    const sizeStyles = {
      small: { fontSize: 12, lineHeight: 16 },
      medium: { fontSize: 14, lineHeight: 20 },
      large: { fontSize: 16, lineHeight: 24 },
      xlarge: { fontSize: 18, lineHeight: 28 },
    }

    const variantStyles = {
      primary: { color: colors.text },
      secondary: { color: colors.textSecondary },
      tertiary: { color: colors.textTertiary },
      success: { color: colors.success },
      warning: { color: colors.warning },
      error: { color: colors.error },
    }

    const weightStyles = {
      normal: { fontWeight: '400' as const },
      medium: { fontWeight: '500' as const },
      semibold: { fontWeight: '600' as const },
      bold: { fontWeight: '700' as const },
    }

    const alignStyles = {
      left: { textAlign: 'left' as const },
      center: { textAlign: 'center' as const },
      right: { textAlign: 'right' as const },
    }

    return {
      ...sizeStyles[size],
      ...variantStyles[variant],
      ...weightStyles[weight],
      ...alignStyles[align],
      ...style,
    }
  }

  return (
    <Text style={getTextStyle()} numberOfLines={numberOfLines}>
      {children}
    </Text>
  )
}
