import { CongratulationsImage, ForeseeLogo, ReferInputImage } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { apiClient } from '@/services/api-client'
import { userService } from '@/services/user-service'
import { SubmitReferenceInterface, useUserStore } from '@/stores/user-store'
import React, { FC, Fragment, useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

const ReferralCode: FC<ReferralCodeProps> = ({ onDoNotCode, onDone }) => {
  const analytics = useFirebaseAnalytics()
  const { userProfile, setUserProfile } = useUserStore()

  const [referralCode, setReferralCode] = useState('')
  const [submitRefer, setSubmitRefer] = useState<SubmitReferenceInterface | undefined>(undefined)
  const [messageError, setMessageErorr] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const handleSubmitReferral = async () => {
    try {
      if (!referralCode) return
      analytics.logReferralAction({ ref_code: referralCode }, 'add_ref_initiated')
      const res = await userService.postSubmitReference(referralCode)

      if (res?.messageError) {
        setMessageErorr(res?.messageError)

        return
      } else {
        analytics.logReferralAction({ ref_code: referralCode, success: true }, 'add_ref_success')
        setSubmitRefer(res?.data)
        const profile = await apiClient.getCurrentUser()

        if (profile.statusCode === 200) {
          setUserProfile(profile.data)
        }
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
    <View style={styles.container}>
      {submitRefer ? (
        <>
          <View style={styles.congratsHeader}>
            <AppImage source={CongratulationsImage} style={styles.congratsImage} />
            <AppText style={styles.congratsTitle}>Congratulations</AppText>
          </View>

          <View style={styles.referredBySection}>
            <AppText style={styles.referredByLabel}>{`You're referred by`}</AppText>
            <AppImage
              source={`https://unavatar.io/x/${submitRefer?.twitterHandle}` || submitRefer?.avatarUrl}
              style={styles.referrerAvatar}
            />
            <AppText style={styles.referrerName}>{submitRefer?.displayName}</AppText>
          </View>

          <AppButton title="Done" onPress={onDone} />
        </>
      ) : (
        <>
          <View style={styles.header}>
            <AppImage source={ForeseeLogo} style={styles.logo} />
            <AppText style={styles.title}>Referral Code</AppText>
            <AppText style={styles.subtitle}>Got a referral code from a friend? Enter it here</AppText>
          </View>

          <AppImage source={ReferInputImage} style={styles.referInputImage} />

          <View style={styles.inputSection}>
            <View style={[styles.inputContainer, messageError && styles.inputContainerError]}>
              <AppText style={styles.inputLabel}>Referral code:</AppText>

              <View style={styles.textInputWrapper}>
                <TextInput
                  value={referralCode}
                  onChangeText={setReferralCode}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  style={[styles.textInput, messageError && styles.textInputError]}
                />

                {!referralCode && !isFocused && <Text style={styles.placeholder}>Input referral code</Text>}
              </View>
            </View>

            {messageError ? <AppText style={styles.errorText}>{messageError}</AppText> : <Fragment />}
          </View>

          <View style={styles.buttonSection}>
            <AppButton
              title="Continue"
              onPress={handleSubmitReferral}
              disabled={!referralCode || referralCode === userProfile?.twitterHandle}
            />

            <Pressable onPress={onDoNotCode} style={styles.noCodeButton}>
              <AppText style={styles.noCodeButtonText}>{"I don't have a code"}</AppText>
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
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 20,
    paddingHorizontal: 20,
    width: '100%',
    alignContent: 'center',
    gap: 30,
  },
  // Success state styles
  congratsHeader: {
    alignItems: 'center',
    gap: 12,
  },
  congratsImage: {
    width: 111,
    height: 93,
  },
  congratsTitle: {
    fontSize: 18,
  },
  referredBySection: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
  },
  referredByLabel: {
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    color: '#C0C0C2',
  },
  referrerAvatar: {
    width: 70,
    height: 70,
    borderRadius: 1000,
  },
  referrerName: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  // Initial state styles
  header: {
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 56,
    height: 56,
  },
  title: {
    fontSize: 24,
  },
  subtitle: {
    color: '#C0C0C2',
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
  },
  referInputImage: {
    width: 157,
    height: 143,
  },
  inputSection: {
    gap: 10,
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#D4D4D4',
    justifyContent: 'space-between',
    borderRadius: 8,
    height: 46,
    gap: 16,
  },
  inputContainerError: {
    borderColor: '#C71414',
  },
  inputLabel: {
    fontSize: 12,
    lineHeight: 18,
    color: '#A3A3A3',
    fontFamily: 'Rubik_400Regular',
  },
  textInputWrapper: {
    position: 'relative',
    flex: 1,
  },
  textInput: {
    textAlign: 'right',
    padding: 0,
    fontSize: 14,
    lineHeight: 18,
    fontFamily: 'Rubik_600SemiBold',
    minWidth: 150,
    color: '#FFFFFF',
    width: '100%',
  },
  textInputError: {
    color: '#C71414',
  },
  placeholder: {
    position: 'absolute',
    right: 0,
    fontSize: 14,
    color: '#A3A3A3',
    fontFamily: 'Rubik_400Regular',
    fontStyle: 'italic',
    zIndex: -1,
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 18,
    color: '#C71414',
  },
  buttonSection: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 20,
  },
  noCodeButton: {
    backgroundColor: '#282829',
    width: '100%',
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    borderRadius: 12,
  },
  noCodeButtonText: {
    color: '#C0C0C2',
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Rubik_400Regular',
  },
})
