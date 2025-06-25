import {
  DarkTheme as DefaultDarkTheme,
  DefaultTheme,
} from '@react-navigation/native'

const tintColorLight = '#0a7ea4'
const tintColorDark = '#fff'

const baseColors = {
  primary: '#5D5FEF',
  secondary: '#8BD8BD',
  success: '#22BB33',
  warning: '#F0AD4E',
  error: '#BB2124',
  info: '#3A9EC2',
}

const lightColors = {
  ...baseColors,
  text: '#11181C',
  textSecondary: '#6C757D',
  textTertiary: '#909599',
  background: '#fff',
  backgroundSecondary: '#F8F9FA',
  backgroundTertiary: '#F1F3F5',
  tint: tintColorLight,
  icon: '#687076',
  iconSecondary: '#909599',
  tabIconDefault: '#687076',
  tabIconSelected: tintColorLight,
  card: '#fff',
  cardSecondary: '#FAFAFA',
  border: '#E9ECEF',
  borderLight: '#F1F3F5',
  notification: '#FF3B30',
  backdrop: 'rgba(0, 0, 0, 0.5)',
  placeholder: '#ADB5BD',
  shadow: 'rgba(0, 0, 0, 0.1)',
}

type AppColors = typeof lightColors

export const darkColors: AppColors = {
  ...baseColors,
  text: '#ECEDEE',
  textSecondary: '#ADB5BD',
  textTertiary: '#888E94',
  background: '#000',
  backgroundSecondary: '#121212',
  backgroundTertiary: '#1E1E1E',
  tint: tintColorDark,
  icon: '#9BA1A6',
  iconSecondary: '#767C82',
  tabIconDefault: '#9BA1A6',
  tabIconSelected: tintColorDark,
  card: '#2a2f38',
  cardSecondary: '#343A40',
  border: '#2A2A2A',
  borderLight: '#3A3A3A',
  notification: '#FF453A',
  backdrop: 'rgba(0, 0, 0, 0.7)',
  placeholder: '#666666',
  shadow: 'rgba(255, 255, 255, 0.05)',
}

const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
}

const borderRadius = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 9999,
}

export type ExtendedTheme = {
  dark: boolean
  colors: AppColors
  spacing: typeof spacing
  borderRadius: typeof borderRadius
  fonts: typeof DefaultTheme.fonts
}

export const LightTheme: ExtendedTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    ...lightColors,
  },
  spacing,
  borderRadius,
  dark: false,
  fonts: DefaultTheme.fonts,
}

export const DarkTheme: ExtendedTheme = {
  ...DefaultDarkTheme,
  colors: {
    ...DefaultDarkTheme.colors,
    ...darkColors,
  },
  spacing,
  borderRadius,
  dark: true,
  fonts: DefaultTheme.fonts,
}
