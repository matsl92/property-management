import {
  DarkTheme as DefaultDarkTheme,
  DefaultTheme,
} from '@react-navigation/native'

const tintColorLight = '#131c13'
const tintColorDark = '#d5e9f7'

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
  background: '#ffffff',
  backgroundSecondary: '#e3f2fd',
  backgroundTertiary: '#bbdefb',
  text: '#11181C',
  textSecondary: '#21292e',
  textTertiary: '#323b40',
  tint: tintColorLight,
  tabIconSelected: tintColorLight,
  icon: '#11181C',
  iconSecondary: '#21292e',
  tabIconDefault: '#323b40',
  border: '#a1cdf0',
  borderSecondary: '#95c6ed',
  backdrop: 'rgba(17, 28, 17, 0.5)',
  placeholder: '#435159',
  shadow: 'rgba(19, 28, 19, 0.12)',
  notification: '#FF453A',
  card: '#ffffff',
}

type AppColors = typeof lightColors

export const darkColors: AppColors = {
  ...baseColors,
  background: '#051926',
  backgroundSecondary: '#0f2738',
  backgroundTertiary: '#214057',
  text: '#e9f1f7',
  textSecondary: '#d3e4f2',
  textTertiary: '#a9bbc9',
  tint: tintColorDark,
  tabIconSelected: tintColorDark,
  icon: '#e9f1f7',
  iconSecondary: '#d3e4f2',
  tabIconDefault: '#a9bbc9',
  border: '#1A3A4A',
  borderSecondary: '#2A4A5A',
  backdrop: 'rgba(221, 224, 226, 0.75)',
  placeholder: '#5A7A8A',
  shadow: 'rgba(213, 233, 247, 0.08)',
  notification: '#FF453A',
  card: '#051926',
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
