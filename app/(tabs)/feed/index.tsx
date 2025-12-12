/* eslint-disable react-hooks/exhaustive-deps */
import { ForeseeLogo } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { eventService } from '@/services/event-service'
import { userService } from '@/services/user-service'
import { useEventStore } from '@/stores/event-store'
import { isNil } from 'lodash'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, Text, View } from 'react-native'
import RulesDialog from '../campaign/components/RulesDialog'
import Post from './components/Post'

export default function TabsDemoScreen() {
  const analytics = useFirebaseAnalytics()

  const { listFeeds, setListFeeds } = useEventStore()

  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const onEndReachedCalledDuringMomentum = useRef(true)
  const flatListRef = useRef<FlatList>(null)
  const [activeRules, setActiveRules] = useState<string | undefined>(undefined)

  const handleGetBalance = async () => {
    await userService.fetchWalletBalances()
  }

  const handleGetEventFeeds = async (pageNum: number, isRefresh = false) => {
    if (loading) return
    if (!isRefresh && !hasMore) return

    try {
      setLoading(true)
      const response = await eventService.getFeedsService(pageNum)

      if (response?.feeds) {
        if (isRefresh) {
          setListFeeds(response)
          analytics.logHomeScreenBetAction({ feed_type: 'trending', item_count: response.feeds.length }, 'feed_view')
        } else {
          const newFeeds = [...(listFeeds?.feeds || []), ...response.feeds]
          setListFeeds({
            ...response,
            feeds: newFeeds,
          })
          analytics.logHomeScreenBetAction({ feed_type: 'trending', item_count: newFeeds.length }, 'feed_view')
        }

        setHasMore(pageNum < (response.totalPages || 1))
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
    handleGetEventFeeds(1, true)
    handleGetBalance()
  }, [])

  useEffect(() => {
    analytics.logNavigationButtonAction({ screen_name: 'feed' }, 'screen_view')
  }, [])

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

  return (
    <View style={{ paddingHorizontal: 0, flex: 1, gap: 16, paddingTop: 40, paddingBottom: 0 }}>
      <View
        style={{
          flexDirection: 'row',
          gap: 12,
          alignItems: 'center',
          paddingHorizontal: 24,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderColor: '#282829',
        }}
      >
        <AppImage source={ForeseeLogo} style={{ width: 40, height: 40, borderRadius: 1000 }} />

        <AppButton title="For you" style={{ width: 78, height: 40, paddingVertical: 0 }} />
      </View>

      <FlatList
        ref={flatListRef}
        data={listFeeds?.feeds || []}
        renderItem={({ item }) => <Post postEvent={item} onActiveRules={(rules) => setActiveRules(rules)} />}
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

      {activeRules && (
        <RulesDialog isOpen={!isNil(activeRules)} onClose={() => setActiveRules(undefined)} rules={activeRules} />
      )}
    </View>
  )
}
