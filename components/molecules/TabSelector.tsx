import { Label } from '@/components/atoms/Label'
import { useTheme } from '@/hooks/useTheme'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

export interface Tab<T = string> {
  key: T
  title: string
}

interface TabSelectorProps<T = string> {
  tabs: Tab<T>[]
  activeTab: T
  onTabChange: (tab: T) => void
  containerStyle?: object
}

export const TabSelector = <T extends string>({
  tabs,
  activeTab,
  onTabChange,
  containerStyle,
}: TabSelectorProps<T>) => {
  const { colors, spacing, borderRadius } = useTheme()

  const renderTabButton = (tab: Tab<T>, index: number) => (
    <TouchableOpacity
      key={tab.key}
      style={[
        styles.tabButton,
        {
          backgroundColor:
            activeTab === tab.key
              ? colors.background
              : colors.backgroundSecondary,
          borderRadius: borderRadius.md,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          marginRight: index < tabs.length - 1 ? spacing.sm : 0,
        },
      ]}
      onPress={() => onTabChange(tab.key)}
    >
      <Label
        variant="primary"
        size="medium"
        weight="medium"
        style={{
          color: activeTab === tab.key ? colors.primary : colors.text,
        }}
      >
        {tab.title}
      </Label>
    </TouchableOpacity>
  )

  return (
    <View
      style={[
        styles.container,
        {
          borderRadius: borderRadius.lg,
          padding: spacing.xs,
          backgroundColor: 'rgba(0,0,0,0.05)',
        },
        containerStyle,
      ]}
    >
      {tabs.map((tab, index) => renderTabButton(tab, index))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
})
