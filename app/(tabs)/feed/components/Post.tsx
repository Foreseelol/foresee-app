import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { JUPUSD_ASSET_ID } from '@/constants/app.const'
import { ASSET_CONFIG } from '@/constants/trading.const'
import { useUserData } from '@/hooks/use-user-data'
import useEvent from '@/hooks/useEvent'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { useOrderBookCalculation } from '@/hooks/useOrderBookCalculation'
import { PositionSummaryTabsEnum } from '@/models/common.model'
import { FeedInterface, JupiterOrderBookData } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import { useUserStore } from '@/stores/user-store'
import { retryUntilFeedUpdated } from '@/utils/common.utils'
import { router } from 'expo-router'
import { isNil } from 'lodash'
import React, { FC, Fragment, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import BestProgress from './BestProgress'
import BetDialog from './BetDialog'
import EventCardFooter from './EventCardFooter'
import PostInfo from './PostInfo'

const Post: FC<PostProps> = ({ postEvent }) => {
  const analytics = useFirebaseAnalytics()

  const { handleCreateOrderEvent } = useEvent()
  const { setSelectedPositionTab } = useUserStore()
  const { refreshWalletBalancesData, userProfile } = useUserData()
  const { setListFeeds, listFeeds, tradingActive, minimumBetAmount } = useEventStore()

  const [betAmount, setBetAmount] = useState(String(minimumBetAmount))
  const [betStatus, setBetStatus] = useState<ActionStatusEnum | undefined>(undefined)
  const [betAction, setBetAction] = useState<'yes' | 'no' | undefined>()
  const [messageError, setMessageError] = useState('')
  const [jupiterOrderBook, setJupiterOrderBook] = useState<JupiterOrderBookData | null>(null)

  const relatedMarkets = useMemo(() => {
    return postEvent.relatedMarkets[0]
  }, [postEvent])

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const { betYesPercent, betNoPercent, startTime, currentTime, totalBetInfo, closeTime } = useMemo(() => {
    const totalBetInfo = [...relatedMarkets.topYesUsers, ...relatedMarkets.topNoUsers]
      .sort((a, b) => a.positionSize - b.positionSize)
      .slice(0, 2)

    const totalBet = relatedMarkets.volume || 0

    const startTime = relatedMarkets.marketMetadata.openTime
    const closeTime = relatedMarkets.marketMetadata.closeTime
    const currentTime = Date.now()

    if (totalBet === 0) {
      return {
        betYesPercent: 50,
        betNoPercent: 50,
        betYesInfo: [],
        betNoInfo: [],
        startTime,
        currentTime,
        totalBetInfo,
        closeTime,
      }
    }

    const betYesPercent = Math.floor(((relatedMarkets.volumeYes || 0) / totalBet) * 100)
    const betNoPercent = 100 - betYesPercent

    return {
      betYesPercent,
      betNoPercent,
      startTime,
      currentTime,
      closeTime,
      totalBetInfo,
    }
  }, [relatedMarkets])

  const { toWinAmount, chance, pricePerShare, shares, totalCost, refund, fee } = useOrderBookCalculation(
    jupiterOrderBook,
    betAmount,
    betAction,
  )

  const handleBet = async () => {
    if (!walletAddress) return
    const analyticData = {
      amount: Number(betAmount),
      bet_side: betAction,
      currency: ASSET_CONFIG.USDC.symbol,
      event_id: relatedMarkets.jupiterEventId,
      market_id: relatedMarkets.jupiterMarketId,
      feed_id: postEvent.id,
    }

    analytics.logHomeScreenBetAction(analyticData, 'market_bet_initiated')
    try {
      setBetStatus(ActionStatusEnum.Processing)
      const isYes = betAction === 'yes' ? true : false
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

      try {
        const updatedFeed = await retryUntilFeedUpdated(
          async () => (await eventService.getFeedByIdService(postEvent.id)) as FeedInterface,
          postEvent,
          5000,
        )

        if (updatedFeed && listFeeds?.feeds) {
          const updatedListFeeds = listFeeds?.feeds?.map((feed) => {
            if (feed.id === postEvent.id) {
              return updatedFeed
            }
            return feed
          })

          setListFeeds({ ...listFeeds, feeds: updatedListFeeds as FeedInterface[] })
        }
      } catch (retryError: any) {
        console.error('❌ Retry getFeedById failed', retryError)
        await analytics.logCustomEvent(
          {
            messageError: retryError.message,
          },
          'retry_feed_by_id_failed',
        )
      }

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
    setBetAction(undefined)

    if (betStatus === ActionStatusEnum.Success) {
      setSelectedPositionTab(PositionSummaryTabsEnum.OpenOrder)
      router.push('/(tabs)/profile')
    }
  }

  useEffect(() => {
    if (betAction !== undefined) {
      refreshWalletBalancesData()
    }
  }, [betAction])

  useEffect(() => {
    if (isNil(betAction) || !relatedMarkets.jupiterMarketId) return

    handleGetJupiterOrderBook()
  }, [betAction, relatedMarkets.jupiterMarketId])

  useEffect(() => {
    setBetAmount(String(minimumBetAmount))
  }, [minimumBetAmount])

  return (
    <View style={styles.container}>
      <PostInfo postEvent={postEvent} />

      <View style={styles.eventContainer}>
        <View style={styles.headerContainer}>
          <AppText style={styles.title}>{relatedMarkets?.eventMetadata.title}</AppText>
          <AppText style={styles.subtitle}>{relatedMarkets?.question}</AppText>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <AppText style={styles.chanceText}>{betYesPercent}% chance</AppText>

          {/* <Pressable
            style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}
            onPress={() => {
              analytics.logNavigationButtonAction({ button_name: 'Open rules feed' }, 'button_click')
              onActiveRules(relatedMarkets.criteria || '')
            }}
          >
            <InformationIcon width={16} height={16} color="#A7A7A8" />
          </Pressable> */}
        </View>

        {isNil(postEvent?.postMedia) || postEvent?.postMedia?.length === 0 ? (
          <AppImage source={relatedMarkets?.eventMetadata?.imageUrl} style={styles.image} />
        ) : (
          <Fragment />
        )}

        <BestProgress betYesPercent={betYesPercent} betNoPercent={betNoPercent} />

        <View style={styles.votingContainer}>
          <View style={styles.voteOption}>
            <AppButton
              variant="green"
              title="Yes"
              onPress={() => {
                analytics.logNavigationButtonAction({ button_name: 'Bet Yes Feed' }, 'button_click')
                setBetAction('yes')
              }}
              disabled={
                (relatedMarkets.userPositions[0]?.amount > 0 && relatedMarkets.userPositions[0]?.isYes === false) ||
                !tradingActive
              }
            />
            {/* {startTime > currentTime ? (
              <Fragment />
            ) : (
              <View style={styles.voteInfo}>
                <AppText style={styles.votedText}>{`${relatedMarkets?.totalUsersYes || 0} Voted`}</AppText>
                <AppText style={styles.yesText}>Yes</AppText>
                <View style={styles.emptyRow}>
                  {relatedMarkets?.topYesUsers?.map((item: any, index: number) => (
                    <AppImage
                      key={index}
                      source={item.avatarUrl}
                      style={[styles.avatarSmall, { marginLeft: index === 0 ? 0 : -6 }]}
                    />
                  ))}
                </View>
              </View>
            )} */}
          </View>

          <View style={styles.voteOption}>
            <AppButton
              title="No"
              onPress={() => {
                analytics.logNavigationButtonAction({ button_name: 'Bet No Feed' }, 'button_click')
                setBetAction('no')
              }}
              disabled={
                (relatedMarkets.userPositions[0]?.amount > 0 && relatedMarkets.userPositions[0]?.isYes === true) ||
                !tradingActive
              }
            />
            {/* {startTime > currentTime ? (
              <Fragment />
            ) : (
              <View style={styles.voteInfo}>
                <AppText style={styles.votedText}>{`${relatedMarkets?.totalUsersNo} Voted`}</AppText>
                <AppText style={styles.noText}>No</AppText>
                <View style={styles.emptyRow}>
                  {relatedMarkets?.topNoUsers?.map((item: any, index: number) => (
                    <AppImage
                      key={index}
                      source={item.avatarUrl}
                      style={[styles.avatarSmall, { marginLeft: index === 0 ? 0 : -6 }]}
                    />
                  ))}
                </View>
              </View>
            )} */}
          </View>
        </View>

        <EventCardFooter
          totalBetInfo={totalBetInfo}
          closeTime={closeTime}
          volume={relatedMarkets.volume}
          totalBet={relatedMarkets.totalUsersNo + relatedMarkets.totalUsersYes}
        />
      </View>

      {betAction && (
        <BetDialog
          toWinAmount={toWinAmount || 0}
          betAmount={betAmount}
          isOpen={!isNil(betAction)}
          betStatus={betStatus}
          eventName={relatedMarkets?.eventMetadata.title}
          sticker={relatedMarkets.question}
          betAction={betAction}
          totalBetAmount={relatedMarkets.userPositions[0]?.totalCost}
          chance={chance}
          pricePerShare={pricePerShare}
          shares={shares}
          totalCost={totalCost}
          refund={refund}
          fee={fee}
          onBet={handleBet}
          onClose={handleClose}
          onAmountBet={(value) => setBetAmount(value)}
          errorMessage={messageError}
        />
      )}
    </View>
  )
}

export default Post

interface PostProps {
  postEvent: FeedInterface
  onActiveRules: (rules: string) => void
}

export enum ActionStatusEnum {
  Processing = 'Precessing',
  Success = 'Success',
  Error = 'Error',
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
    gap: 12,
  },
  headerContainer: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    maxWidth: '75%',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 18,
    color: '#C0C0C2',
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
  image: {
    width: '100%',
    aspectRatio: 1 / 1,
    borderRadius: 16,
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
