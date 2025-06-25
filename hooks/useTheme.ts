import { ExtendedTheme } from '@/theme'
import { useTheme as useReactNavigationTheme } from '@react-navigation/native'

export const useTheme = () => useReactNavigationTheme() as ExtendedTheme
