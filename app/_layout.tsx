import { AppProviders } from '@/components/app-providers'
import { AppSplashController } from '@/components/app-splash-controller'
import { AppText } from '@/components/app-text'
import { PrivyProviderWrapper } from '@/components/auth/privy-provider'
import LogoAnimation from '@/components/logo-animation'
import { NotificationManager } from '@/components/notifications'
import { useTrackLocations } from '@/hooks/use-track-locations'
import { useRemoteConfigFireBase } from '@/hooks/useRemoteConfigFireBase'
import { Rubik_400Regular, Rubik_500Medium, Rubik_600SemiBold, Rubik_700Bold, useFonts } from '@expo-google-fonts/rubik'
import { PrivyElements } from '@privy-io/expo/ui'
import '@react-native-firebase/app'
import { PortalHost } from '@rn-primitives/portal'
import { Stack, useRouter } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useCallback, useEffect } from 'react'
import { View } from 'react-native'
import 'react-native-reanimated'

export default function RootLayout() {
  const router = useRouter()

  // Use this hook to track the locations for analytics or debugging.
  // Delete if you don't need it.
  useTrackLocations((pathname, params) => {
    console.log(`Track ${pathname}`, { params })
  })
  const [fontsLoaded] = useFonts({
    Rubik_400Regular,
    Rubik_500Medium,
    Rubik_600SemiBold,
    Rubik_700Bold,
  })

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync()
    }
  }, [fontsLoaded])

  // Handle notification navigation
  const handleNotificationNavigation = useCallback(
    (path: string) => {
      try {
        // Since Expo Router requires specific route types, we'll handle this manually
        // For now, just navigate to the main screens that exist
        if (path.includes('/(drawer)/(tabs)')) {
          router.push('/(drawer)/(tabs)' as any)
        } else if (path.includes('/(drawer)/change-wallet')) {
          router.push('/(drawer)/change-wallet' as any)
        } else {
          // Default to main screen
          router.push('/(drawer)/(tabs)' as any)
        }
      } catch (error) {
        console.error('❌ Navigation error:', error)
        // Fallback to main screen
        router.push('/(drawer)/(tabs)' as any)
      }
    },
    [router],
  )

  if (!fontsLoaded) {
    return null
  }

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <PrivyProviderWrapper>
        <AppProviders>
          <NotificationManager onNavigate={handleNotificationNavigation}>
            <AppSplashController />
            <RootNavigator />
            <StatusBar style="auto" />
          </NotificationManager>
        </AppProviders>
        <PrivyElements />
      </PrivyProviderWrapper>
      <PortalHost />
    </View>
  )
}

function RootNavigator() {
  const { config, loading } = useRemoteConfigFireBase()
  const router = useRouter()

  const isMaintenance = config.is_maintenance?.asBoolean() ?? false

  useEffect(() => {
    if (isMaintenance) {
      router.replace('/maintenance')
    }
  }, [isMaintenance, router])

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <LogoAnimation />
        <AppText>Waiting...</AppText>
      </View>
    )
  }

  return (
    <Stack screenOptions={{ headerShown: false }} initialRouteName={'sign-in'}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="referral-code" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="+not-found" />
    </Stack>
  )
}
