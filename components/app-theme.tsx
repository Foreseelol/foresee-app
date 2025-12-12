import { DarkTheme as AppThemeDark, DefaultTheme as AppThemeLight, ThemeProvider } from '@react-navigation/native'
import { PropsWithChildren } from 'react'
import { useColorScheme } from 'react-native'

// Custom dark theme với Rubik font
const CustomDarkTheme = {
  ...AppThemeDark,
  colors: {
    ...AppThemeDark.colors,
    background: '#000000',
    card: '#1c1c1c',
    text: '#FFFFFF',
    border: '#333333',
    primary: '#0a7ea4',
  },
  fonts: {
    regular: {
      fontFamily: 'Rubik_400Regular',
      fontWeight: '400' as const,
    },
    medium: {
      fontFamily: 'Rubik_500Medium',
      fontWeight: '500' as const,
    },
    bold: {
      fontFamily: 'Rubik_700Bold',
      fontWeight: '700' as const,
    },
    heavy: {
      fontFamily: 'Rubik_700Bold',
      fontWeight: '700' as const,
    },
  },
}

const CustomLightTheme = {
  ...AppThemeLight,
  fonts: {
    regular: {
      fontFamily: 'Rubik_400Regular',
      fontWeight: '400' as const,
    },
    medium: {
      fontFamily: 'Rubik_500Medium',
      fontWeight: '500' as const,
    },
    bold: {
      fontFamily: 'Rubik_700Bold',
      fontWeight: '700' as const,
    },
    heavy: {
      fontFamily: 'Rubik_700Bold',
      fontWeight: '700' as const,
    },
  },
}

export function useAppTheme() {
  const colorScheme = useColorScheme()
  // Force dark theme
  const isDark = true // Đổi thành colorScheme === 'dark' nếu muốn theo system
  const theme = isDark ? CustomDarkTheme : CustomLightTheme

  return {
    colorScheme: 'dark' as const,
    isDark,
    theme,
  }
}

export function AppTheme({ children }: PropsWithChildren) {
  const { theme } = useAppTheme()

  return <ThemeProvider value={theme}>{children}</ThemeProvider>
}
