import { AppButton } from '@/components/app-button'
import AppDialog from '@/components/app-dialog'
import { AppText } from '@/components/app-text'
import { AppConstant } from '@/constants'
import { useReferralStore } from '@/stores/referral-store'
import { useUserStore } from '@/stores/user-store'
import { formatNumber } from '@/utils/format.utils'
import { isNil } from 'lodash'
import React, { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import ReferralCode from './ReferralCode'

const Cashback = () => {
  const { userProfile } = useUserStore()
  const { rewardReferralStatistic } = useReferralStore()
  const [isOpen, setIsOpen] = useState(false)

  const cashbackRate = useMemo(() => {
    if (!rewardReferralStatistic?.bonusTierRate?.rebateRate) return 0

    return (rewardReferralStatistic?.bonusTierRate?.rebateRate / AppConstant.BASE_RATE) * 100
  }, [rewardReferralStatistic])

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <AppText style={styles.title}>Cashback</AppText>
        <AppText style={styles.description}>{`Earn ${cashbackRate}% cashback from your own trading volume.`}</AppText>

        {isNil(userProfile?.referral) && (
          <AppText style={styles.description}>Enter a referral code to activate cashback.</AppText>
        )}
      </View>

      {!isNil(userProfile?.referral) ? (
        <View style={styles.statsContainer}>
          <View style={styles.statColumn}>
            <AppText style={styles.statLabel}>Volume</AppText>
            <AppText style={styles.statValue}>${formatNumber(rewardReferralStatistic?.totalRebateVolume || 0)}</AppText>
          </View>

          <View style={styles.divider} />

          <View style={styles.statColumn}>
            <AppText style={styles.statLabel}>Cashback</AppText>
            <AppText style={styles.statValue}>${rewardReferralStatistic?.totalRebateReward || 0}</AppText>
          </View>
        </View>
      ) : (
        <AppButton title="Input referral code" onPress={() => setIsOpen(true)} />
      )}

      <AppDialog isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <ReferralCode onDone={() => setIsOpen(false)} onDoNotCode={() => setIsOpen(false)} />
      </AppDialog>
    </View>
  )
}

export default Cashback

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
  statsContainer: {
    borderWidth: 1,
    borderColor: '#FFFFFF24',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statColumn: {
    flexDirection: 'column',
    width: '50%',
    paddingHorizontal: 12,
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
