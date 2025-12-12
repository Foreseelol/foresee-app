/* eslint-disable react-hooks/rules-of-hooks */
import { AppText } from '@/components/app-text'
import LogoAnimation from '@/components/logo-animation'
import { usePrivyAuth } from '@/hooks/use-privy-auth'
import { useUserStore } from '@/stores/user-store'
import { Redirect } from 'expo-router'
import { isNil } from 'lodash'
import React from 'react'
import { View } from 'react-native'

const index = () => {
  const { isReady, signinMessageError } = usePrivyAuth()
  const { userProfile, isFirstConnect } = useUserStore()

  if (userProfile && isNil(userProfile?.referral) && isFirstConnect) {
    return <Redirect href={'/referral-code'} />
  }

  if (userProfile) {
    return <Redirect href={'/(tabs)/feed'} />
  }

  if ((!userProfile && !isReady) || !isNil(signinMessageError)) {
    return <Redirect href={'/sign-in'} />
  }

  return (
    <View
      style={{
        flex: 1,
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}
    >
      <LogoAnimation />
      <AppText>Waiting...</AppText>
    </View>
  )
}

export default index
