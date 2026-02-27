import AnimatedGiftBox from '@/components/AnimatedGiftBox'
import { AppImage } from '@/components/app-image'
import ConfettiEffects from '@/components/confetti-effects'
import CustomAlert from '@/components/CustomAlert'
import GetFreeTicketDialog from '@/components/GetFreeTicketDialog'
import IcoComingButton from '@/components/IcoComingButton'
import { CampaignIcon, ForeseeIcon, ReferralIcon } from '@/components/icons'
import { usePrivyAuth } from '@/hooks/use-privy-auth'
import { useCustomAlert } from '@/hooks/useCustomAlert'
import { useRemoteConfigFireBase } from '@/hooks/useRemoteConfigFireBase'
import { campaignService } from '@/services/campaign-service'
import { userService } from '@/services/user-service'
import { setPrivyMethods } from '@/stores/auth-store'
import { useCampaignStore } from '@/stores/campaign-store'
import { useEventStore } from '@/stores/event-store'
import { useUserStore } from '@/stores/user-store'
import { appEventEmitter } from '@/utils/eventEmitter'
import { usePrivy } from '@privy-io/expo'
import { Tabs, usePathname } from 'expo-router'
import { isArray } from 'lodash'
import React, { Fragment, useEffect, useMemo, useRef } from 'react'
import { Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import DepositDialog from './profile/components/DepositDialog'

export default function TabLayout() {
  const insets = useSafeAreaInsets()
  const pathName = usePathname()
  const { logout } = usePrivyAuth()
  const { getAccessToken } = usePrivy()
  const {
    userProfile,
    setIsOpenDepositDialog,
    isOpenDepositDialog,
    isOpenFreeTicketDialog,
    isShowingFreeTicketButton,
    setIsShowingFreeTicketButton,
  } = useUserStore()
  const { giftCampaign } = useCampaignStore()
  const { setMinimumBetAmount } = useEventStore()
  const { alertVisible, alertConfig, hideAlert } = useCustomAlert()
  const { config, loading } = useRemoteConfigFireBase()

  const lastPathNameRef = useRef<string | null>(null)

  const bannerIco = useMemo(() => {
    if (loading) return undefined
    return config?.banner_ico?.value || undefined
  }, [config, loading])

  useEffect(() => {
    setPrivyMethods(getAccessToken)
  }, [getAccessToken])

  useEffect(() => {
    if (loading) return
    const minimumBetRemoteConfig = Number(config?.min_bet_usd?.value || 0)

    if (!minimumBetRemoteConfig || minimumBetRemoteConfig === 0) return

    setMinimumBetAmount(minimumBetRemoteConfig)
  }, [config, loading])

  useEffect(() => {
    const handleUnauthorized = async () => {
      await logout()
    }

    appEventEmitter.onUnauthorized(handleUnauthorized)

    return () => {
      appEventEmitter.removeUnauthorizedListener(handleUnauthorized)
    }
  }, [])

  useEffect(() => {
    const hasPathChanged = lastPathNameRef.current !== pathName

    if (
      hasPathChanged &&
      userProfile?.twitterHandle &&
      (!userProfile.walletAddresses || userProfile.walletAddresses.length === 0)
    ) {
      lastPathNameRef.current = pathName
      userService.fetchCurrentUser(true)
    }
  }, [userProfile, pathName])

  useEffect(() => {
    campaignService.getGiftCampaignService()
    userService.fetchListAssets()
  }, [])

  useEffect(() => {
    setIsShowingFreeTicketButton(isArray(giftCampaign) && giftCampaign?.length > 0)
  }, [giftCampaign, setIsShowingFreeTicketButton])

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
            title: 'Reward',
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
      <GetFreeTicketDialog />

      <CustomAlert
        visible={alertVisible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={hideAlert}
        onConfirm={alertConfig.onConfirm}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        showCancel={alertConfig.showCancel}
      />

      {isShowingFreeTicketButton && !isOpenFreeTicketDialog ? <AnimatedGiftBox /> : <Fragment />}

      {bannerIco ? <IcoComingButton bannerIco={bannerIco} /> : <Fragment />}
    </>
  )
}
