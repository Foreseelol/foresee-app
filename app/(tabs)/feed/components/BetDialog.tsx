import { AppButton } from '@/components/app-button'
import AppDialog from '@/components/app-dialog'
import AppInput from '@/components/app-input'
import { AppText } from '@/components/app-text'
import { AddCircleIcon, ArrowUpIcon } from '@/components/icons'
import TransactionError from '@/components/TransactionError'
import TransactionProcessing from '@/components/TransactionProcessing'
import TransactionSuccess from '@/components/TransactionSuccess'
import { ESTIMATE_GAS_FEE_JUPITER } from '@/constants/trading.const'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { useRemoteConfigFireBase } from '@/hooks/useRemoteConfigFireBase'
import { SupportedTokenEnum } from '@/models/common.model'
import { userService } from '@/services/user-service'
import { useEventStore } from '@/stores/event-store'
import { useUserStore } from '@/stores/user-store'
import { getAssetBalance } from '@/utils/asset.utils'
import { formatNumber } from '@/utils/format.utils'
import React, { FC, Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import BestHeaderDialog from './BestHeaderDialog'

const BetDialog: FC<BetDialogProps> = ({
  totalBetAmount,
  pricePerShare,
  errorMessage,
  toWinAmount,
  betStatus,
  betAmount,
  eventName,
  betAction,
  totalCost,
  sticker,
  isOpen,
  chance,
  shares,
  refund,
  fee,
  onBet,
  onClose,
  onAmountBet,
}) => {
  const analytics = useFirebaseAnalytics()
  const { minimumBetAmount } = useEventStore()

  const { walletBalances, userProfile, solBalance, setIsOpenDepositDialog } = useUserStore()
  const [warningMessage, setWarningMessage] = useState('')
  const { config, loading } = useRemoteConfigFireBase()

  const [viewDetail, setViewDetail] = useState(false)
  const rotateAnim = useRef(new Animated.Value(0)).current

  const gasFeeJupiter = useMemo(() => {
    if (loading) return 0
    return Number(config?.gas_fee_jupiter?.value) ?? 0.7
  }, [config, loading])

  const jupUsdBalance = useMemo(() => {
    return getAssetBalance(walletBalances, SupportedTokenEnum.JUP_USD)
  }, [walletBalances])

  const disableButton = useMemo(() => {
    return (
      Number(betAmount) > jupUsdBalance ||
      betStatus === ActionStatusEnum.Processing ||
      Number(betAmount) < minimumBetAmount ||
      (solBalance < ESTIMATE_GAS_FEE_JUPITER && Number(betAmount) + gasFeeJupiter > jupUsdBalance)
    )
  }, [betAmount, betStatus, gasFeeJupiter, minimumBetAmount, solBalance, jupUsdBalance])

  useEffect(() => {
    if (Number(betAmount) > jupUsdBalance) {
      setWarningMessage('Your wallet is insufficient funds')

      return
    }

    if (Number(betAmount) < minimumBetAmount) {
      setWarningMessage(`Minimum input is ${minimumBetAmount} JupUSD`)

      return
    }

    setWarningMessage('')
  }, [jupUsdBalance, betAmount, minimumBetAmount])

  useEffect(() => {
    const walletAddress = userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''

    if (!walletAddress || !isOpen) return
    userService.getSolBalance(walletAddress)
  }, [userProfile, isOpen])

  useEffect(() => {
    Animated.timing(rotateAnim, {
      toValue: viewDetail ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start()
  }, [viewDetail, rotateAnim])

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['90deg', '-90deg'],
  })

  return (
    <AppDialog isOpen={isOpen} onClose={onClose} isShowClose={betStatus !== ActionStatusEnum.Processing}>
      <View style={styles.container}>
        {betStatus === ActionStatusEnum.Processing ? (
          <TransactionProcessing />
        ) : betStatus === ActionStatusEnum.Success ? (
          <TransactionSuccess />
        ) : betStatus === ActionStatusEnum.Error ? (
          <TransactionError messageError={errorMessage} />
        ) : (
          <>
            <BestHeaderDialog
              eventName={eventName}
              sticker={sticker}
              betAction={betAction}
              totalBetAmount={totalBetAmount}
            />

            <View style={styles.inputSection}>
              {warningMessage ? <AppText style={styles.messageError}>{warningMessage}</AppText> : <Fragment />}
              <AppInput
                value={betAmount}
                suffix={<AppText style={styles.suffixText}>JupUSD</AppText>}
                style={styles.input}
                keyboardType="numeric"
                onChangeText={(value) => onAmountBet(value)}
              />
              <View style={styles.infoRow}>
                <View style={styles.buttonGroup}>
                  <AppButton
                    variant="white"
                    title="+$2"
                    style={styles.betButton}
                    onPress={() => {
                      analytics.logNavigationButtonAction({ button_name: 'Bet 2$' }, 'button_click')
                      onAmountBet(String(Number(betAmount) + 2))
                    }}
                  />
                  <AppButton
                    variant="white"
                    title="+$5"
                    style={styles.betButton}
                    onPress={() => {
                      analytics.logNavigationButtonAction({ button_name: 'Bet 5$' }, 'button_click')
                      onAmountBet(String(Number(betAmount) + 5))
                    }}
                  />
                  <AppButton
                    variant="white"
                    title="+$10"
                    style={styles.betButton}
                    onPress={() => {
                      analytics.logNavigationButtonAction({ button_name: 'Bet 10$' }, 'button_click')
                      onAmountBet(String(Number(betAmount) + 10))
                    }}
                  />
                  <AppButton
                    variant="white"
                    title="Max"
                    style={styles.betButton}
                    onPress={() => {
                      analytics.logNavigationButtonAction({ button_name: 'Bet all balance' }, 'button_click')
                      onAmountBet(String(jupUsdBalance))
                    }}
                  />
                </View>
                <AppText style={styles.infoText}>
                  To win <AppText style={styles.winAmount}>${formatNumber(toWinAmount)}</AppText>
                </AppText>
              </View>

              <View style={styles.balanceRow}>
                <AppText style={styles.balanceLabel}>
                  Cash Balance: <AppText style={styles.balanceValue}>{formatNumber(jupUsdBalance || 0)} JupUSD</AppText>
                </AppText>
                {jupUsdBalance === 0 || Number(betAmount) > jupUsdBalance ? (
                  <Pressable onPress={() => setIsOpenDepositDialog(true)} style={styles.addButton}>
                    <AddCircleIcon width={16} height={16} color="#FFFFFF" />
                  </Pressable>
                ) : (
                  <Fragment />
                )}
              </View>
            </View>

            <View style={styles.approveSection}>
              <AppButton title="Approve" disabled={disableButton} onPress={onBet} />
            </View>

            <View style={styles.feeSection}>
              <AppText style={styles.feeText}>${formatNumber(fee)} fee</AppText>
              <View style={styles.dot} />

              <Pressable style={styles.detailsButton} onPress={() => setViewDetail(!viewDetail)}>
                <AppText style={styles.feeText}>Details</AppText>
                <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
                  <ArrowUpIcon width={16} height={16} color="#747475" />
                </Animated.View>
              </Pressable>
            </View>

            {viewDetail && (
              <View style={styles.detailsContainer}>
                <View style={styles.detailsBox}>
                  <View style={styles.detailRow}>
                    <AppText style={styles.detailLabel}>Chance</AppText>
                    <AppText style={styles.detailValue}>{formatNumber(chance)}%</AppText>
                  </View>

                  <View style={styles.detailRow}>
                    <AppText style={styles.detailLabel}>Price per share</AppText>
                    <AppText style={styles.detailValue}>${formatNumber(pricePerShare)}</AppText>
                  </View>

                  <View style={styles.detailRow}>
                    <AppText style={styles.detailLabel}>Shares</AppText>
                    <AppText style={styles.detailValue}>{formatNumber(shares)}</AppText>
                  </View>

                  <View style={styles.detailRow}>
                    <AppText style={styles.detailLabel}>Total Cost</AppText>
                    <AppText style={styles.detailValue}>${formatNumber(totalCost)}</AppText>
                  </View>

                  <View style={styles.detailRow}>
                    <AppText style={styles.detailLabel}>Refund</AppText>
                    <AppText style={styles.detailValue}>${formatNumber(refund)}</AppText>
                  </View>
                </View>

                <AppText style={styles.quoteText}>
                  Quote includes a ${formatNumber(fee)} platform and transaction fee
                </AppText>
              </View>
            )}
          </>
        )}
      </View>
    </AppDialog>
  )
}

export default BetDialog

interface BetDialogProps {
  toWinAmount: number
  betAmount: string
  isOpen: boolean
  betStatus?: ActionStatusEnum
  eventName: string
  sticker: string
  betAction: 'yes' | 'no'
  totalBetAmount: number
  chance: number
  pricePerShare: number
  shares: number
  totalCost: number
  refund: number
  fee: number

  errorMessage?: string

  onBet: () => void
  onClose: () => void
  onAmountBet: (value: string) => void
}

export enum ActionStatusEnum {
  Processing = 'Precessing',
  Success = 'Success',
  Error = 'Error',
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  inputSection: {
    gap: 12,
  },
  suffixText: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: '-50%' }],
    fontSize: 12,
    fontFamily: 'Rubik_600SemiBold',
  },
  input: {
    paddingRight: 36,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#747475',
    fontFamily: 'Rubik_400Regular',
    lineHeight: 14,
  },
  winAmount: {
    fontSize: 14,
    color: '#71DB20',
    fontFamily: 'Rubik_600SemiBold',
    lineHeight: 14,
  },
  betButton: {
    width: 'auto',
  },
  messageError: {
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 18,
    color: '#C71414',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  balanceLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#5B5B5C',
  },
  balanceValue: {
    fontSize: 12,
    lineHeight: 16,
  },
  addButton: {
    width: 20,
    height: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  approveSection: {
    alignItems: 'center',
    gap: 10,
  },
  feeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  feeText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#747475',
    fontFamily: 'Rubik_400Regular',
  },
  dot: {
    width: 2,
    height: 2,
    borderRadius: 2,
    backgroundColor: '#747475',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsContainer: {
    gap: 10,
    alignItems: 'center',
    width: '100%',
  },
  detailsBox: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#747475',
    borderRadius: 8,
    gap: 15,
    width: '100%',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_500Medium',
    color: '#A3A3A3',
  },
  detailValue: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_500Medium',
    color: '#747475',
  },
  quoteText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#A7A7A8',
  },
})
