import { Label } from '@/components/atoms/Label'
import { useTheme } from '@/hooks/useTheme'
import { Link, Stack } from 'expo-router'
import React from 'react'
import { StyleSheet, View } from 'react-native'

export default function NotFoundScreen() {
  const { colors } = useTheme()

  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Label
          variant="primary"
          size="large"
          weight="bold"
          style={styles.title}
        >
          This screen does not exist.
        </Label>
        <Link href="/(tabs)/dashboard" style={styles.link}>
          <Label variant="primary" style={styles.linkText}>
            Go to home screen!
          </Label>
        </Link>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    fontSize: 16,
    textAlign: 'center',
  },
})
