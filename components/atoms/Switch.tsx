import { useTheme } from '@/hooks/useTheme'
import React, { useEffect, useState } from 'react'
import { Switch as RNSwitch } from 'react-native'

interface SwitchProps {
  value: boolean
  onValueChange: (value: boolean) => void | Promise<void>
  disabled?: boolean
}

export const Switch = ({
  value,
  onValueChange,
  disabled = false,
}: SwitchProps) => {
  const [isLoading, setIsLoading] = useState(false)
  const [optimisticValue, setOptimisticValue] = useState(value)
  const { colors } = useTheme()

  useEffect(() => {
    setOptimisticValue(value)
  }, [value])

  const handleValueChange = async (newValue: boolean) => {
    if (isLoading || disabled) return

    setOptimisticValue(newValue)

    try {
      setIsLoading(true)
      const result = onValueChange(newValue)

      if (result instanceof Promise) {
        await result
      }
    } catch (error) {
      console.error('Switch onValueChange error:', error)
      setOptimisticValue(value)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <RNSwitch
      value={optimisticValue}
      onValueChange={handleValueChange}
      disabled={disabled || isLoading}
      trackColor={{
        false: colors.border,
        true: disabled ? colors.border : colors.primary,
      }}
      thumbColor={disabled ? colors.textSecondary : colors.background}
    />
  )
}
