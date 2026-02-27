import { AppText } from '@/components/app-text'
import { CategoryEnum } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import React, { FC, useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native'
import { FeedTabsEnum } from '..'
import AlphaCard from './AlphaCard'

const AlphaContent: FC<AlphaContentProps> = ({ selectedTab, category, subCategory }) => {
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const onEndReachedCalledDuringMomentum = useRef(true)
  const flatListRef = useRef<FlatList>(null)

  const { listFeedAlpha, setListFeedAlpha } = useEventStore()

  const handleGetEventFeeds = async (pageNum: number, isRefresh = false) => {
    if (loading) return
    if (!isRefresh && !hasMore) return

    try {
      setLoading(true)
      const response = await eventService.getFeedsAlphaService(pageNum, category, subCategory)

      if (response?.feeds) {
        if (isRefresh) {
          setListFeedAlpha(response)
        } else {
          const newFeeds = [...(listFeedAlpha?.feeds || []), ...response.feeds]
          setListFeedAlpha({
            ...response,
            feeds: newFeeds,
          })
        }

        setHasMore(pageNum < (response.totalPages || 1))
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
  }, [loading, hasMore, page])

  const handleRefresh = useCallback(() => {
    if (loading) return

    setRefreshing(true)
    setPage(1)
    setHasMore(true)
    onEndReachedCalledDuringMomentum.current = true
    handleGetEventFeeds(1, true)
  }, [loading])

  useEffect(() => {
    if (selectedTab !== FeedTabsEnum.Alpha) return

    handleGetEventFeeds(1, true)
  }, [category, subCategory, selectedTab])

  const renderFooter = () => {
    if (!loading) return null

    return (
      <View
        style={{ alignItems: 'center', flexDirection: 'row', gap: 12, justifyContent: 'center', paddingBottom: 16 }}
      >
        <ActivityIndicator size="small" color="#fff" />
        <Text style={{ color: '#999', marginTop: 8, fontSize: 12, fontFamily: 'Rubik_500Medium' }}>
          Loading more events...
        </Text>
      </View>
    )
  }

  return listFeedAlpha?.feeds && listFeedAlpha?.feeds.length > 0 ? (
    <FlatList
      ref={flatListRef}
      data={listFeedAlpha?.feeds || []}
      renderItem={({ item }) => <AlphaCard alphaCardData={item} />}
      keyExtractor={(item, index) => `${item.id}-${index}`}
      contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 20 }}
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
    />
  ) : (
    <AppText
      style={{ fontSize: 14, textAlign: 'center', paddingTop: 12, color: '#8D8E8F', fontFamily: 'Rubik_500Medium' }}
    >
      New events on the way...
    </AppText>
  )
}

export default AlphaContent

interface AlphaContentProps {
  category: CategoryEnum
  selectedTab: FeedTabsEnum
  subCategory?: string
}

const styles = StyleSheet.create({})
