import { LoadingIndicator } from '@/components/atoms/LoadingIndicator'
import { I18nProvider } from '@/contexts/I18nContext'
import { PropertyProvider } from '@/contexts/PropertyContext'
import { UserProvider, useUser } from '@/contexts/UserContext'
import { useAuth } from '@/hooks/useAuth'
import { DarkTheme, LightTheme } from '@/theme'
import { ThemeProvider } from '@react-navigation/native'
import { useFonts } from 'expo-font'
import { Redirect, Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useRef } from 'react'
import { useColorScheme, View } from 'react-native'
import 'react-native-reanimated'

function RootLayoutNav() {
  const { isAuthenticated } = useAuth()
  const { userLoading, authInitializing } = useUser()
  const isPendingRedirectionAfterLogginIn = useRef(true)

  useEffect(() => {
    if (!isAuthenticated) {
      isPendingRedirectionAfterLogginIn.current = true
    }
  }, [isAuthenticated])

  if (authInitializing || userLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <LoadingIndicator size="large" />
      </View>
    )
  }

  if (!isAuthenticated) {
    return <Redirect href="/sign-in" />
  }

  if (isAuthenticated && isPendingRedirectionAfterLogginIn.current) {
    isPendingRedirectionAfterLogginIn.current = false
    return <Redirect href="/(tabs)/dashboard" />
  }

  // After initial redirect, let navigation flow naturally
  return null
}

export default function RootLayout() {
  const colorScheme = useColorScheme()
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  })

  if (!loaded) {
    // Async font loading only occurs in development.
    return null
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : LightTheme}>
      <I18nProvider>
        <UserProvider>
          <PropertyProvider>
            <RootLayoutNav />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="sign-in" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="+not-found" />
            </Stack>
            <StatusBar style="auto" />
          </PropertyProvider>
        </UserProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}
