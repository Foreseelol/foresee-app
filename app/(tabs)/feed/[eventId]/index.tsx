import { AppButton } from '@/components/app-button'
import { AppText } from '@/components/app-text'
import { ArrowUpIcon } from '@/components/icons'
import LogoAnimation from '@/components/logo-animation'
import { JUPUSD_ASSET_ID } from '@/constants/app.const'
import { ASSET_CONFIG, DEFAULT_TAB_TIMEOUT } from '@/constants/trading.const'
import { useUserData } from '@/hooks/use-user-data'
import useEvent from '@/hooks/useEvent'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { useOrderBookCalculation } from '@/hooks/useOrderBookCalculation'
import { JupiterMarket, JupiterOrderBookData } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import { convertLargeNumber } from '@/utils/format.utils'
import { useLocalSearchParams } from 'expo-router'
import { isArray, isNil } from 'lodash'
import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import BetDialog, { ActionStatusEnum } from '../components/BetDialog'
import About from './_component/About'
import PredictionChart from './_component/Chart'
import HeaderDetail from './_component/HeaderDetail'
import TimeLine from './_component/TimeLine'

const DetailScreen = () => {
  const analytics = useFirebaseAnalytics()
  const { eventId } = useLocalSearchParams()
  const { detailEvent } = useEventStore()
  const { refreshWalletBalancesData, userProfile } = useUserData()
  const [isShowMore, setIsShowMore] = useState(false)
  const animation = useRef(new Animated.Value(0)).current
  const { handleCreateOrderEvent } = useEvent()
  const [isLoading, setIsLoading] = useState(true)

  const { minimumBetAmount } = useEventStore()

  const [messageError, setMessageError] = useState('')
  const [betAmount, setBetAmount] = useState(String(minimumBetAmount))
  const [betAction, setBetAction] = useState<'yes' | 'no' | undefined>()
  const [selectedMarketBet, setSelectedMarketBet] = useState<JupiterMarket | undefined>()
  const [betStatus, setBetStatus] = useState<ActionStatusEnum | undefined>(undefined)
  const [jupiterOrderBook, setJupiterOrderBook] = useState<JupiterOrderBookData | null>(null)

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const toggleShowMore = () => {
    setIsShowMore(!isShowMore)
    Animated.timing(animation, {
      toValue: isShowMore ? 0 : 1,
      duration: DEFAULT_TAB_TIMEOUT,
      useNativeDriver: false,
    }).start()
  }

  const rotateInterpolate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ['-90deg', '90deg'],
  })

  const displayedData = isShowMore ? detailEvent?.markets : detailEvent?.markets?.slice(0, 3)

  const handleClose = () => {
    setBetAction(undefined)
    setSelectedMarketBet(undefined)
    setBetStatus(undefined)
    setBetAmount(String(minimumBetAmount))
  }

  const handleBet = async () => {
    if (!walletAddress || !detailEvent?.eventId || !selectedMarketBet?.marketId) return
    const analyticData = {
      amount: Number(betAmount),
      bet_side: betAction,
      currency: ASSET_CONFIG.USDC.symbol,
      event_id: detailEvent?.eventId,
      market_id: selectedMarketBet?.marketId,
    }

    analytics.logHomeScreenBetAction(analyticData, 'market_bet_initiated')
    try {
      setBetStatus(ActionStatusEnum.Processing)
      const isYes = betAction === 'yes' ? true : false
      const data = {
        marketId: selectedMarketBet?.marketId,
        isYes: isYes,
        isBuy: true,
        depositAmount: Math.floor(Number(betAmount) * Math.pow(10, 6)),
        assetId: JUPUSD_ASSET_ID,
        eventId: detailEvent?.eventId,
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

  const { toWinAmount, chance, pricePerShare, shares, totalCost, refund, fee } = useOrderBookCalculation(
    jupiterOrderBook,
    betAmount,
    betAction,
  )

  const handleGetJupiterOrderBook = async () => {
    try {
      if (!selectedMarketBet?.marketId) return

      const orderBook = await eventService.getJupiterOrderBooksService(selectedMarketBet?.marketId)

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

  const handleGetDetailEvent = async () => {
    try {
      eventService.getDetailEventService(isArray(eventId) ? eventId[0] : eventId)
    } catch (error) {
      console.log('error', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isNil(betAction) || !selectedMarketBet?.marketId) return

    handleGetJupiterOrderBook()
  }, [betAction, selectedMarketBet])

  useEffect(() => {
    if (!eventId) return
    handleGetDetailEvent()
  }, [eventId])

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <LogoAnimation />
          <AppText>Waiting...</AppText>
        </View>
      ) : (
        <View style={styles.container}>
          <View style={styles.headerContainer}>
            <HeaderDetail />
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <PredictionChart />

            <View style={styles.contentWrapper}>
              <AppText style={styles.sectionTitle}>Market Section</AppText>

              <View style={styles.listWrapper}>
                {displayedData?.map((item, index) => (
                  <View key={index} style={styles.itemRow}>
                    <View style={styles.itemLeft}>
                      <AppText style={styles.betTitle}>{item?.metadata?.title}</AppText>
                      <AppText
                        style={styles.volumeText}
                      >{`$${convertLargeNumber(item?.pricing?.buyYesPriceUsd / Math.pow(10, 6))} Vol`}</AppText>
                    </View>

                    <View style={styles.itemRight}>
                      <AppText style={styles.percentText}>
                        {Math.round((item?.pricing?.buyYesPriceUsd / Math.pow(10, 6)) * 100)}%
                      </AppText>
                      <AppButton
                        variant="green"
                        title="Yes"
                        style={styles.yesButton}
                        onPress={() => {
                          setBetAction('yes')
                          setSelectedMarketBet(item)
                        }}
                      />
                      <AppButton
                        title="No"
                        style={styles.noButton}
                        onPress={() => {
                          setBetAction('no')
                          setSelectedMarketBet(item)
                        }}
                      />
                    </View>
                  </View>
                ))}
              </View>

              {detailEvent?.markets && detailEvent?.markets?.length > 3 ? (
                <Pressable style={styles.moreButton} onPress={toggleShowMore}>
                  <AppText style={styles.moreText}>{isShowMore ? 'Show Less' : 'Show More'}</AppText>
                  <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
                    <ArrowUpIcon width={18} height={18} color="#747475" />
                  </Animated.View>
                </Pressable>
              ) : (
                <Fragment />
              )}
            </View>

            <About />
            <TimeLine />
          </ScrollView>
        </View>
      )}

      {betAction && (
        <BetDialog
          toWinAmount={toWinAmount || 0}
          betAmount={betAmount}
          isOpen={Boolean(betAction)}
          eventName={detailEvent?.metadata?.title || ''}
          sticker={selectedMarketBet?.metadata?.title || ''}
          betAction={betAction}
          totalBetAmount={0}
          onBet={handleBet}
          onClose={handleClose}
          onAmountBet={(value) => setBetAmount(value)}
          errorMessage={messageError}
          betStatus={betStatus}
          chance={chance}
          pricePerShare={pricePerShare}
          shares={shares}
          totalCost={totalCost}
          refund={refund}
          fee={fee}
        />
      )}
    </SafeAreaView>
  )
}

export default DetailScreen

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  headerContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 10,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 24,
    paddingBottom: 40,
  },
  contentWrapper: {
    gap: 20,
  },
  sectionTitle: {
    fontSize: 14,
    lineHeight: 18,
  },
  listWrapper: {
    gap: 18,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemLeft: {
    gap: 2,
    flex: 1,
    maxWidth: '50%',
  },
  betTitle: {
    fontSize: 14,
    lineHeight: 18,
    color: '#C0C0C2',
    fontFamily: 'Rubik_400Regular',
  },
  volumeText: {
    fontFamily: 'Rubik_500Medium',
    color: '#747475',
    fontSize: 12,
    lineHeight: 14,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  percentText: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: 'Rubik_700Bold',
    marginRight: 8,
  },
  yesButton: {
    width: 56,
    paddingVertical: 8,
  },
  noButton: {
    width: 56,
    paddingVertical: 8,
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moreText: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Rubik_400Regular',
    color: '#747475',
  },
})
