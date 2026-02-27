import { JUPUSD_ASSET_ID } from '@/constants/app.const'
import { ASSET_CONFIG } from '@/constants/trading.const'
import { useUserData } from '@/hooks/use-user-data'
import useEvent from '@/hooks/useEvent'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { useOrderBookCalculation } from '@/hooks/useOrderBookCalculation'
import { JupiterEvent, JupiterMarket, JupiterOrderBookData } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import { useUserStore } from '@/stores/user-store'
import { isNil } from 'lodash'
import React, { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, Text, View } from 'react-native'
import { ActivityIndicator } from 'react-native-paper'
import { FeedTabsEnum } from '..'
import BetDialog, { ActionStatusEnum } from './BetDialog'
import DiscoverCard from './DiscoverCard'
import DiscoverFilter from './DiscoverFilter'
import TradingActive from './TradingActive'

interface DiscoverContentProps {
  isShowCategoryDiscover: boolean
  selectedTab: FeedTabsEnum
}

const DiscoverContent: FC<DiscoverContentProps> = ({ selectedTab, isShowCategoryDiscover }) => {
  const onEndReachedCalledDuringMomentum = useRef(true)

  const analytics = useFirebaseAnalytics()
  const { handleCreateOrderEvent } = useEvent()
  const { userProfile } = useUserStore()
  const { refreshWalletBalancesData } = useUserData()
  const { tradingActive, discoverEvent, minimumBetAmount, setDiscoverEvent } = useEventStore()
  const [loading, setLoading] = useState(false)

  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSubCategory, setSelectedSubCategory] = useState('')
  const [sortBy, setSortBy] = useState<'volume' | 'beginAt'>('volume')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  const [messageError, setMessageError] = useState('')
  const [betAmount, setBetAmount] = useState(String(minimumBetAmount))
  const [betAction, setBetAction] = useState<'yes' | 'no' | undefined>()
  const [selectedEventBet, setSelectedEventBet] = useState<JupiterEvent | undefined>()
  const [selectedMarketBet, setSelectedMarketBet] = useState<JupiterMarket | undefined>()
  const [betStatus, setBetStatus] = useState<ActionStatusEnum | undefined>(undefined)
  const [jupiterOrderBook, setJupiterOrderBook] = useState<JupiterOrderBookData | null>(null)

  const PAGE_SIZE = 10

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const handleGetEventFeeds = async (pageNum: number, isRefresh = false) => {
    if (loading && !isRefresh) return
    if (!isRefresh && !hasMore) return

    try {
      setLoading(true)

      const start = pageNum * PAGE_SIZE
      const end = start + PAGE_SIZE

      const params: any = {
        provider: 'polymarket' as const,
        includeMarkets: true,
        start,
        end,
        sortBy,
        sortDirection,
      }

      if (selectedCategory && selectedCategory !== 'all') {
        if (selectedCategory === 'Live') {
          params.filter = 'live'
        } else {
          params.category = selectedCategory
        }
      }

      if (selectedSubCategory) {
        if (selectedSubCategory === 'all') {
          params.subcategory = undefined
        } else {
          params.subcategory = selectedSubCategory
        }
      }

      const response = await eventService.getDiscoverEventsService(params)

      if (response?.data) {
        if (isRefresh) {
          setDiscoverEvent(response)
        } else {
          const newData = {
            data: [...(discoverEvent?.data || []), ...response.data],
            pagination: response.pagination,
          }
          setDiscoverEvent(newData)
        }

        setHasMore(response.pagination.hasNext)
      }

      await eventService.checkTradingActiveService()
    } catch (error) {
      console.error('Error loading feeds:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleLoadMore = useCallback(() => {
    if (onEndReachedCalledDuringMomentum.current) return
    if (loading) return
    if (!hasMore) return

    const nextPage = page + 1
    setPage(nextPage)
    handleGetEventFeeds(nextPage)
    onEndReachedCalledDuringMomentum.current = true
  }, [loading, hasMore, page, selectedCategory, selectedSubCategory, sortBy, sortDirection])

  const handleRefresh = useCallback(() => {
    if (loading) return

    setRefreshing(true)
    setPage(0)
    setHasMore(true)
    onEndReachedCalledDuringMomentum.current = true
    handleGetEventFeeds(0, true)
  }, [selectedCategory, selectedSubCategory, sortBy, sortDirection])

  useEffect(() => {
    if (selectedTab !== FeedTabsEnum.Discover) return

    setPage(0)
    setHasMore(true)
    setDiscoverEvent({ data: [], pagination: { start: 0, end: 0, total: 0, hasNext: false } })
    handleGetEventFeeds(0, true)
  }, [selectedTab, selectedCategory, selectedSubCategory, sortBy, sortDirection])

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

  useEffect(() => {
    if (isNil(betAction) || !selectedMarketBet?.marketId) return

    handleGetJupiterOrderBook()
  }, [betAction, selectedMarketBet])

  const renderFooter = () => {
    if (!loading) return null

    return (
      <View
        style={{ alignItems: 'center', flexDirection: 'row', gap: 12, justifyContent: 'center', paddingBottom: 16 }}
      >
        <ActivityIndicator size="small" color="#fff" />
        <Text style={{ color: '#999', marginTop: 8, fontSize: 12, fontFamily: 'Rubik_500Medium' }}>
          Loading events...
        </Text>
      </View>
    )
  }

  const handleClose = () => {
    setBetAction(undefined)
    setSelectedEventBet(undefined)
    setSelectedMarketBet(undefined)
    setBetStatus(undefined)
    setBetAmount(String(minimumBetAmount))
  }

  const handleBet = async () => {
    if (!walletAddress || !selectedEventBet?.eventId || !selectedMarketBet?.marketId) return
    const analyticData = {
      amount: Number(betAmount),
      bet_side: betAction,
      currency: ASSET_CONFIG.USDC.symbol,
      event_id: selectedEventBet?.eventId,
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
        eventId: selectedEventBet?.eventId,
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

  const renderEmpty = () => {
    if (loading) return null

    return (
      <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
        <Text style={{ color: '#999', fontSize: 14, fontFamily: 'Rubik_400Regular' }}>No events found</Text>
      </View>
    )
  }

  return (
    <View style={{ paddingBottom: !tradingActive ? 96 : 16, gap: 14 }}>
      {isShowCategoryDiscover && (
        <DiscoverFilter
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedSubCategory={selectedSubCategory}
          setSelectedSubCategory={setSelectedSubCategory}
          sortBy={sortBy}
          setSortBy={setSortBy}
          sortDirection={sortDirection}
          setSortDirection={setSortDirection}
        />
      )}

      <TradingActive />

      <FlatList
        keyExtractor={(item, index) => `${item.eventId}-${index}`}
        data={discoverEvent?.data || []}
        renderItem={({ item }) => (
          <DiscoverCard
            cardData={item}
            onBet={({ betAction, market }) => {
              setBetAction(betAction)
              setSelectedMarketBet(market)
              setSelectedEventBet(item)
            }}
          />
        )}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: isShowCategoryDiscover ? 0 : 16,
          paddingBottom: isShowCategoryDiscover ? 80 : 40,
          gap: 14,
        }}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        onMomentumScrollBegin={() => {
          onEndReachedCalledDuringMomentum.current = false
        }}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        maintainVisibleContentPosition={{
          minIndexForVisible: 1,
          autoscrollToTopThreshold: 10,
        }}
        removeClippedSubviews={false}
      />

      {betAction && (
        <BetDialog
          toWinAmount={toWinAmount || 0}
          betAmount={betAmount}
          isOpen={Boolean(betAction)}
          eventName={selectedEventBet?.metadata?.title || ''}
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
    </View>
  )
}

export default DiscoverContent
