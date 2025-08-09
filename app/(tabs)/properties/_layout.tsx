import { Stack } from 'expo-router'

export default function PropertiesLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* The [propertyId] layout is handled in the PropertyDetailsPage */}
    </Stack>
  )
}
