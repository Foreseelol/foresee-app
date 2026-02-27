import { BackgroundLevelImage } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import AppDialog from '@/components/app-dialog'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { FileIcon, FilledInformationIcon, LightningIcon } from '@/components/icons'
import SpinningRefreshIcon from '@/components/spinning-refresh-icon'
import TransactionError from '@/components/TransactionError'
import { useUserData } from '@/hooks/use-user-data'
import { SupportedTokenEnum } from '@/models/common.model'
import { referralService } from '@/services/referral-service'
import { useReferralStore } from '@/stores/referral-store'
import { useUserStore } from '@/stores/user-store'
import { wait } from '@/utils/common.utils'
import { formatNumber } from '@/utils/format.utils'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import React, { FC, Fragment, useEffect, useMemo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

interface LevelUpDialogProps {
  isOpen: boolean
  onClose: () => void
  onClaimSuccess: () => void
}

const LevelUpDialog: FC<LevelUpDialogProps> = ({ isOpen, onClose, onClaimSuccess }) => {
  const router = useRouter()
  const { rewardTiers, rewardReferralStatistic } = useReferralStore()
  const { refreshWalletBalancesData } = useUserData()
  const { setIsOpenSwapDialog, setIsOpenDepositDialog, walletBalances } = useUserStore()

  const [claiming, setClaiming] = useState(false)
  const [messageError, setMessageError] = useState('')

  const seeBalance = useMemo(() => {
    return walletBalances?.balances?.find((item) => item.assetSymbol === SupportedTokenEnum.SEE)?.totalBalance || 0
  }, [walletBalances])

  const nextLevel = useMemo(() => {
    if (!rewardTiers || rewardTiers.length === 0) {
      return null
    }

    const sortedTiers = [...rewardTiers].sort((a, b) => {
      return Number(a.holdingRequired) - Number(b.holdingRequired)
    })

    let current = sortedTiers[0]
    for (const tier of sortedTiers) {
      if (seeBalance >= Number(tier.holdingRequired)) {
        current = tier
      } else {
        break
      }
    }

    const currentIndex = sortedTiers.findIndex((tier) => tier.level === current.level)
    const test = sortedTiers[currentIndex]
    const next = currentIndex < sortedTiers.length - 1 ? sortedTiers[currentIndex + 1] : null

    if (String(test.level) === String(rewardReferralStatistic?.bonusTierRate?.tierLevel)) {
      return next
    } else {
      return test
    }
  }, [rewardTiers, seeBalance, rewardReferralStatistic])

  const progress = useMemo(() => {
    if (!nextLevel || !seeBalance || seeBalance === 0) return 0
    const nextRequired = Number(nextLevel.holdingRequired)
    if (!nextLevel || seeBalance > nextRequired) return 100

    return (seeBalance / nextRequired) * 100
  }, [seeBalance, nextLevel])

  const handleClaimLevel = async () => {
    setClaiming(true)
    try {
      const res = await referralService.upgradeTierService()

      if (res.isSuccess) {
        await wait(1000)
        await referralService.getRewardReferralStatisticService()
        onClose()
        onClaimSuccess()
        setClaiming(false)
      } else {
        setMessageError(res.messageError)
        setClaiming(false)
      }
    } catch (error: any) {
      setMessageError(error?.message)
      setClaiming(false)
    }
  }

  useEffect(() => {
    if (!isOpen) return
    refreshWalletBalancesData()
  }, [isOpen])

  return (
    <AppDialog
      isOpen={isOpen}
      onClose={() => {
        onClose()
        setMessageError('')
      }}
      style={styles.dialogStyle}
    >
      {messageError ? (
        <TransactionError messageError={messageError} style={{ paddingTop: 30 }} />
      ) : (
        <View style={styles.container}>
          <View style={styles.headerContainer}>
            <AppImage source={nextLevel?.imageUrl} style={styles.tierImage} />
            <AppText style={styles.levelTitle}>{`LEVEL UP TO ${nextLevel?.level}`}</AppText>
            <AppImage source={BackgroundLevelImage} style={styles.backgroundImage} />
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.balanceRow}>
              <AppText style={styles.balanceLabel}>$SEE Balance</AppText>
              <AppText
                style={styles.balanceValue}
              >{`${formatNumber(seeBalance)} / ${formatNumber(nextLevel?.holdingRequired)} $SEE`}</AppText>
            </View>

            <View style={styles.progressBarContainer}>
              <LinearGradient
                colors={['#FFD000', '#D97C01']}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={[styles.progressBarFill, { width: `${progress}%` }]}
              />
            </View>

            <View style={styles.infoRow}>
              <FilledInformationIcon width={16} height={16} color="#A7A7A8" style={styles.infoIcon} />
              <AppText
                style={styles.infoText}
              >{`Hold ${formatNumber(nextLevel?.holdingRequired)} $SEE to unlock Level ${nextLevel?.level}`}</AppText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.benefitsContainer}>
            <View style={styles.benefitRow}>
              <LightningIcon width={30} height={30} color="#A7A7A8" />
              <AppText
                style={styles.benefitText}
              >{`Earn ${formatNumber(nextLevel?.refRewardRate || 0)}% of fees from friends you invite`}</AppText>
            </View>

            <View style={styles.benefitRow}>
              <FileIcon width={30} height={30} color="#A7A7A8" />
              <AppText
                style={styles.benefitText}
              >{`Get ${formatNumber(nextLevel?.rebateRate || 0)}% cashback on every trade`}</AppText>
            </View>
          </View>

          {seeBalance >= Number(nextLevel?.holdingRequired) ? (
            <AppButton
              prefix={claiming ? <SpinningRefreshIcon /> : <Fragment />}
              title="Claim"
              onPress={handleClaimLevel}
              disabled={claiming}
            />
          ) : (
            <View style={styles.actionsContainer}>
              <AppButton
                title="Swap to $SEE"
                onPress={() => {
                  setIsOpenSwapDialog(true, 'levelup')
                  onClose()
                  router.push('/(tabs)/profile')
                }}
              />
              <Pressable
                style={styles.depositButton}
                onPress={() => {
                  setIsOpenDepositDialog(true)
                  onClose()
                  router.push('/(tabs)/profile')
                }}
              >
                <AppText style={styles.depositButtonText}>Deposit now</AppText>
              </Pressable>
            </View>
          )}
        </View>
      )}
    </AppDialog>
  )
}

export default LevelUpDialog

const styles = StyleSheet.create({
  dialogStyle: {
    paddingTop: 0,
  },
  container: {
    gap: 18,
  },
  headerContainer: {
    alignItems: 'center',
    position: 'relative',
    paddingTop: 30,
  },
  tierImage: {
    width: 107,
    height: 107,
  },
  levelTitle: {
    fontSize: 24,
    lineHeight: 38,
    color: '#FAAD14',
  },
  backgroundImage: {
    width: 185,
    height: 179,
    position: 'absolute',
    top: -8,
    zIndex: -1,
  },
  progressContainer: {
    gap: 12,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_500Medium',
    color: '#F2F3F5',
  },
  balanceValue: {
    fontSize: 12,
    lineHeight: 16,
    color: '#D2FF52',
  },
  progressBarContainer: {
    height: 12,
    width: '100%',
    backgroundColor: '#A7A7A8',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoIcon: {
    transform: [{ rotate: '180deg' }],
  },
  infoText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_500Medium',
    color: '#A7A7A8',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#424242',
  },
  benefitsContainer: {
    gap: 14,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  benefitText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_500Medium',
    color: '#A7A7A8',
    flex: 1,
  },
  actionsContainer: {
    gap: 10,
  },
  depositButton: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#D2FF52',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    height: 48,
  },
  depositButtonText: {
    fontSize: 14,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 18,
    color: '#D2FF52',
  },
  maxLevelText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
    textAlign: 'center',
  },
})
