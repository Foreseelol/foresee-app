import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { LineChartIcon, MoneyIcon } from '@/components/icons'
import { JUPUSD_ASSET_ID } from '@/constants/app.const'
import { ASSET_CONFIG } from '@/constants/trading.const'
import { useUserData } from '@/hooks/use-user-data'
import useEvent from '@/hooks/useEvent'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { useOrderBookCalculation } from '@/hooks/useOrderBookCalculation'
import { PositionSummaryTabsEnum } from '@/models/common.model'
import { FeedAlphaInterface, JupiterOrderBookData } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import { useUserStore } from '@/stores/user-store'
import { convertLargeNumber, formatNumber } from '@/utils/format.utils'
import { router } from 'expo-router'
import { isNil } from 'lodash'
import React, { FC, Fragment, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ViewProps } from 'react-native-svg/lib/typescript/fabric/utils'
import BetDialog, { ActionStatusEnum } from './BetDialog'
import PostInfo from './PostInfo'

const AlphaCard: FC<AlphaCardProps> = ({ alphaCardData }) => {
  const analytics = useFirebaseAnalytics()

  const { minimumBetAmount } = useEventStore()
  const { handleCreateOrderEvent } = useEvent()
  const { setSelectedPositionTab } = useUserStore()
  const { refreshWalletBalancesData, userProfile } = useUserData()

  const [isOpen, setIsOpen] = useState(false)
  const [betAmount, setBetAmount] = useState(String(minimumBetAmount))
  const [betStatus, setBetStatus] = useState<ActionStatusEnum | undefined>(undefined)
  const [messageError, setMessageError] = useState('')
  const [jupiterOrderBook, setJupiterOrderBook] = useState<JupiterOrderBookData | null>(null)

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const relatedMarkets = useMemo(() => {
    return alphaCardData.relatedMarkets[0]
  }, [alphaCardData])

  const userPositionBet =
    relatedMarkets?.userPositions[0]?.isYes === true
      ? 'yes'
      : relatedMarkets?.userPositions[0]?.isYes === false
        ? 'no'
        : ''

  const { insiderNow, insiderNowPercent } = useMemo(() => {
    const recommendPosition = relatedMarkets.alphaMetadata.metadata.recommendPosition

    if (isNil(recommendPosition)) {
      return {
        insiderNow: 0,
        insiderNowPercent: 0,
      }
    }

    let value = 0

    if (recommendPosition === 'yes') {
      value = relatedMarkets.yesPrice
    } else {
      value = relatedMarkets.noPrice
    }

    const insiderNow = value / Math.pow(10, 4) || 0

    const boughtPrice = relatedMarkets.alphaMetadata.metadata?.insiderInfo?.boughtPrice

    const percent = ((insiderNow - boughtPrice) / boughtPrice) * 100

    return {
      insiderNow: value / Math.pow(10, 4) || 0,
      insiderNowPercent: percent.toFixed(2),
    }
  }, [userPositionBet, relatedMarkets])

  const { toWinAmount, chance, pricePerShare, shares, totalCost, refund, fee } = useOrderBookCalculation(
    jupiterOrderBook,
    betAmount,
    relatedMarkets.alphaMetadata.metadata.recommendPosition,
  )

  const handleBet = async () => {
    if (!walletAddress) return
    const analyticData = {
      amount: Number(betAmount),
      bet_side: relatedMarkets.alphaMetadata.metadata.recommendPosition,
      currency: ASSET_CONFIG.USDC.symbol,
      event_id: relatedMarkets.jupiterEventId,
      market_id: relatedMarkets.jupiterMarketId,
      feed_id: alphaCardData.id,
    }
    analytics.logHomeScreenBetAction(analyticData, 'market_bet_initiated')
    try {
      setBetStatus(ActionStatusEnum.Processing)
      const isYes = relatedMarkets.alphaMetadata.metadata.recommendPosition === 'yes' ? true : false
      const data = {
        marketId: relatedMarkets.jupiterMarketId,
        isYes: isYes,
        isBuy: true,
        depositAmount: Math.floor(Number(betAmount) * Math.pow(10, 6)),
        assetId: JUPUSD_ASSET_ID,
        eventId: relatedMarkets?.jupiterEventId,
      }
      const res = await handleCreateOrderEvent(walletAddress, data)
      if (res?.messageError) {
        setMessageError(res?.messageError)
        setBetStatus(ActionStatusEnum.Error)
        analytics.logHomeScreenBetAction(
          { ...analyticData, error_message: res?.messageError, success: false },
          'market_bet_failure',
        )
        return
      }
      setBetStatus(ActionStatusEnum.Success)
      analytics.logHomeScreenBetAction(
        { ...analyticData, success: true, transaction_hash: res.txHash },
        'market_bet_success',
      )

      await refreshWalletBalancesData()
    } catch (error: any) {
      console.log('error', error)
      setMessageError(error.message)
      analytics.logHomeScreenBetAction(
        { ...analyticData, error_message: error?.message, success: false },
        'market_bet_failure',
      )
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Very Low':
        return '#58F1FF'
      case 'Low':
        return '#E4FF49'
      case 'Medium':
        return '#FAAD14'
      case 'Hight':
        return '#71DB20'

      default:
        return ''
    }
  }

  const handleGetJupiterOrderBook = async () => {
    try {
      const orderBook = await eventService.getJupiterOrderBooksService(relatedMarkets.jupiterMarketId)

      if (orderBook) {
        setJupiterOrderBook(orderBook)
      } else {
        setJupiterOrderBook(null)
      }
    } catch (error) {
      console.log('error', error)

      setJupiterOrderBook(null)
    }
  }

  const handleClose = () => {
    setBetStatus(undefined)
    setBetAmount(String(minimumBetAmount))
    setIsOpen(false)

    if (betStatus === ActionStatusEnum.Success) {
      setSelectedPositionTab(PositionSummaryTabsEnum.OpenOrder)
      router.push('/(tabs)/profile')
    }
  }

  useEffect(() => {
    if (!isOpen || !relatedMarkets.jupiterMarketId) return

    handleGetJupiterOrderBook()
  }, [isOpen, relatedMarkets.jupiterMarketId])

  useEffect(() => {
    setBetAmount(String(minimumBetAmount))
  }, [minimumBetAmount])

  return (
    <View style={styles.container}>
      <PostInfo postEvent={alphaCardData} />

      <View style={styles.eventContainer}>
        <View style={styles.headerContainer}>
          <AppText style={styles.title}>{relatedMarkets?.eventMetadata.title}</AppText>
          <AppText style={styles.subtitle}>{relatedMarkets?.question}</AppText>

          <View style={styles.priceInfoRow}>
            <AppText
              style={styles.insiderPriceText}
            >{`Insider bought at  ${formatNumber(relatedMarkets.alphaMetadata.metadata?.insiderInfo?.boughtPrice)}¢`}</AppText>
            <AppText
              style={[styles.currentPriceText, { color: Number(insiderNowPercent) < 0 ? '#C71414' : '#71DB20' }]}
            >{`Now:  ${insiderNow}¢ (${insiderNowPercent}%)`}</AppText>
          </View>
        </View>

        <View style={styles.statsRow}>
          <AlphaCardItem label="Confidence" style={styles.statsItemWidth24}>
            <AppText style={styles.statsValue}>
              {formatNumber(relatedMarkets.alphaMetadata?.metadata?.confidence || 0)}%
            </AppText>
          </AlphaCardItem>
          <AlphaCardItem label="Win rate" style={styles.statsItemWidth22}>
            <View style={[styles.winRateContainer]}>
              <LineChartIcon style={styles.chartIcon} color="#71DB20" />
              <AppText style={styles.winRateText}>
                {formatNumber(relatedMarkets.alphaMetadata.metadata?.winRate)}%
              </AppText>
            </View>
          </AlphaCardItem>
          <AlphaCardItem label="Risk" style={styles.statsItemWidth24}>
            <AppText style={[styles.statsValue, { color: getRiskColor(relatedMarkets.alphaMetadata.metadata?.risk) }]}>
              {relatedMarkets.alphaMetadata.metadata?.risk}
            </AppText>
          </AlphaCardItem>
          <AlphaCardItem label="Target ROI" style={styles.statsItemWidth23}>
            <AppText style={styles.statsValue}>
              {formatNumber(relatedMarkets?.alphaMetadata?.metadata?.targetRoi, 2, 2)}x
            </AppText>
          </AlphaCardItem>
        </View>

        {isNil(alphaCardData?.postMedia) || alphaCardData?.postMedia?.length === 0 ? (
          <AppImage source={relatedMarkets?.eventMetadata?.imageUrl} style={styles.image} />
        ) : (
          <Fragment />
        )}

        <AppText style={styles.insiderInfoTitle}>Insider info</AppText>

        <View style={styles.statsRow}>
          <AlphaCardItem label="Best Streak" style={styles.insiderItemWidth35}>
            <AppText style={styles.statsValue}>
              {formatNumber(relatedMarkets?.alphaMetadata?.metadata?.insiderInfo?.bestStreak || 0)} Wins
            </AppText>
          </AlphaCardItem>
          <AlphaCardItem label="PNL" style={styles.insiderItemWidth35}>
            <View style={styles.pnlContainer}>
              <AppText
                style={[
                  styles.pnlText,
                  { color: relatedMarkets?.alphaMetadata?.metadata?.insiderInfo?.pnl >= 0 ? '#71DB20' : '#C71414' },
                ]}
              >
                ${convertLargeNumber(relatedMarkets?.alphaMetadata?.metadata?.insiderInfo?.pnl)}
              </AppText>
            </View>
          </AlphaCardItem>
          <AlphaCardItem label="Predictions" style={styles.insiderItemWidth26}>
            <AppText style={styles.statsValue}>
              {relatedMarkets?.alphaMetadata?.metadata?.insiderInfo?.predictions}
            </AppText>
          </AlphaCardItem>
        </View>

        <View style={styles.statsRow}>
          <AlphaCardItem label="Volume" style={styles.insiderItemWidth35}>
            <AppText style={styles.statsValue}>
              ${convertLargeNumber(relatedMarkets?.alphaMetadata?.metadata?.insiderInfo?.volume)}
            </AppText>
          </AlphaCardItem>
          <AlphaCardItem label="Best Win" style={styles.insiderItemWidth35}>
            <View style={styles.bestWinContainer}>
              <AppText style={styles.statsValue}>
                ${convertLargeNumber(relatedMarkets?.alphaMetadata?.metadata?.insiderInfo?.bestWin)}
              </AppText>
            </View>
          </AlphaCardItem>
          <AlphaCardItem label="Since" style={styles.insiderItemWidth26}>
            <AppText style={styles.statsValue}>{relatedMarkets?.alphaMetadata?.metadata?.insiderInfo?.since}</AppText>
          </AlphaCardItem>
        </View>

        <View style={styles.divider} />

        <AppButton
          disabled={Boolean(
            userPositionBet &&
              relatedMarkets.alphaMetadata.metadata.recommendPosition &&
              userPositionBet.toString() !== relatedMarkets.alphaMetadata.metadata.recommendPosition.toString(),
          )}
          variant={relatedMarkets.alphaMetadata.metadata.recommendPosition === 'yes' ? 'green' : 'primary'}
          title={`Buy ${relatedMarkets.alphaMetadata.metadata.recommendPosition === 'yes' ? 'Yes' : 'No'}`}
          prefix={
            <MoneyIcon
              style={styles.moneyIcon}
              color={relatedMarkets.alphaMetadata.metadata.recommendPosition === 'yes' ? '#5A7311' : '#FFFFFF'}
            />
          }
          onPress={() => setIsOpen(true)}
        />
      </View>

      <BetDialog
        toWinAmount={toWinAmount || 0}
        betAmount={betAmount}
        isOpen={isOpen}
        betStatus={betStatus}
        eventName={relatedMarkets?.eventMetadata.title}
        sticker={relatedMarkets.question}
        betAction={relatedMarkets.alphaMetadata.metadata.recommendPosition}
        totalBetAmount={relatedMarkets.userPositions[0]?.totalCost}
        onBet={handleBet}
        onClose={handleClose}
        onAmountBet={(value: string) => setBetAmount(value)}
        errorMessage={messageError}
        chance={chance}
        pricePerShare={pricePerShare}
        shares={shares}
        totalCost={totalCost}
        refund={refund}
        fee={fee}
      />
    </View>
  )
}

export default AlphaCard

interface AlphaCardProps {
  alphaCardData: FeedAlphaInterface
}

interface AlphaCardItemProps extends ViewProps {
  label: string
}

const AlphaCardItem: FC<AlphaCardItemProps> = ({ label, style, children }) => {
  return (
    <View style={[styles.cardItem, style]}>
      <AppText style={styles.cardItemLabel}>{label}</AppText>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderColor: '#282829',
  },
  eventContainer: {
    padding: 20,
    backgroundColor: '#1C1C1C',
    borderRadius: 16,
    gap: 16,
  },
  headerContainer: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 18,
    color: '#C0C0C2',
  },
  priceInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  insiderPriceText: {
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
  currentPriceText: {
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    color: '#71DB20',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statsItemWidth24: {
    width: '24%',
  },
  statsItemWidth22: {
    width: '22%',
  },
  statsItemWidth23: {
    width: '23%',
  },
  insiderItemWidth35: {
    width: '35%',
  },
  insiderItemWidth26: {
    width: '26%',
  },
  statsValue: {
    fontSize: 10,
    color: '#F2F3F5',
  },
  winRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chartIcon: {
    width: 16,
    height: 16,
  },
  winRateText: {
    fontSize: 10,
    color: '#71DB20',
  },
  image: {
    width: '100%',
    aspectRatio: 1 / 1,
    borderRadius: 16,
  },
  insiderInfoTitle: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: 'Rubik_500Medium',
  },
  pnlContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pnlText: {
    fontSize: 10,
  },
  bestWinContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: '#FFFFFF33',
  },
  moneyIcon: {
    width: 17,
    height: 17,
  },
  cardItem: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: '#232323',
    borderRadius: 4,
    gap: 6,
  },
  cardItemLabel: {
    fontSize: 10,
    fontFamily: 'Rubik_400Regular',
    color: '#848484',
    lineHeight: 14,
  },
  partnerImage: {
    width: 42,
    height: 42,
    borderRadius: 1000,
  },
  chanceText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#71DB20',
    fontFamily: 'Rubik_600SemiBold',
  },
  votingContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  voteOption: {
    gap: 6,
    alignItems: 'center',
    flex: 1,
  },
  voteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  votedText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
  yesText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#D2FF52',
  },
  noText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#1F18F2',
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarSmall: {
    width: 14,
    height: 14,
    borderRadius: 1000,
    borderWidth: 1,
    borderColor: '#1C1C1C',
  },
  inputSection: {
    gap: 12,
  },
  suffixText: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: '-50%' }],
    fontSize: 14,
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
})
