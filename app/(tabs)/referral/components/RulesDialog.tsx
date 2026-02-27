import AppDialog from '@/components/app-dialog'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { useReferralStore } from '@/stores/referral-store'
import { formatNumber } from '@/utils/format.utils'
import { LinearGradient } from 'expo-linear-gradient'
import React, { FC } from 'react'
import { StyleSheet, View } from 'react-native'

interface RulesDialogProps {
  isOpen: boolean
  onClose: () => void
}

const ReferralRulesDialog: FC<RulesDialogProps> = ({ isOpen, onClose }) => {
  const { rewardReferralStatistic, rewardTiers } = useReferralStore()

  return (
    <AppDialog isOpen={isOpen} onClose={onClose}>
      <View style={styles.container}>
        <AppText style={styles.labelText}>Reward Levels</AppText>

        <View style={styles.tierInfoContainer}>
          <AppImage source={rewardReferralStatistic?.bonusTierRate?.tierUrl} style={styles.tierImage} />
          <AppText style={styles.currentLevelText}>
            {`You're currently at Level ${rewardReferralStatistic?.bonusTierRate?.tierLevel}`}
          </AppText>
          <AppText style={styles.holdMoreText}>Hold more $SEE to unlock higher levels</AppText>
        </View>

        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <AppText style={styles.headerLevel}>Level</AppText>
            <AppText style={styles.headerRequired}>$SEE Required </AppText>

            <AppText style={styles.headerVolRequired}>Required vol</AppText>

            <AppText style={styles.headerFee}>Referral fee</AppText>
            <AppText style={styles.headerCashback}>Cashback</AppText>
          </View>

          {rewardTiers?.map((item) => {
            const isCurrentLevel = String(rewardReferralStatistic?.bonusTierRate?.tierLevel) === item.level

            return (
              <View key={item.level} style={styles.tableRowWrapper}>
                {isCurrentLevel && (
                  <LinearGradient
                    colors={['rgba(210, 255, 82, 0.06)', 'rgba(210, 255, 82, 0)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientBackground}
                  />
                )}

                <View style={styles.tableRow}>
                  <AppText style={[styles.cellLevel, { color: isCurrentLevel ? '#FFD000' : '#999999' }]}>
                    {item.level}
                  </AppText>
                  <AppText style={[styles.cellRequired, { color: isCurrentLevel ? '#FFD000' : '#999999' }]}>
                    {formatNumber(item.holdingRequired)}
                  </AppText>
                  <AppText style={[styles.cellRequired, { color: isCurrentLevel ? '#FFD000' : '#999999' }]}>
                    {formatNumber(item.volumeRequired)}
                  </AppText>
                  <AppText style={[styles.cellFee, { color: isCurrentLevel ? '#FFD000' : '#999999' }]}>
                    {formatNumber(item.refRewardRate, 4)}%
                  </AppText>
                  <AppText style={[styles.cellCashback, { color: isCurrentLevel ? '#FFD000' : '#999999' }]}>
                    {formatNumber(item.rebateRate, 4)}%
                  </AppText>

                  {isCurrentLevel && <View style={styles.activeIndicator} />}
                </View>
              </View>
            )
          })}
        </View>
      </View>
    </AppDialog>
  )
}

export default ReferralRulesDialog

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 18,
  },
  labelText: {
    lineHeight: 28,
    fontSize: 20,
    fontFamily: 'Rubik_600SemiBold',
  },
  tierInfoContainer: {
    alignItems: 'center',
    gap: 4,
  },
  tierImage: {
    width: 130,
    height: 130,
  },
  currentLevelText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#FFD000',
  },
  holdMoreText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#8D8E8F',
    fontFamily: 'Rubik_400Regular',
  },
  tableContainer: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFFFFF1A',
    backgroundColor: '#0A0F0A',
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#AEAEAE33',
  },
  headerLevel: {
    width: '16%',
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 14,
    textAlign: 'center',
    paddingHorizontal: 6,
  },
  headerRequired: {
    width: '21%',
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 14,
    paddingHorizontal: 6,
    textAlign: 'center',
  },
  headerVolRequired: {
    width: '21%',
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 14,
    paddingHorizontal: 6,
    textAlign: 'center',
  },
  headerFee: {
    width: '21%',
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 14,
    paddingHorizontal: 6,
    textAlign: 'center',
  },
  headerCashback: {
    width: '21%',
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 14,
    paddingHorizontal: 6,
  },
  tableRowWrapper: {
    position: 'relative',
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderColor: '#FFFFFF1A',
    position: 'relative',
    zIndex: 1,
  },
  cellLevel: {
    width: '16%',
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 32,
    textAlign: 'center',
    paddingHorizontal: 6,
  },
  cellRequired: {
    width: '21%',
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 14,
    paddingHorizontal: 6,
    textAlign: 'center',
  },
  cellVolRequired: {
    width: '21%',
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 14,
    paddingHorizontal: 6,
    textAlign: 'center',
  },
  cellFee: {
    width: '21%',
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 14,
    paddingHorizontal: 6,
    textAlign: 'center',
  },
  cellCashback: {
    width: '21%',
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 14,
    paddingHorizontal: 6,
    textAlign: 'center',
  },
  activeIndicator: {
    backgroundColor: '#FFD000',
    height: 30,
    width: 6,
    position: 'absolute',
    left: 0,
    top: 8,
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
  },
})
