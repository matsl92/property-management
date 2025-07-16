import { useTheme } from '@/hooks/useTheme'
import React from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { Label } from './Label'

interface LoadingIndicatorProps {
  size?: 'small' | 'medium' | 'large'
  color?: string
  text?: string
  overlay?: boolean
  style?: any
}

export const LoadingIndicator = ({
  size = 'medium',
  color,
  text,
  overlay = false,
  style,
}: LoadingIndicatorProps) => {
  const { colors, spacing } = useTheme()

  const getSizeValue = () => {
    switch (size) {
      case 'small':
        return 'small' as const
      case 'large':
        return 'large' as const
      default:
        return 'small' as const
    }
  }

  const getContainerStyle = () => {
    const baseStyle = {
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    }

    if (overlay) {
      return {
        ...baseStyle,
        ...StyleSheet.absoluteFillObject,
        backgroundColor: colors.backdrop,
        zIndex: 999,
      }
    }

    return {
      ...baseStyle,
      padding: spacing.md,
      ...style,
    }
  }

  const indicatorColor = color || colors.primary

  return (
    <View style={getContainerStyle()}>
      <ActivityIndicator size={getSizeValue()} color={indicatorColor} />
      {text && (
        <Label
          variant="secondary"
          size="medium"
          align="center"
          style={{ marginTop: spacing.sm }}
        >
          {text}
        </Label>
      )}
    </View>
  )
}
