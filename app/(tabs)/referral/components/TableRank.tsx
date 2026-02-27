/* eslint-disable react-hooks/exhaustive-deps */
import { Top1Image, Top2Image, Top3Image } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { referralService } from '@/services/referral-service'
import { useReferralStore } from '@/stores/referral-store'
import { formatNumber } from '@/utils/format.utils'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { FlatList, StyleSheet, View } from 'react-native'
import { ActivityIndicator } from 'react-native-paper'

const HistoryHead = () => {
  return (
    <View style={styles.headerContainer}>
      <AppText style={[styles.headerText, styles.rankColumn]}>Rank</AppText>
      <AppText style={[styles.headerText, styles.nameColumn]}>Name</AppText>
      <AppText style={[styles.headerText, styles.invitesColumn]}>Invites</AppText>
      <AppText style={[styles.headerText, styles.volumeColumn]}>Referral Volume</AppText>
    </View>
  )
}

const getRank = (rank: number) => {
  switch (rank) {
    case 1:
      return <AppImage source={Top1Image} style={styles.top1Image} />
    case 2:
      return <AppImage source={Top2Image} style={styles.top2Image} />
    case 3:
      return <AppImage source={Top3Image} style={styles.top3Image} />
    default:
      return <AppText style={styles.rankText}>#{rank}</AppText>
  }
}

const TableRank = () => {
  const flatListRef = useRef<FlatList>(null)
  const onEndReachedCalledDuringMomentum = useRef(true)

  const { rewardReferralLeaderboard, rewardReferralCampaign, setRewardReferralLeaderboard } = useReferralStore()

  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const PAGE_SIZE = 20

  const handleGetRewardReferralLeaderboard = useCallback(
    async (pageNum: number, isRefresh = false) => {
      if (loading) return
      if (!isRefresh && !hasMore) return

      try {
        setLoading(true)
        const response = await referralService.getRewardReferralLeaderboardService(
          pageNum,
          PAGE_SIZE,
          rewardReferralCampaign?.id,
        )

        if (response?.data) {
          if (isRefresh) {
            setRewardReferralLeaderboard(response)
          } else {
            const newData = [...(rewardReferralLeaderboard?.data || []), ...response.data]
            setRewardReferralLeaderboard({
              ...response,
              data: newData,
            })
          }

          setHasMore(pageNum < response.totalPages)
        }
      } catch (error) {
        console.error('Error loading feeds:', error)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [loading, hasMore, rewardReferralCampaign?.id, setRewardReferralLeaderboard, rewardReferralLeaderboard?.data],
  )

  const handleLoadMore = useCallback(() => {
    if (onEndReachedCalledDuringMomentum.current) {
      return
    }
    if (loading) {
      return
    }
    if (!hasMore) {
      return
    }

    const nextPage = page + 1
    setPage(nextPage)
    handleGetRewardReferralLeaderboard(nextPage, false)
    onEndReachedCalledDuringMomentum.current = true
  }, [loading, hasMore, page])

  const handleRefresh = useCallback(() => {
    if (loading) return

    setRefreshing(true)
    setPage(1)
    setHasMore(true)
    onEndReachedCalledDuringMomentum.current = false
    handleGetRewardReferralLeaderboard(1, true)
  }, [loading, handleGetRewardReferralLeaderboard])

  useEffect(() => {
    setPage(1)
    setHasMore(true)
    setRefreshing(false)
    setLoading(false)
    onEndReachedCalledDuringMomentum.current = false

    handleGetRewardReferralLeaderboard(1, true)
  }, [rewardReferralCampaign?.id])

  useEffect(() => {
    if (!loading && !refreshing) {
      const timer = setTimeout(() => {
        onEndReachedCalledDuringMomentum.current = false
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [loading, refreshing])

  const renderFooter = () => {
    if (!loading) return null

    return (
      <View style={styles.footerContainer}>
        <ActivityIndicator size="small" color="#fff" />
        <AppText style={styles.footerText}>Loading more...</AppText>
      </View>
    )
  }

  return (
    <FlatList
      ref={flatListRef}
      ListHeaderComponent={<HistoryHead />}
      data={rewardReferralLeaderboard?.data || []}
      keyExtractor={(item, index) => `${item.rank}-${index}`}
      stickyHeaderIndices={[0]}
      style={styles.flatList}
      contentContainerStyle={styles.flatListContent}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      onMomentumScrollBegin={() => {
        onEndReachedCalledDuringMomentum.current = false
      }}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      ListFooterComponent={renderFooter}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={false}
      renderItem={({ item }) => (
        <View style={styles.rowContainer}>
          <View style={styles.rankColumnContainer}>{getRank(Number(item.rank))}</View>

          <View style={styles.nameColumnContainer}>
            <AppImage source={`https://unavatar.io/x/${item?.twitterHandle}`} style={styles.avatar} />
            <View style={styles.nameInfoContainer}>
              <AppText style={styles.nameText}>{item.displayName}</AppText>
              <AppText style={styles.handleText}>{item.twitterHandle}</AppText>
            </View>
          </View>

          <AppText style={[styles.cellText, styles.invitesColumn]}>{item?.totalRef || 0}</AppText>

          <AppText style={[styles.cellText, styles.volumeColumn]}>${formatNumber(item?.totalVolume || 0)}</AppText>
        </View>
      )}
    />
  )
}

export default TableRank

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 9,
    borderBottomWidth: 1,
    borderColor: '#1F242F',
    backgroundColor: '#000000',
  },
  headerText: {
    fontSize: 11,
    fontFamily: 'Rubik_400Regular',
    color: '#AEB2BA',
    textAlign: 'center',
  },
  rankColumn: {
    width: '15%',
  },
  nameColumn: {
    width: '35%',
  },
  invitesColumn: {
    width: '20%',
  },
  volumeColumn: {
    width: '30%',
  },
  top1Image: {
    width: 34,
    height: 31,
  },
  top2Image: {
    width: 35,
    height: 35,
  },
  top3Image: {
    width: 35,
    height: 32,
  },
  rankText: {
    color: '#6B7280',
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
  },
  footerContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    paddingVertical: 16,
  },
  flatList: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#00000048',
    borderBottomRightRadius: 8,
    maxHeight: 490,
  },
  flatListContent: {
    paddingBottom: 20,
  },
  footerText: {
    color: '#999',
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#1F242F',
  },
  rankColumnContainer: {
    width: '15%',
    alignItems: 'center',
  },
  nameColumnContainer: {
    width: '35%',
    flexDirection: 'row',
    paddingHorizontal: 4,
    gap: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 24,
  },
  nameInfoContainer: {
    gap: 2,
  },
  nameText: {
    fontSize: 14,
    fontFamily: 'Rubik_600SemiBold',
    lineHeight: 18,
  },
  handleText: {
    fontSize: 12,
    color: '#747475',
    fontFamily: 'Rubik_500Medium',
    lineHeight: 16,
  },
  cellText: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 20,
  },
})
