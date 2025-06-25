import { Link, Stack } from 'expo-router'
import React from 'react'
import { StyleSheet, Text } from 'react-native'

import { ThemedView } from '@/components/ThemedView'
import { useTheme } from '@/hooks/useTheme'

export default function NotFoundScreen() {
  const { colors } = useTheme()

  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <ThemedView style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>
          This screen does not exist.
        </Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Go to home screen!</Text>
        </Link>
      </ThemedView>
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
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 32,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    lineHeight: 30,
    fontSize: 16,
    color: '#0a7ea4',
  },
})
