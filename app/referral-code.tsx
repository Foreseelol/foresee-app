import { router } from 'expo-router'
import React from 'react'
import ReferralCode from './(tabs)/referral/components/ReferralCode'
import { storageHelper } from './utils/storage'

const referralCode = () => {
  return (
    <ReferralCode
      onDone={async () => {
        await storageHelper.clearFirstSignIn()
        router.replace('/(tabs)/feed')
      }}
      onDoNotCode={async () => {
        await storageHelper.clearFirstSignIn()
        router.replace('/(tabs)/feed')
      }}
    />
  )
}

export default referralCode
