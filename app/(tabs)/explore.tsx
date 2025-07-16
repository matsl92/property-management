import { Button } from '@/components/atoms/Button'
import { InputField } from '@/components/atoms/InputField'
import { Label } from '@/components/atoms/Label'
import { LoadingIndicator } from '@/components/atoms/LoadingIndicator'
import { Switch } from '@/components/atoms/Switch'
import { IconSymbol } from '@/components/ui/IconSymbol'
import { useTheme } from '@/hooks/useTheme'
import React, { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

export default function ExploreScreen() {
  const { colors, spacing } = useTheme()
  const [switchValue, setSwitchValue] = useState(false)
  const [asyncSwitchValue, setAsyncSwitchValue] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [inputValue, setInputValue] = useState('')

  const handleAsyncSwitch = async (value: boolean) => {
    await new Promise(resolve => setTimeout(resolve, 1000))
    setAsyncSwitchValue(value)
  }

  const handleAsyncButton = async () => {
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsLoading(false)
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.backgroundSecondary,
            padding: spacing.lg,
          },
        ]}
      >
        <IconSymbol
          size={40}
          color={colors.primary}
          name="sparkles"
          style={{ marginBottom: spacing.sm }}
        />
        <Label variant="primary" size="xlarge" weight="bold">
          Component Showcase
        </Label>
        <Label
          variant="secondary"
          size="medium"
          style={{ marginTop: spacing.xs }}
        >
          Explore all atomic components and their variations
        </Label>
      </View>

      <View style={{ padding: spacing.md }}>
        <View style={{ marginBottom: spacing.xl }}>
          <Label
            variant="primary"
            size="large"
            weight="semibold"
            style={{ marginBottom: spacing.md }}
          >
            Buttons
          </Label>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Variants
            </Label>
            <View
              style={[
                styles.row,
                {
                  gap: spacing.sm,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <Button title="Primary" onPress={() => {}} variant="primary" />
              <Button
                title="Secondary"
                onPress={() => {}}
                variant="secondary"
              />
            </View>
            <View
              style={[
                styles.row,
                {
                  gap: spacing.sm,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <Button title="Outline" onPress={() => {}} variant="outline" />
              <Button title="Text" onPress={() => {}} variant="text" />
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Sizes
            </Label>
            <View
              style={[
                {
                  gap: spacing.md,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <Button title="Small Button" onPress={() => {}} size="small" />
              <Button title="Medium Button" onPress={() => {}} size="medium" />
              <Button title="Large Button" onPress={() => {}} size="large" />
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              States
            </Label>
            <View
              style={[
                styles.row,
                {
                  gap: spacing.sm,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <Button title="Disabled" onPress={() => {}} disabled />
              <Button
                title={isLoading ? 'Loading...' : 'Async Action'}
                onPress={handleAsyncButton}
                loading={isLoading}
              />
            </View>
          </View>
        </View>

        <View style={{ marginBottom: spacing.xl }}>
          <Label
            variant="primary"
            size="large"
            weight="semibold"
            style={{ marginBottom: spacing.md }}
          >
            Labels
          </Label>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Variants
            </Label>
            <View
              style={[
                {
                  gap: spacing.md,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <Label variant="primary">Primary text color</Label>
              <Label variant="secondary">Secondary text color</Label>
              <Label variant="tertiary">Tertiary text color</Label>
              <Label variant="success">Success message</Label>
              <Label variant="warning">Warning message</Label>
              <Label variant="error">Error message</Label>
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Sizes & Weights
            </Label>
            <View
              style={[
                {
                  gap: spacing.md,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <Label size="small" weight="normal">
                Small normal text
              </Label>
              <Label size="medium" weight="medium">
                Medium medium text
              </Label>
              <Label size="large" weight="semibold">
                Large semibold text
              </Label>
              <Label size="xlarge" weight="bold">
                Extra large bold text
              </Label>
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Alignment
            </Label>
            <View
              style={[
                {
                  gap: spacing.md,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <Label align="left">Left aligned text</Label>
              <Label align="center">Center aligned text</Label>
              <Label align="right">Right aligned text</Label>
            </View>
          </View>
        </View>

        <View style={{ marginBottom: spacing.xl }}>
          <Label
            variant="primary"
            size="large"
            weight="semibold"
            style={{ marginBottom: spacing.md }}
          >
            Switches
          </Label>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Basic Switch
            </Label>
            <View style={[styles.switchRow, { marginBottom: spacing.sm }]}>
              <Label>Toggle me</Label>
              <Switch value={switchValue} onValueChange={setSwitchValue} />
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Async Switch (with optimistic updates)
            </Label>
            <View style={[styles.switchRow, { marginBottom: spacing.sm }]}>
              <Label>Async toggle (1s delay)</Label>
              <Switch
                value={asyncSwitchValue}
                onValueChange={handleAsyncSwitch}
              />
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Disabled Switch
            </Label>
            <View style={[styles.switchRow, { marginBottom: spacing.sm }]}>
              <Label variant="tertiary">Disabled switch</Label>
              <Switch value={false} onValueChange={() => {}} disabled />
            </View>
          </View>
        </View>

        <View style={{ marginBottom: spacing.xl }}>
          <Label
            variant="primary"
            size="large"
            weight="semibold"
            style={{ marginBottom: spacing.md }}
          >
            Input Fields
          </Label>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Variants
            </Label>
            <View
              style={[
                {
                  gap: spacing.md,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <InputField
                label="Default variant"
                placeholder="Underline style"
                variant="default"
                value={inputValue}
                onChangeText={setInputValue}
              />
              <InputField
                label="Filled variant"
                placeholder="Filled background"
                variant="filled"
              />
              <InputField
                label="Outline variant"
                placeholder="Border outline"
                variant="outline"
              />
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Sizes
            </Label>
            <View
              style={[
                {
                  gap: spacing.md,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <InputField
                label="Small input"
                placeholder="Small size"
                size="small"
                variant="outline"
              />
              <InputField
                label="Medium input"
                placeholder="Medium size"
                size="medium"
                variant="outline"
              />
              <InputField
                label="Large input"
                placeholder="Large size"
                size="large"
                variant="outline"
              />
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              States & Validation
            </Label>
            <View
              style={[
                {
                  gap: spacing.md,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <InputField
                label="With helper text"
                placeholder="Enter something"
                helperText="This is helpful information"
                variant="outline"
              />
              <InputField
                label="With error"
                placeholder="This has an error"
                error="This field is required"
                variant="outline"
              />
              <InputField
                label="Disabled input"
                placeholder="Cannot edit this"
                variant="outline"
                editable={false}
              />
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              With Icons
            </Label>
            <View
              style={[
                {
                  gap: spacing.md,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <InputField
                label="With left icon"
                placeholder="Search..."
                variant="outline"
                leftIcon={
                  <IconSymbol
                    name="magnifyingglass"
                    size={20}
                    color={colors.textSecondary}
                  />
                }
              />
              <InputField
                label="With right icon"
                placeholder="Password"
                variant="outline"
                secureTextEntry
                rightIcon={
                  <IconSymbol
                    name="eye.slash"
                    size={20}
                    color={colors.textSecondary}
                  />
                }
              />
            </View>
          </View>
        </View>

        <View style={{ marginBottom: spacing.xl }}>
          <Label
            variant="primary"
            size="large"
            weight="semibold"
            style={{ marginBottom: spacing.md }}
          >
            Loading Indicators
          </Label>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Sizes
            </Label>
            <View
              style={[
                styles.row,
                {
                  gap: spacing.sm,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <LoadingIndicator size="small" />
              <LoadingIndicator size="medium" />
              <LoadingIndicator size="large" />
            </View>
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              With Text
            </Label>
            <LoadingIndicator size="medium" text="Loading data..." />
          </View>

          <View style={{ marginBottom: spacing.lg }}>
            <Label
              variant="secondary"
              size="medium"
              weight="medium"
              style={{ marginBottom: spacing.sm }}
            >
              Custom Color
            </Label>
            <LoadingIndicator
              size="medium"
              color={colors.secondary}
              text="Custom color"
            />
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
})
