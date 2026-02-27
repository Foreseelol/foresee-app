/* eslint-disable import/no-named-as-default */
import { AppText } from '@/components/app-text'
import { CopyIcon } from '@/components/icons'
import { AppConstant } from '@/constants'
import { useCustomAlert } from '@/hooks/useCustomAlert'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { useReferralStore } from '@/stores/referral-store'
import { useUserStore } from '@/stores/user-store'
import { convertLargeNumber } from '@/utils/format.utils'
import * as Clipboard from 'expo-clipboard'
import React, { useMemo } from 'react'
import { Alert, Pressable, StyleSheet, View } from 'react-native'

const ReferralInfo = () => {
  const analytics = useFirebaseAnalytics()

  const { userProfile } = useUserStore()
  const { rewardReferralStatistic } = useReferralStore()
  const { showSuccess } = useCustomAlert()

  const referRate = useMemo(() => {
    if (!rewardReferralStatistic?.bonusTierRate?.refRewardRate) return 0

    return (rewardReferralStatistic?.bonusTierRate?.refRewardRate / AppConstant.BASE_RATE) * 100
  }, [rewardReferralStatistic])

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

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <AppText style={styles.title}>Referral</AppText>
        <AppText style={styles.description}>{`Invite friends and earn ${referRate}% from their activity.`}</AppText>
      </View>

      <View style={styles.referralCodeContainer}>
        <AppText style={styles.referralCode}>{userProfile?.twitterHandle}</AppText>
        <Pressable onPress={handleCopyReferral}>
          <CopyIcon width={24} height={24} color="#FAFAFC" />
        </Pressable>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <AppText style={styles.statLabel}>Invites</AppText>
          <AppText style={styles.statValue}>{rewardReferralStatistic?.totalRef || 0}</AppText>
        </View>

        <View style={styles.divider} />

        <View style={styles.statItemCenter}>
          <AppText style={styles.statLabel}>Referral Volume</AppText>
          <AppText style={styles.statValue}>
            ${convertLargeNumber(rewardReferralStatistic?.totalRefVolume || 0)}
          </AppText>
        </View>

        <View style={styles.divider} />

        <View style={styles.statItem}>
          <AppText style={styles.statLabel}>Earnings</AppText>
          <AppText style={styles.statValue}>
            ${convertLargeNumber(rewardReferralStatistic?.totalRefReward || 0)}
          </AppText>
        </View>
      </View>
    </View>
  )
}

export default ReferralInfo

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  headerSection: {
    gap: 4,
  },
  title: {
    fontSize: 14,
    lineHeight: 18,
    color: '#FFFFFF',
    fontFamily: 'Rubik_600SemiBold',
  },
  description: {
    fontSize: 12,
    lineHeight: 18,
    color: '#E6E6E6',
    fontFamily: 'Rubik_400Regular',
  },
  referralCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: '#FFFFFF0D',
    backgroundColor: '#7E7E7E3B',
    borderRadius: 8,
  },
  referralCode: {
    fontSize: 12,
    lineHeight: 18,
    color: '#E6E6E6',
    fontFamily: 'Rubik_400Regular',
  },
  statsContainer: {
    borderWidth: 1,
    borderColor: '#FFFFFF24',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'column',
    width: '30%',
    paddingHorizontal: 12,
  },
  statItemCenter: {
    flexDirection: 'column',
    width: '32%',
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: 12,
    lineHeight: 18,
    color: '#8D8E8F',
    fontFamily: 'Rubik_400Regular',
  },
  statValue: {
    fontSize: 16,
    lineHeight: 28,
    color: '#FFFFFF',
    fontFamily: 'Rubik_600SemiBold',
  },
  divider: {
    width: 1,
    height: 51,
    backgroundColor: '#FFFFFF24',
  },
})
