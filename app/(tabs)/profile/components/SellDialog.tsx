import { ForeseeLogo } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import AppDialog from '@/components/app-dialog'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { PurseIcon } from '@/components/icons'
import TransactionError from '@/components/TransactionError'
import TransactionProcessing from '@/components/TransactionProcessing'
import TransactionSuccess from '@/components/TransactionSuccess'
import { JUPUSD_ASSET_ID } from '@/constants/app.const'
import { useUserData } from '@/hooks/use-user-data'
import useEvent from '@/hooks/useEvent'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { PositionSummaryTabsEnum } from '@/models/common.model'
import { JupiterPositionInterface } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import { useUserStore } from '@/stores/user-store'
import { wait } from '@/utils/common.utils'
import React, { FC, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

const SellDialog: FC<WithdrawDialogProps> = ({ isOpen, sellData, onClose }) => {
  const analytics = useFirebaseAnalytics()
  const { handleCreateOrderEvent } = useEvent()
  const { refreshWalletBalancesData, userProfile } = useUserData()
  const { setSelectedPositionTab } = useUserStore()
  const { setPositionsHistory } = useEventStore()
  const [messageError, setMessageError] = useState('')

  const [sellStatus, setSellStatus] = useState<ActionStatusEnum | undefined>(undefined)

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const handleSellPosition = async () => {
    if (!walletAddress) return
    const analyticData = {
      amount: sellData.totalCost + sellData.unrealizedPnL,
      currency: 'USDC',
      market_id: sellData.market.jupiterMarketId,
      position_id: sellData.id,
    }
    analytics.logPositionAction(analyticData, 'position_close_initiated')
    try {
      setSellStatus(ActionStatusEnum.Processing)

      const sellAmount = Math.floor((sellData.totalCost + sellData.unrealizedPnL) * Math.pow(10, 6))
      const data = {
        eventId: sellData.event.jupiterEventId,
        marketId: sellData.market.jupiterMarketId,
        isYes: sellData.isYes,
        isBuy: false,
        depositAmount: sellAmount,
        assetId: JUPUSD_ASSET_ID,
      }

      const res = await handleCreateOrderEvent(walletAddress, data)

      if (res?.messageError) {
        setMessageError(res?.messageError)
        setSellStatus(ActionStatusEnum.Error)
        analytics.logPositionAction(
          { ...analyticData, error_message: res?.messageError, success: false },
          'position_close_failure',
        )
        return
      }

      await wait(3000)

      await refreshWalletBalancesData()
      const response = await eventService.getJupiterPositions(1)

      setPositionsHistory(response)

      setSellStatus(ActionStatusEnum.Success)
      analytics.logPositionAction(
        { ...analyticData, success: true, transaction_hash: res.txHash },
        'position_close_success',
      )
    } catch (error: any) {
      console.log('error', error)
      setMessageError(error.message)
      analytics.logPositionAction(
        { ...analyticData, error_message: error.message, success: false },
        'position_close_failure',
      )
    }
  }

  const handleClose = () => {
    onClose()

    if (sellStatus) {
      setSelectedPositionTab(PositionSummaryTabsEnum.OpenOrder)
    }
  }

  return (
    <AppDialog isOpen={isOpen} onClose={handleClose}>
      {sellStatus === ActionStatusEnum.Processing ? (
        <TransactionProcessing />
      ) : sellStatus === ActionStatusEnum.Success ? (
        <TransactionSuccess />
      ) : sellStatus === ActionStatusEnum.Error ? (
        <TransactionError messageError={messageError} />
      ) : (
        <View style={styles.container}>
          <AppImage source={ForeseeLogo} style={styles.logo} />

          <View style={styles.contentWrapper}>
            <AppText style={styles.labelText}>
              You Sell{' '}
              <AppText style={[styles.betText, { color: sellData.isYes ? '#D2FF52' : '#1F18F2' }]}>
                {sellData.isYes ? 'Yes' : 'No'}
              </AppText>
            </AppText>

            <AppText style={styles.titleText}>{sellData?.event?.metadata?.title || ''}</AppText>

            <AppText style={styles.amountText}>{sellData?.market?.question || ''}</AppText>
          </View>

          <View style={styles.receiveContainer}>
            <AppText style={styles.receiveLabel}>Receive</AppText>

            <View style={styles.receiveAmountRow}>
              <PurseIcon width={32} height={32} />
              <AppText style={styles.receiveAmount}>
                ${(sellData.totalCost + sellData.unrealizedPnL).toFixed(2)}
              </AppText>
            </View>
          </View>

          <AppButton title="Cash out" style={styles.button} onPress={handleSellPosition} />
        </View>
      )}
    </AppDialog>
  )
}

export default SellDialog

interface WithdrawDialogProps {
  isOpen: boolean
  onClose: () => void
  sellData: JupiterPositionInterface
}

enum ActionStatusEnum {
  Processing = 'Precessing',
  Success = 'Success',
  Error = 'Error',
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 18,
  },
  logo: {
    width: 46,
    height: 46,
  },
  contentWrapper: {
    alignItems: 'center',
    gap: 4,
  },
  labelText: {
    lineHeight: 18,
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
  betText: {
    lineHeight: 18,
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
  },
  titleText: {
    fontSize: 18,
    lineHeight: 24,
    fontFamily: 'Rubik_600SemiBold',
    textAlign: 'center',
  },
  amountText: {
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'center',
    fontFamily: 'Rubik_600SemiBold',
    color: '#2F6BFF',
  },
  receiveContainer: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#E2EBFF',
    borderRadius: 8,
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  receiveLabel: {
    color: '#282829',
    fontSize: 12,
    lineHeight: 16,
  },
  receiveAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  receiveAmount: {
    fontSize: 28,
    lineHeight: 28,
    color: '#1C46F5',
  },
  receiveDescription: {
    color: '#5B5B5C',
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
  },
  button: {
    height: 48,
  },
})
