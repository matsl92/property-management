import { Label } from '@/components/atoms/Label'
import { useTheme } from '@/hooks/useTheme'
import { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

interface EmptyStateProps {
  title: string
  subtitle?: string
  children?: ReactNode
  containerStyle?: object
}

export const EmptyState = ({
  title,
  subtitle,
  children,
  containerStyle,
}: EmptyStateProps) => {
  const { spacing } = useTheme()

  return (
    <View style={[styles.container, { padding: spacing.xl }, containerStyle]}>
      <Label variant="secondary" size="medium" align="center">
        {title}
      </Label>
      {subtitle && (
        <Label
          variant="tertiary"
          size="small"
          align="center"
          style={{ marginTop: spacing.sm }}
        >
          {subtitle}
        </Label>
      )}
      {children && <View style={{ marginTop: spacing.md }}>{children}</View>}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
