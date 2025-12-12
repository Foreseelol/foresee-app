import { UsdcLogo } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import AppDialog from '@/components/app-dialog'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import TransactionError from '@/components/TransactionError'
import TransactionProcessing from '@/components/TransactionProcessing'
import TransactionSuccess from '@/components/TransactionSuccess'
import { useUserData } from '@/hooks/use-user-data'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import useWithdraw from '@/hooks/useWithdraw'
import { useUserStore } from '@/stores/user-store'
import { formatNumber } from '@/utils/format.utils'
import React, { FC, Fragment, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import AmountInput from './AmountInput'
import ConfirmWithdraw from './ConfirmWithdraw'

const WithdrawDialog: FC<WithdrawDialogProps> = ({ isOpen, onClose }) => {
  const analytics = useFirebaseAnalytics()

  const { handleWithdraw } = useWithdraw()
  const { refreshWalletBalancesData } = useUserData()
  const { walletBalances, userProfile } = useUserStore()

  const [withdrawAmount, setWithdrawAmount] = useState(0)
  const [receiverAddress, setReceiverAddress] = useState('')
  const [isWithdrawToken, setIsWithdrawToken] = useState(false)
  const [withdrawStatus, setWithdrawStatus] = useState(WithdrawStatusEnum.ENTRY_DATA)
  const [shouldAutoFocus, setShouldAutoFocus] = useState(false)

  const usdcBalance = useMemo(() => {
    return walletBalances?.balances?.find((item) => item.assetSymbol === 'USDC')
  }, [walletBalances])

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const handleWithdrawBalance = async () => {
    setWithdrawStatus(WithdrawStatusEnum.PROCESSING)
    const analyticData = {
      amount: withdrawAmount,
      currency: 'USDC',
    }
    analytics.logUserProfileAction(analyticData, 'profile_withdraw_initiated')

    try {
      const withdrawAmountDecimal = withdrawAmount * Math.pow(10, usdcBalance?.decimals || 6)
      const tokenAddress = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'

      const res = await handleWithdraw(walletAddress, receiverAddress, withdrawAmountDecimal, tokenAddress)

      if (res?.messageError) {
        setWithdrawStatus(WithdrawStatusEnum.ERROR)
        analytics.logUserProfileAction(
          { ...analyticData, error_message: res?.messageError, success: false },
          'profile_withdraw_failure',
        )
      } else {
        await refreshWalletBalancesData()
        setWithdrawStatus(WithdrawStatusEnum.SUCCESS)
        analytics.logUserProfileAction(
          { ...analyticData, success: true, transaction_hash: res.txHash },
          'profile_withdraw_failure',
        )
      }
    } catch (error: any) {
      console.log('error', error)
      analytics.logUserProfileAction(
        { ...analyticData, error_message: error?.message, success: false },
        'profile_withdraw_failure',
      )
    }
  }

  const handleClose = async () => {
    setIsWithdrawToken(false)
    setWithdrawStatus(WithdrawStatusEnum.ENTRY_DATA)
    setWithdrawAmount(0)
    setReceiverAddress('')
    onClose()
    await refreshWalletBalancesData()
  }

  useEffect(() => {
    if (isOpen && withdrawStatus === WithdrawStatusEnum.ENTRY_DATA) {
      const timer = setTimeout(() => {
        setShouldAutoFocus(true)
      }, 300)

      return () => clearTimeout(timer)
    } else {
      setShouldAutoFocus(false)
    }
  }, [isOpen, withdrawStatus])

  return (
    <AppDialog isOpen={isOpen} onClose={handleClose} isShowClose={withdrawStatus !== WithdrawStatusEnum.PROCESSING}>
      {withdrawStatus === WithdrawStatusEnum.ENTRY_DATA ? (
        <View style={[styles.container, { gap: isWithdrawToken ? 32 : 18 }]}>
          <View style={styles.headerSection}>
            <AppText style={styles.headerTitle}>Withdraw</AppText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <AppText
                style={styles.balanceText}
              >{`Cash Balance: $${formatNumber(usdcBalance?.totalBalance || 0)}`}</AppText>
              <AppImage source={UsdcLogo} style={{ width: 14, height: 14 }} />
            </View>
          </View>

          {/* {isWithdrawToken ? ( */}
          <>
            <View style={{ gap: 12, alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <AmountInput
                  value={withdrawAmount}
                  onChangeValue={(value) => setWithdrawAmount(Number(value))}
                  autoFocus={shouldAutoFocus}
                />
                <AppText
                  style={{
                    color: '#FFFFFF',
                    fontSize: 40,
                    textAlign: 'center',
                    fontFamily: 'Rubik_700Bold',
                    lineHeight: 48,
                  }}
                >
                  USDC
                </AppText>
              </View>
              {usdcBalance?.totalBalance && withdrawAmount > usdcBalance?.totalBalance ? (
                <AppText style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#C71414' }}>
                  Insufficient balance
                </AppText>
              ) : (
                <Fragment />
              )}
            </View>
            <AppButton
              disabled={!usdcBalance?.totalBalance || withdrawAmount > usdcBalance?.totalBalance || !withdrawAmount}
              title="Continue"
              onPress={() => setWithdrawStatus(WithdrawStatusEnum.CONFIRM)}
            />
          </>
          {/* ) : (
            <Pressable style={styles.cryptoOption} onPress={() => setIsWithdrawToken(true)}>
              <View style={styles.cryptoOptionContent}>
                <LightningIcon width={24} height={24} color="#FAFAFC" />
                <View>
                  <AppText style={styles.cryptoTitle}>Crypto</AppText>
                  <View style={styles.usdcRow}>
                    <AppText style={styles.description}>Supported asset:</AppText>
                    <AppImage source={UsdcLogo} style={styles.usdcLogo} />
                    <AppText style={styles.description}>USDT</AppText>
                  </View>
                </View>
              </View>
            </Pressable>
          )} */}
        </View>
      ) : withdrawStatus === WithdrawStatusEnum.CONFIRM ? (
        <ConfirmWithdraw
          onBack={() => setWithdrawStatus(WithdrawStatusEnum.ENTRY_DATA)}
          withdrawAmount={withdrawAmount}
          receiverAddress={receiverAddress}
          onChangeReceiverAddress={(value) => setReceiverAddress(value)}
          onApprove={handleWithdrawBalance}
        />
      ) : withdrawStatus === WithdrawStatusEnum.PROCESSING ? (
        <TransactionProcessing />
      ) : withdrawStatus === WithdrawStatusEnum.SUCCESS ? (
        <TransactionSuccess />
      ) : (
        <TransactionError />
      )}
    </AppDialog>
  )
}

export default WithdrawDialog

interface WithdrawDialogProps {
  isOpen: boolean
  onClose: () => void
}

export enum WithdrawStatusEnum {
  ENTRY_DATA = 'ENTRY_DATA',
  CONFIRM = 'CONFIRM',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

const styles = StyleSheet.create({
  description: {
    fontSize: 12,
    color: '#A7A7A8',
    fontFamily: 'Rubik_400Regular',
    lineHeight: 16,
  },
  usdcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  usdcLogo: {
    width: 14,
    height: 14,
  },

  container: {
    alignItems: 'center',
  },
  headerSection: {
    alignItems: 'center',
    gap: 4,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Rubik_600SemiBold',
  },
  balanceText: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
  cryptoOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#8D8E8F',
    backgroundColor: '#282829',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
    width: '100%',
  },
  cryptoOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cryptoTitle: {
    fontSize: 16,
    fontFamily: 'Rubik_600SemiBold',
    color: '#FFFFFF',
  },
})
