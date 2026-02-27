import { AppText } from '@/components/app-text'
import { useReferralStore } from '@/stores/referral-store'
import { formatNumber } from '@/utils/format.utils'
import React from 'react'
import { Platform, StyleSheet, View } from 'react-native'

const CurrentRank = () => {
  const { rewardReferralCampaign } = useReferralStore()

  return (
    <View style={styles.shadowWrapper}>
      <View style={styles.container}>
        <View style={styles.rankSection}>
          <AppText style={styles.label}>Your Rank</AppText>
          <AppText style={styles.rankNumber}>#{rewardReferralCampaign?.userContext?.rank || '-'}</AppText>
        </View>
        <AppText style={styles.pointsText}>{rewardReferralCampaign?.userContext?.totalRef || 0}</AppText>
        <AppText style={styles.amountText}>
          ${formatNumber(rewardReferralCampaign?.userContext?.totalVolume || 0)}
        </AppText>
        <View style={styles.indicator} />
      </View>
    </View>
  )
}

export default CurrentRank

const styles = StyleSheet.create({
  shadowWrapper: {
    borderRadius: 8,
    backgroundColor: 'transparent',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
      },
      android: {
        elevation: 8,
        backgroundColor: '#FFFFFF1A',
      },
    }),
  },
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Platform.OS === 'android' ? 'transparent' : '#FFFFFF1A',
    borderRadius: 8,
    position: 'relative',
    height: 55,
  },
  rankSection: {
    gap: 6,
    width: '60%',
  },
  label: {
    fontSize: 12,
    color: '#8D8E8F',
    fontFamily: 'Rubik_400Regular',
    lineHeight: 12,
  },
  rankNumber: {
    color: '#D2FF52',
    fontFamily: 'Rubik_500Medium',
    fontSize: 14,
    lineHeight: 14,
  },
  pointsText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontFamily: 'Rubik_400Regular',
    lineHeight: 20,
    width: '24%',
  },
  amountText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontFamily: 'Rubik_400Regular',
    lineHeight: 20,
  },
  indicator: {
    width: 5,
    height: 30,
    backgroundColor: '#D2FF52',
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    position: 'absolute',
    top: 13,
    left: 0,
  },
})
