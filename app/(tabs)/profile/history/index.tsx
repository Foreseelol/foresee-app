import { AppText } from '@/components/app-text'
import { ArrowUpIcon } from '@/components/icons'
import { SupportedTokenEnum } from '@/models/common.model'
import { userService } from '@/services/user-service'
import { TransactionType, UserHistoryItem, useUserStore } from '@/stores/user-store'
import { router } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { ActivityIndicator } from 'react-native-paper'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ASSET_CONFIG } from '@/constants/trading.const'
import CampaignRow from './_component/CampaignRow'
import FunRow from './_component/FunRow'
import HistoryFilter, { FilterEnum } from './_component/HistoryFilter'
import PositionRow from './_component/PositionRow'

const PAGE_SIZE = 10

const RENDERABLE_TYPES = new Set([
  TransactionType.WITHDRAW_FUNDS,
  TransactionType.DEPOSIT_FUNDS,
  TransactionType.BUY_JUPITER_ORDER,
  TransactionType.CLAIM_JUPITER_POSITION,
  TransactionType.REFUND,
  TransactionType.SELL_JUPITER_ORDER,
  TransactionType.LOST_JUPITER_POSITION,
  TransactionType.CLAIM_TICKET,
  TransactionType.LOST_TICKET,
  TransactionType.PURCHASE_TICKET,
])

const HistoryScreen = () => {
  const { setUserHistory } = useUserStore()

  const [historyData, setHistoryData] = useState<UserHistoryItem[]>([])
  const [filter, setFilter] = useState(FilterEnum.All)
  const [assetPricesBySymbol, setAssetPricesBySymbol] = useState<Record<string, number>>({
    [SupportedTokenEnum.USDC]: 1,
    [SupportedTokenEnum.JUP_USD]: 1,
  })
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const flatListRef = useRef<FlatList>(null)
  const flatListHeightRef = useRef(0)
  const contentHeightRef = useRef(0)

  const stateRef = useRef({
    isLoading: false,
    hasMore: true,
    page: 1,
    filter: FilterEnum.All,
  })

  const filterRenderable = (data: UserHistoryItem[]) =>
    data.filter((item) => RENDERABLE_TYPES.has(item.transactionType))

  const fetchHistory = async (pageNum: number, isRefresh = false) => {
    const state = stateRef.current

    if (state.isLoading) return
    if (!isRefresh && !state.hasMore) return

    state.isLoading = true
    setLoading(true)

    try {
      const response = await userService.getUserHistoryService(state.filter, pageNum, PAGE_SIZE)

      if (response?.data) {
        const filtered = filterRenderable(response.data)

        if (isRefresh) {
          setHistoryData(filtered)
        } else {
          setHistoryData((prev) => [...prev, ...filtered])
        }

        setUserHistory(response)

        state.hasMore = pageNum < response.totalPages
        state.page = pageNum

        if (state.hasMore && contentHeightRef.current <= flatListHeightRef.current) {
          state.isLoading = false
          await fetchHistory(pageNum + 1)
          return
        }
      }
    } catch (error) {
      console.error('Error loading history:', error)
    } finally {
      state.isLoading = false
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleScroll = (e: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent
    const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y

    if (distanceFromBottom < 100) {
      const state = stateRef.current
      if (!state.isLoading && state.hasMore) {
        fetchHistory(state.page + 1)
      }
    }
  }

  const handleRefresh = useCallback(() => {
    const state = stateRef.current
    if (state.isLoading) return

    setRefreshing(true)
    state.page = 1
    state.hasMore = true
    fetchHistory(1, true)
  }, [])

  const handleFilterChange = useCallback((value: FilterEnum) => {
    const state = stateRef.current
    if (state.isLoading) return

    state.filter = value
    state.page = 1
    state.hasMore = true
    setFilter(value)
    setHistoryData([])
    fetchHistory(1, true)
  }, [])

  useEffect(() => {
    stateRef.current.filter = filter
    stateRef.current.page = 1
    stateRef.current.hasMore = true
    fetchHistory(1, true)
  }, [])

  useEffect(() => {
    let isMounted = true

    const fetchAssetPrices = async () => {
      const baseAsset = ASSET_CONFIG[SupportedTokenEnum.USDC]
      const entries = Object.values(ASSET_CONFIG).filter(
        (asset) => asset.symbol !== SupportedTokenEnum.USDC && asset.symbol !== SupportedTokenEnum.JUP_USD,
      )

      try {
        const priceResults = await Promise.all(
          entries.map(async (asset) => {
            const oneAssetInSmallestUnit = Math.pow(10, asset.decimals)
            const price = await userService.convertTokenPrice(
              asset.address,
              baseAsset.address,
              oneAssetInSmallestUnit,
              baseAsset.decimals,
            )

            return [asset.symbol, price || 0] as const
          }),
        )

        if (!isMounted) return

        setAssetPricesBySymbol((prev) => {
          const next = { ...prev }
          priceResults.forEach(([symbol, price]) => {
            next[symbol] = price
          })
          return next
        })
      } catch (error) {
        console.error('Error loading asset prices:', error)
      }
    }

    fetchAssetPrices()

    return () => {
      isMounted = false
    }
  }, [])

  const renderFooter = () => {
    if (!loading) return null
    return (
      <View
        style={{ alignItems: 'center', flexDirection: 'row', gap: 12, justifyContent: 'center', paddingBottom: 16 }}
      >
        <ActivityIndicator size="small" color="#fff" />
        <Text style={{ color: '#999', marginTop: 8, fontSize: 12, fontFamily: 'Rubik_500Medium' }}>
          Loading more...
        </Text>
      </View>
    )
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ArrowUpIcon width={24} height={24} color="#FFFFFF" />
            <AppText style={styles.backText}>History</AppText>
          </Pressable>

          <HistoryFilter filter={filter} onFilter={handleFilterChange} />
        </View>

        <FlatList
          ref={flatListRef}
          data={historyData}
          renderItem={({ item }: { item: UserHistoryItem }) => {
            if (
              item.transactionType === TransactionType.WITHDRAW_FUNDS ||
              item.transactionType === TransactionType.DEPOSIT_FUNDS
            ) {
              return <FunRow data={item} assetPricesBySymbol={assetPricesBySymbol} />
            } else if (
              item.transactionType === TransactionType.BUY_JUPITER_ORDER ||
              item.transactionType === TransactionType.CLAIM_JUPITER_POSITION ||
              item.transactionType === TransactionType.REFUND ||
              item.transactionType === TransactionType.SELL_JUPITER_ORDER ||
              item.transactionType === TransactionType.LOST_JUPITER_POSITION
            ) {
              return <PositionRow data={item} />
            } else if (
              item.transactionType === TransactionType.CLAIM_TICKET ||
              item.transactionType === TransactionType.LOST_TICKET ||
              item.transactionType === TransactionType.PURCHASE_TICKET
            ) {
              return <CampaignRow data={item} />
            } else {
              return null
            }
          }}
          keyExtractor={(item) => item.signature}
          contentContainerStyle={{ padding: 15, gap: 15 }}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onLayout={(e) => {
            flatListHeightRef.current = e.nativeEvent.layout.height
          }}
          onContentSizeChange={(_, h) => {
            contentHeightRef.current = h
          }}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListFooterComponent={renderFooter}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
        />
      </View>
    </SafeAreaView>
  )
}

export default HistoryScreen

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  headerContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 24,
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  backText: {
    fontSize: 14,
    lineHeight: 16,
  },
})
