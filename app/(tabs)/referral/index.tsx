import { ComingSoonImage } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppPage } from '@/components/app-page'
import { AppText } from '@/components/app-text'
import CustomAlert from '@/components/CustomAlert'
import { CopyIcon, SolanaIcon } from '@/components/icons'
import { useCustomAlert } from '@/hooks/useCustomAlert'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { useUserStore } from '@/stores/user-store'
import * as Clipboard from 'expo-clipboard'
import { isNil } from 'lodash'
import { useEffect, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import ReferralCode from './components/ReferralCode'

export default function Referral() {
  const analytics = useFirebaseAnalytics()

  const { userProfile } = useUserStore()
  const { alertVisible, alertConfig, hideAlert, showSuccess } = useCustomAlert()

  const [isEnterCode, setIsEnterCode] = useState(false)

  const handleCopyReferral = async () => {
    try {
      analytics.logNavigationButtonAction({ button_name: 'Copy referral' }, 'button_click')
      await Clipboard.setStringAsync(userProfile?.twitterHandle || '')
      showSuccess('Copy success!', `${userProfile?.twitterHandle}`)
    } catch (error) {
      console.error('❌ Failed to copy address:', error)
      Alert.alert('Error', 'Failed to copy address')
    }
  }

  useEffect(() => {
    analytics.logNavigationButtonAction({ screen_name: 'profile' }, 'screen_view')
  }, [])

  if (isEnterCode) {
    return <ReferralCode onDoNotCode={() => setIsEnterCode(false)} onDone={() => setIsEnterCode(false)} />
  }

  return (
    <AppPage>
      <View style={styles.container}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText>Referrals</AppText>

          {isNil(userProfile?.referral) && (
            <Pressable onPress={() => setIsEnterCode(true)}>
              <AppText style={{ fontSize: 12, fontFamily: 'Rubik_500Medium', color: '#A7A7A8' }}>Enter code</AppText>
            </Pressable>
          )}
        </View>

        <View style={{ alignItems: 'center', gap: 10 }}>
          <View style={styles.totalEarnedRow}>
            <AppImage source={ComingSoonImage} style={{ width: 104, height: 84 }} />
          </View>
          <AppText style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#8D8E8F' }}>Total Earning</AppText>
        </View>

        <View style={styles.referralCard}>
          <View style={styles.referralHeader}>
            <SolanaIcon width={15} height={13} color="#FAFAFC" />
            <Text style={styles.referralHeaderText}>{`Seeker Exclusive: Earning 50% of your friends' fees `}</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statContainer}>
              <AppImage source={ComingSoonImage} style={{ width: 54, height: 44 }} />
            </View>

            <View style={styles.statContainer}>
              <AppImage source={ComingSoonImage} style={{ width: 54, height: 44 }} />
            </View>
          </View>
        </View>

        <View style={styles.referralLinkCard}>
          <View style={styles.referralLinkContent}>
            <AppText style={styles.referralLinkLabel}>Your referral link</AppText>
            <AppText style={styles.referralLinkValue}>{userProfile?.twitterHandle}</AppText>
          </View>

          <Pressable onPress={handleCopyReferral}>
            <CopyIcon width={24} height={24} color="#1C46F5" />
          </Pressable>
        </View>
      </View>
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
    </AppPage>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  totalEarnedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalEarnedImage: {
    height: 64,
    width: 170,
  },
  comingSoonBadge: {
    width: 52,
    backgroundColor: '#919191',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    height: 14,
    marginLeft: -20,
    marginTop: 10,
  },
  comingSoonText: {
    fontSize: 6,
    color: '#0F0F0F',
    fontFamily: 'Rubik_400Regular',
  },
  referralCard: {
    backgroundColor: '#0F0F0F',
    borderWidth: 1,
    borderColor: '#424242',
    borderRadius: 8,
  },
  referralHeader: {
    backgroundColor: '#1C46F5',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  referralHeaderText: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#FAFAFC',
    lineHeight: 16,
  },
  statsRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statContainer: {
    position: 'relative',
  },
  earnLastImage: {
    height: 44,
    width: 138,
  },
  friendsReferredImage: {
    height: 44,
    width: 138,
  },
  comingSoonBadgeAbsolute: {
    width: 52,
    backgroundColor: '#919191',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    height: 14,
    position: 'absolute',
    top: 12,
    left: 40,
  },
  comingSoonBadgeAbsolute2: {
    width: 52,
    backgroundColor: '#919191',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    height: 14,
    position: 'absolute',
    top: 12,
    left: 76,
  },
  referralLinkCard: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#424242',
    backgroundColor: '#0F0F0F',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  referralLinkContent: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  referralLinkLabel: {
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    color: '#A7A7A8',
  },
  referralLinkValue: {
    fontSize: 12,
    fontFamily: 'Rubik_600SemiBold',
    color: '#FAFAFC',
  },
})
