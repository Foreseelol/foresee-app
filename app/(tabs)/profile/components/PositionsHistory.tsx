/* eslint-disable react-hooks/exhaustive-deps */
import { useUserData } from '@/hooks/use-user-data'
import useEvent from '@/hooks/useEvent'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { JupiterPositionInterface } from '@/models/event.model'
import { eventService } from '@/services/event-service'
import { useEventStore } from '@/stores/event-store'
import { useUserStore } from '@/stores/user-store'
import { wait } from '@/utils/common.utils'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, Text, View } from 'react-native'
import { ActivityIndicator } from 'react-native-paper'
import ClaimDialog, { ClaimStatusEnum } from './ClaimDialog'
import PositionSummaryCard from './PositionSummaryCard'
import SellDialog from './SellDialog'

const PositionsHistory = () => {
  const analytics = useFirebaseAnalytics()
  const { handleClaimPosition } = useEvent()
  const { userProfile } = useUserStore()
  const { setPositionsHistory, positionsHistory } = useEventStore()
  const { refreshWalletBalancesData } = useUserData()

  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const onEndReachedCalledDuringMomentum = useRef(true)
  const [claimStatus, setClaimStatus] = useState<ClaimStatusEnum | undefined>(undefined)
  const [activeSell, setActiveSell] = useState<JupiterPositionInterface | undefined>(undefined)
  const [activeClaim, setActiveClaim] = useState<JupiterPositionInterface | undefined>(undefined)
  const flatListRef = useRef<FlatList>(null)

  const walletAddress = useMemo(() => {
    return userProfile?.walletAddresses.find((item) => item.chain === 'solana')?.address || ''
  }, [userProfile])

  const handleGetPositionsHistory = async (pageNum: number, isRefresh = false) => {
    if (loading) return
    if (!isRefresh && !hasMore) return

    try {
      setLoading(true)
      const response = await eventService.getJupiterPositions(pageNum)

      const filterPositions = response?.positions?.filter((item) => item.amount > 0) || []

      const newData = {
        ...response,
        positions: filterPositions,
        limit: response?.limit || 100,
        page: response?.page || 1,
        total: response?.total || 0,
        totalPages: response?.totalPages || 0,
      }

      if (newData && newData?.positions && newData?.positions?.length > 0) {
        if (isRefresh) {
          setPositionsHistory(newData)
          analytics.logPositionAction({ position_count: newData.positions.length }, 'position_history_view')
        } else {
          const positions = [...(positionsHistory?.positions || []), ...newData.positions]
          setPositionsHistory({
            ...newData,
            positions: positions,
          })
          analytics.logPositionAction({ position_count: positions.length }, 'position_history_view')
        }

        setHasMore(pageNum < (newData.totalPages || 1))
      } else {
        setPositionsHistory(null)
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
    handleGetPositionsHistory(nextPage)
    onEndReachedCalledDuringMomentum.current = true
  }, [loading, hasMore, page])

  const handleRefresh = useCallback(() => {
    if (loading) return

    setRefreshing(true)
    setPage(1)
    setHasMore(true)
    onEndReachedCalledDuringMomentum.current = true
    handleGetPositionsHistory(1, true)
  }, [loading])

  const claimPosition = async () => {
    setClaimStatus(ClaimStatusEnum.Processing)

    const analyticData = {
      amount: activeClaim?.amount,
      currency: 'USDC',
      position_id: activeClaim?.id,
      market_id: activeClaim?.marketId,
    }

    analytics.logPositionAction(analyticData, 'position_claim_initiated')

    try {
      if (!activeClaim?.id) return
      const res = await handleClaimPosition(walletAddress, activeClaim?.id)

      if (res.messageError) {
        setClaimStatus(ClaimStatusEnum.Error)
        analytics.logPositionAction(
          { ...analyticData, error_message: res.messageError, success: false },
          'position_claim_failure',
        )
        return
      }

      await wait(3000)

      await refreshWalletBalancesData()
      const response = await eventService.getJupiterPositions(1)

      setPositionsHistory(response)

      setClaimStatus(ClaimStatusEnum.Success)
      analytics.logPositionAction(
        { ...analyticData, success: true, transaction_hash: res.txHash },
        'position_claim_success',
      )
    } catch (error: any) {
      console.log('error', error.message)
      analytics.logPositionAction(
        { ...analyticData, error_message: error.message, success: false },
        'position_claim_failure',
      )
    }
  }

  useEffect(() => {
    handleGetPositionsHistory(1, true)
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
    <>
      <FlatList
        ref={flatListRef}
        data={positionsHistory?.positions || []}
        renderItem={({ item }: { item: JupiterPositionInterface }) => (
          <PositionSummaryCard
            dataCard={item}
            onSell={() => setActiveSell(item)}
            onClaim={() => setActiveClaim(item)}
          />
        )}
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

      {activeSell && (
        <SellDialog isOpen={Boolean(activeSell)} onClose={() => setActiveSell(undefined)} sellData={activeSell} />
      )}

      {activeClaim && (
        <ClaimDialog
          isOpen={Boolean(activeClaim)}
          onClose={() => setActiveClaim(undefined)}
          claimAmount={activeClaim.amount}
          onClaim={() => claimPosition()}
          claimStatus={claimStatus}
        />
      )}
    </>
  )
}

export default PositionsHistory
