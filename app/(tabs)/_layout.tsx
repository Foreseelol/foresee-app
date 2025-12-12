import { AppImage } from '@/components/app-image'
import ConfettiEffects from '@/components/confetti-effects'
import { CampaignIcon, ForeseeIcon, ReferralIcon } from '@/components/icons'
import { usePrivyAuth } from '@/hooks/use-privy-auth'
import { setPrivyMethods } from '@/stores/auth-store'
import { useUserStore } from '@/stores/user-store'
import { appEventEmitter } from '@/utils/eventEmitter'
import { usePrivy } from '@privy-io/expo'
import { Tabs } from 'expo-router'
import React, { useEffect } from 'react'
import { Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import DepositDialog from './profile/components/DepositDialog'

export default function TabLayout() {
  const insets = useSafeAreaInsets()
  const { userProfile, setIsOpenDepositDialog, isOpenDepositDialog } = useUserStore()
  const { logout } = usePrivyAuth()
  const { getAccessToken } = usePrivy()

  useEffect(() => {
    setPrivyMethods(getAccessToken)
  }, [getAccessToken])

  useEffect(() => {
    const handleUnauthorized = async () => {
      await logout()
    }

    appEventEmitter.onUnauthorized(handleUnauthorized)

    return () => {
      appEventEmitter.removeUnauthorizedListener(handleUnauthorized)
    }
  }, [])

  return (
    <>
      <Tabs
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: '#FAFAFC',
          tabBarInactiveTintColor: '#A7A7A8',
          tabBarStyle: {
            backgroundColor: '#000000',
            height: 80 + insets.bottom,
            paddingBottom: insets.bottom,
            zIndex: 10000,
          },
          tabBarItemStyle: {
            paddingVertical: 10,
          },
          tabBarButton: ({
            children,
            onPress,
            onLongPress,
            testID,
            accessibilityLabel,
            accessibilityRole,
            accessibilityState,
            style,
          }) => (
            <Pressable
              onPress={onPress}
              onLongPress={onLongPress}
              testID={testID}
              accessibilityLabel={accessibilityLabel}
              accessibilityRole={accessibilityRole}
              accessibilityState={accessibilityState}
              style={[style, { gap: 6 }]}
              android_ripple={{ color: 'transparent' }}
            >
              {children}
            </Pressable>
          ),
        })}
      >
        <Tabs.Screen name="index" options={{ tabBarItemStyle: { display: 'none' } }} />

        <Tabs.Screen
          name="feed"
          options={{
            title: 'Feed',
            tabBarIcon: ({ color, focused }) => (
              <View
                style={{
                  borderWidth: 1,
                  borderColor: focused ? '#FFFFFF' : 'transparent',
                  borderRadius: 1000,
                }}
              >
                <ForeseeIcon color={color} width={32} height={32} style={{ opacity: focused ? 1 : 0.8 }} />
              </View>
            ),
          }}
        />

        <Tabs.Screen
          name="campaign"
          options={{
            title: 'Campaign',
            tabBarIcon: ({ color }) => <CampaignIcon color={color} width={32} height={32} />,
          }}
        />

        <Tabs.Screen
          name="referral"
          options={{
            title: 'Referral',
            tabBarIcon: ({ color }) => <ReferralIcon color={color} width={32} height={32} />,
          }}
        />

        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, focused }) => (
              <AppImage
                source={`https://unavatar.io/x/${userProfile?.twitterHandle}` || userProfile?.avatarUrl}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 1000,
                  borderWidth: 1,
                  borderColor: focused ? '#FFFFFF' : 'transparent',
                }}
              />
            ),
          }}
        />
      </Tabs>

      <ConfettiEffects />
      <DepositDialog isOpen={isOpenDepositDialog} onClose={() => setIsOpenDepositDialog(false)} />
    </>
  )
}
