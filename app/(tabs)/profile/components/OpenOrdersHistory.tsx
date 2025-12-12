/* eslint-disable react-hooks/exhaustive-deps */
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { JupiterOpenOrderInterface } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { FlatList, Text, View } from 'react-native'
import { ActivityIndicator } from 'react-native-paper'
import OpenOrderCard from './OpenOrderCard'

const OpenOrdersHistory = () => {
  const analytics = useFirebaseAnalytics()
  const { setOpenOrdersHistory, openOrdersHistory } = useEventStore()

  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const onEndReachedCalledDuringMomentum = useRef(true)
  const flatListRef = useRef<FlatList>(null)

  const handleGetOpenOrdersHistory = async (pageNum: number, isRefresh = false) => {
    if (loading) return
    if (!isRefresh && !hasMore) return

    try {
      setLoading(true)
      const response = await eventService.getJupiterOrdersService(pageNum)

      const filterPositions = response?.orders?.filter((item) => item.amount > 0) || []

      const newData = {
        ...response,
        orders: filterPositions,
        limit: response?.limit || 100,
        page: response?.page || 1,
        total: response?.total || 0,
        totalPages: response?.totalPages || 0,
      }

      if (newData && newData?.orders && newData?.orders?.length > 0) {
        if (isRefresh) {
          setOpenOrdersHistory(newData)
          analytics.logPositionAction({ position_count: newData.orders.length }, 'open_orders_view')
        } else {
          const positions = [...(openOrdersHistory?.orders || []), ...newData.orders]
          setOpenOrdersHistory({
            ...newData,
            orders: positions,
          })
          analytics.logPositionAction({ position_count: positions.length }, 'open_orders_view')
        }

        setHasMore(pageNum < (newData.totalPages || 1))
      } else {
        setOpenOrdersHistory(null)
      }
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
    handleGetOpenOrdersHistory(nextPage)
    onEndReachedCalledDuringMomentum.current = true
  }, [loading, hasMore, page])

  const handleRefresh = useCallback(() => {
    if (loading) return

    setRefreshing(true)
    setPage(1)
    setHasMore(true)
    onEndReachedCalledDuringMomentum.current = true
    handleGetOpenOrdersHistory(1, true)
  }, [loading])

  useEffect(() => {
    handleGetOpenOrdersHistory(1, true)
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
    <>
      <FlatList
        ref={flatListRef}
        data={openOrdersHistory?.orders || []}
        renderItem={({ item }: { item: JupiterOpenOrderInterface }) => <OpenOrderCard dataCard={item} />}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={{ paddingBottom: 40, gap: 20 }}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        onMomentumScrollBegin={() => {
          onEndReachedCalledDuringMomentum.current = false
        }}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListFooterComponent={renderFooter}
        showsVerticalScrollIndicator={false}
        maintainVisibleContentPosition={{
          minIndexForVisible: 1,
          autoscrollToTopThreshold: 10,
        }}
        removeClippedSubviews={false}
        nestedScrollEnabled={true}
      />
    </>
  )
}

export default OpenOrdersHistory
