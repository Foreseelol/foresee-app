import { ForeseeLogo, TickCircleImage } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import AppInput from '@/components/app-input'
import { AppText } from '@/components/app-text'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { userService } from '@/services/user-service'
import { SubmitReferenceInterface, useUserStore } from '@/stores/user-store'
import React, { FC, Fragment, useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

const ReferralCode: FC<ReferralCodeProps> = ({ onDoNotCode, onDone }) => {
  const analytics = useFirebaseAnalytics()
  const { userProfile } = useUserStore()

  const [referralCode, setReferralCode] = useState('')
  const [submitRefer, setSubmitRefer] = useState<SubmitReferenceInterface | undefined>(undefined)
  const [messageError, setMessageErorr] = useState('')

  const handleSubmitReferral = async () => {
    try {
      if (!referralCode) return
      analytics.logReferralAction({ ref_code: referralCode }, 'add_ref_initiated')
      const res = await userService.postSubmitReference(referralCode)

      if (res) {
        analytics.logReferralAction({ ref_code: referralCode, success: true }, 'add_ref_success')
        await userService.fetchCurrentUser(true)
        setSubmitRefer(res)
      }
    } catch (error: any) {
      console.log('error', error)
      analytics.logReferralAction(
        { ref_code: referralCode, success: false, error_message: error.message },
        'add_ref_failure',
      )
      setMessageErorr(error.message)
    }
  }

  useEffect(() => {
    if (userProfile?.twitterHandle === referralCode) {
      setMessageErorr('Invalid referral code')
      return
    }
    setMessageErorr('')
  }, [referralCode, userProfile])

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 120,
        paddingBottom: 60,
        paddingHorizontal: 20,
        width: '100%',
        alignContent: 'center',
      }}
    >
      {submitRefer ? (
        <>
          <View style={{ alignItems: 'center', gap: 12 }}>
            <AppImage source={TickCircleImage} style={styles.logo} />
            <AppText style={{ fontSize: 18, color: '#71DB20' }}>Successful</AppText>
          </View>

          <View style={{ flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <AppText style={{ fontSize: 14, fontFamily: 'Rubik_400Regular', color: '#C0C0C2' }}>
              You’re referred by
            </AppText>
            <AppImage
              source={`https://unavatar.io/x/${submitRefer?.twitterHandle}` || submitRefer?.avatarUrl}
              style={{ width: 70, height: 70, borderRadius: 1000 }}
            />
            <AppText style={{ fontSize: 20, color: '#FFFFFF' }}>{submitRefer?.displayName}</AppText>
          </View>

          <AppButton title="Done" onPress={onDone} />
        </>
      ) : (
        <>
          <View style={{ alignItems: 'center', gap: 8 }}>
            <AppImage source={ForeseeLogo} style={styles.logo} />
            <AppText style={{ fontSize: 24 }}>Referral Code</AppText>
            <AppText style={{ color: '#C0C0C2', fontSize: 14, fontFamily: 'Rubik_400Regular' }}>
              Got a referral code from a friend? Enter it here
            </AppText>
          </View>

          <View style={{ gap: 10, width: '100%' }}>
            {messageError ? (
              <AppText style={{ fontSize: 14, fontFamily: 'Rubik_400Regular', lineHeight: 18, color: '#C71414' }}>
                {messageError}
              </AppText>
            ) : (
              <Fragment />
            )}
            <AppInput
              placeholder="Input referral code"
              style={{ width: '100%' }}
              wrapperStyle={{ width: '100%' }}
              onChangeText={(value) => setReferralCode(value)}
            />
          </View>

          <View style={{ width: '100%', alignItems: 'center', gap: 12 }}>
            <AppButton
              title="Continue"
              onPress={handleSubmitReferral}
              disabled={!referralCode || referralCode === userProfile?.twitterHandle}
            />

            <Pressable onPress={onDoNotCode}>
              <AppText style={{ color: '#C0C0C2', fontSize: 12, lineHeight: 20, fontFamily: 'Rubik_400Regular' }}>
                I don’t have a code
              </AppText>
            </Pressable>
          </View>
        </>
      )}
    </View>
  )
}

export default ReferralCode

interface ReferralCodeProps {
  onDoNotCode: () => void
  onDone: () => void
}

const styles = StyleSheet.create({
  logo: {
    width: 56,
    height: 56,
  },
})
