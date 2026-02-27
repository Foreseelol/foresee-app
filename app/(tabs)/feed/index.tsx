/* eslint-disable react-hooks/exhaustive-deps */
import { ForeseeLogo } from '@/assets/images'
import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { FilterIcon } from '@/components/icons'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { CategoryEnum, JupiterEventEsportsSubcategory, JupiterEventSportsSubcategory } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { userService } from '@/services/user-service'
import { useEventStore } from '@/stores/event-store'
import { isNil } from 'lodash'
import React, { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native'
import RulesDialog from '../campaign/components/RulesDialog'
import AlphaContent from './components/AlphaContent'
import DiscoverContent from './components/DiscoverContent'
import FilterDropdown from './components/FilterDropdown'
import Post from './components/Post'
import SearchDiscover from './components/SearchDiscover'
import Subcategory from './components/Subcategory'
import TradingActive from './components/TradingActive'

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
  const [selectedTab, setSelectedTab] = useState(FeedTabsEnum.Discover)

  const [category, setCategory] = useState(CategoryEnum.All)
  const [subcategory, setSubcategory] = useState<string | undefined>()

  const [isShowCategoryDiscover, setIsShowCategoryDiscover] = useState(false)

  const subcategories = useMemo(() => {
    let subcategories: string[] = []
    if (category === CategoryEnum.Sport) {
      const list = Object.values(JupiterEventSportsSubcategory)

      subcategories = [...list]
    } else if (category === CategoryEnum.Esports) {
      const list = Object.values(JupiterEventEsportsSubcategory)

      subcategories = [...list]
    }

    return subcategories
  }, [category])

  const handleGetBalance = async () => {
    await userService.fetchWalletBalances(true)
  }

  const handleGetEventFeeds = async (pageNum: number, isRefresh = false) => {
    if (loading) return
    if (!isRefresh && !hasMore) return

    try {
      setLoading(true)
      const response = await eventService.getFeedsService(pageNum, category, subcategory)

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
    if (selectedTab !== FeedTabsEnum.ForYou) return
    handleGetEventFeeds(1, true)
  }, [category, subcategory, selectedTab])

  useEffect(() => {
    analytics.logNavigationButtonAction({ screen_name: 'feed' }, 'screen_view')
    handleGetBalance()
  }, [])

  useEffect(() => {
    if (selectedTab !== FeedTabsEnum.Discover) return
    eventService.getCategoriesMarketsService()
  }, [selectedTab])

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
    <View style={{ paddingHorizontal: 0, flex: 1, paddingBottom: 0 }}>
      <View
        style={{
          flexDirection: 'row',
          gap: 12,
          alignItems: 'center',
          paddingHorizontal: 24,
          paddingBottom: 16,
          borderBottomWidth: 1,
          borderColor: '#282829',
          justifyContent: 'space-between',
          width: '100%',
          backgroundColor: '#000000',
          position: 'relative',
          zIndex: 100,
          paddingTop: 40,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <AppImage source={ForeseeLogo} style={{ width: 40, height: 40, borderRadius: 1000 }} />

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {Object.values(FeedTabsEnum).map((item, index) => (
              <AppButton
                key={index}
                title={item}
                style={{ width: 78, height: 40, paddingVertical: 0 }}
                variant={selectedTab === item ? 'primary' : 'grey'}
                onPress={() => setSelectedTab(item)}
              />
            ))}
          </View>
        </View>

        <View>
          {selectedTab === FeedTabsEnum.Discover ? (
            <TouchableOpacity
              style={[
                {
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderWidth: 1,
                  position: 'relative',
                  backgroundColor: isShowCategoryDiscover ? '#282829' : '#0F0F0F',
                  borderColor: isShowCategoryDiscover ? '#2F6BFF' : '#424242',
                },
              ]}
              onPress={() => setIsShowCategoryDiscover(!isShowCategoryDiscover)}
            >
              <FilterIcon style={{ width: 24, height: 24 }} color={isShowCategoryDiscover ? '#2F6BFF' : '#C0C0C2'} />
            </TouchableOpacity>
          ) : (
            <FilterDropdown
              selectedCategory={category}
              onSelectCategory={(value) => {
                setSubcategory(undefined)
                setCategory(value)
              }}
            />
          )}
        </View>
      </View>

      <View style={{ flex: 1, paddingBottom: isShowCategoryDiscover ? 60 : 0 }}>
        {selectedTab === FeedTabsEnum.Discover ? (
          <DiscoverContent isShowCategoryDiscover={isShowCategoryDiscover} selectedTab={selectedTab} />
        ) : (
          <View>
            {subcategories?.length > 0 ? (
              <Subcategory
                subcategories={subcategories}
                selectedSubcategory={subcategory}
                onSelectSubcategory={(value) => setSubcategory(value)}
              />
            ) : (
              <Fragment />
            )}

            <TradingActive />

            {selectedTab === FeedTabsEnum.Alpha ? (
              <AlphaContent category={category} subCategory={subcategory} selectedTab={selectedTab} />
            ) : listFeeds?.feeds && listFeeds?.feeds.length > 0 ? (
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
            ) : (
              <AppText
                style={{
                  fontSize: 14,
                  textAlign: 'center',
                  paddingTop: 12,
                  color: '#8D8E8F',
                  fontFamily: 'Rubik_500Medium',
                }}
              >
                New events on the way...
              </AppText>
            )}
          </View>
        )}
      </View>

      <SearchDiscover />

      {activeRules && (
        <RulesDialog isOpen={!isNil(activeRules)} onClose={() => setActiveRules(undefined)} rules={activeRules} />
      )}
    </View>
  )
}

export enum FeedTabsEnum {
  Discover = 'Discover',
  ForYou = 'For you',
  Alpha = 'Alpha',
}
