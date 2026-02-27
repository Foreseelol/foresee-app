import { KolBgImage, StatisticBgImage, StatisticVipBgImage } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { FilledInformationIcon } from '@/components/icons'
import { useReferralStore } from '@/stores/referral-store'
import { convertLargeNumber } from '@/utils/format.utils'
import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import ClaimSuccessDialog from './ClaimSuccessDialog'
import LevelUpDialog from './LevelUpDialog'
import ReferralRulesDialog from './RulesDialog'

const Statistic = () => {
  const translateY = useRef(new Animated.Value(0)).current
  const { rewardReferralStatistic } = useReferralStore()

  const [isOpen, setIsOpen] = useState(false)
  const [isOpenLevelUp, setIsOpenLevelUp] = useState(false)
  const [isOpenComing, setIsOpenComing] = useState(false)
  const [isOpenSuccessDialog, setIsOpenSuccessDialog] = useState(false)

  const isKol = useMemo(() => {
    return (
      (rewardReferralStatistic?.bonusTierRate?.kolRebateRate ?? 0) > 0 ||
      (rewardReferralStatistic?.bonusTierRate?.kolRefRewardRate ?? 0) > 0
    )
  }, [rewardReferralStatistic])

  const handleLevelUp = () => {
    if (Number(rewardReferralStatistic?.bonusTierRate?.tierLevel) <= 5) {
      setIsOpenLevelUp(true)
    } else {
      setIsOpenComing(true)
    }
  }

  useEffect(() => {
    if (isOpenComing) {
      Animated.timing(translateY, {
        toValue: -25,
        duration: 300,
        useNativeDriver: true,
      }).start()

      setTimeout(() => {
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          setIsOpenComing(false)
        })
      }, 2000)
    }
  }, [isOpenComing])

  return (
    <>
      <View>
        <View
          style={[styles.container, { borderColor: isKol ? '#FFD000' : '#FFFFFF', position: 'relative', zIndex: 10 }]}
        >
          <AppImage
            source={isKol ? StatisticVipBgImage : StatisticBgImage}
            style={StyleSheet.absoluteFillObject}
            contentFit="fill"
          />

          <View style={styles.earningsSection}>
            <View style={styles.titleRow}>
              <AppText style={styles.titleText}>Total Earnings</AppText>
              <Pressable onPress={() => setIsOpen(true)}>
                <FilledInformationIcon color="#8D8E8F" width={14} height={14} />
              </Pressable>
            </View>

            <AppText style={styles.earningsAmount}>
              $
              {convertLargeNumber(
                (rewardReferralStatistic?.totalRefReward || 0) + (rewardReferralStatistic?.totalRebateReward || 0),
              )}
            </AppText>

            <AppText style={styles.claimableAmount}>Available to claim: $0.00</AppText>
          </View>

          <View style={styles.levelSection}>
            <AppImage source={rewardReferralStatistic?.bonusTierRate?.tierUrl} style={styles.levelImage} />
            <Pressable style={styles.levelUpButton} onPress={handleLevelUp}>
              <AppText style={styles.levelBadge}>Level Up</AppText>

              <Animated.View
                style={[
                  styles.comingSoonContainer,
                  {
                    transform: [{ translateY }],
                  },
                ]}
              >
                <AppText style={styles.comingSoon}>Coming Soon</AppText>
              </Animated.View>
            </Pressable>
          </View>
        </View>

        {isKol ? (
          <View style={styles.vipBadge}>
            <AppImage source={KolBgImage} style={StyleSheet.absoluteFillObject} contentFit="fill" />
            <AppText style={styles.vipText}>Affiliated</AppText>
          </View>
        ) : (
          <Fragment />
        )}

        {isKol && (
          <AppText
            style={{
              width: '100%',
              backgroundColor: '#FFD000',
              color: '#7D610F',
              fontSize: 12,
              lineHeight: 16,
              fontFamily: 'Rubik_500Medium',
              paddingHorizontal: 17,
              paddingBottom: 8,
              paddingTop: 24,
              marginTop: -16,
              borderBottomLeftRadius: 16,
              borderBottomRightRadius: 16,
            }}
          >
            Affiliated accounts earn extra +10% referral rewards and +5% cashback.
          </AppText>
        )}
      </View>
      <ReferralRulesDialog isOpen={isOpen} onClose={() => setIsOpen(false)} />

      <LevelUpDialog
        isOpen={isOpenLevelUp}
        onClose={() => setIsOpenLevelUp(false)}
        onClaimSuccess={() => setIsOpenSuccessDialog(true)}
      />

      <ClaimSuccessDialog isOpen={isOpenSuccessDialog} onClose={() => setIsOpenSuccessDialog(false)} />
    </>
  )
}

export default Statistic

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
  },
  earningsSection: {
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  titleText: {
    fontSize: 12,
    color: '#8D8E8F',
    fontFamily: 'Rubik_500Medium',
  },
  infoButton: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  earningsAmount: {
    color: '#5B5B5C',
    fontSize: 40,
    fontFamily: 'Rubik_600SemiBold',
    lineHeight: 48,
  },
  claimableAmount: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    backgroundColor: '#ABABAB99',
    borderRadius: 6,
    fontSize: 12,
    fontFamily: 'Rubik_600SemiBold',
    color: '#747475',
  },
  levelSection: {
    alignItems: 'center',
  },
  levelImage: {
    width: 84,
    height: 84,
  },
  levelUpButton: {
    position: 'relative',
  },
  levelBadge: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
    backgroundColor: '#DDEA1D',
    color: '#5B5B5C',
    fontSize: 12,
    fontFamily: 'Rubik_600SemiBold',
    lineHeight: 16,
  },
  comingSoonContainer: {
    position: 'absolute',
    top: 0,
    right: 4,
    zIndex: -1,
  },
  comingSoon: {
    paddingVertical: 4,
    paddingHorizontal: 6,
    backgroundColor: '#7E7E7E',
    fontSize: 11,
    lineHeight: 12,
    borderRadius: 4,
    color: '#FFFFFF',
  },
  vipBadge: {
    paddingVertical: 3,
    paddingHorizontal: 20,
    position: 'absolute',
    top: 0,
    right: 20,
    zIndex: 11,
  },
  vipText: {
    fontSize: 10,
    fontFamily: 'Rubik_600SemiBold',
    lineHeight: 7,
    color: '#FFFFFF',
  },
})
