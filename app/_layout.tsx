import { I18nProvider } from '@/contexts/I18nContext'
import { UserProvider } from '@/contexts/UserContext'
import { useAuth } from '@/hooks/useAuth'
import { DarkTheme, LightTheme } from '@/theme'
import { ThemeProvider } from '@react-navigation/native'
import { useFonts } from 'expo-font'
import { Redirect, Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useColorScheme } from 'react-native'
import 'react-native-reanimated'

function RootLayoutNav() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Redirect href="/(tabs)/dashboard" />
  } else {
    return <Redirect href="/sign-in" />
  }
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
          <RootLayoutNav />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="sign-in" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
        </UserProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}
