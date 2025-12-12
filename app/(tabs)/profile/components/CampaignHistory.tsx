/* eslint-disable react-hooks/exhaustive-deps */
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { TicketsCampaignInterface } from '@/models/campaign.model'
import { campaignService } from '@/services/campaign-service'
import { useCampaignStore } from '@/stores/campaign-store'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { FlatList, Text, View } from 'react-native'
import { ActivityIndicator } from 'react-native-paper'
import CampaignSummaryCard from './CampaignSummaryCard'
import ClaimDialog, { ClaimStatusEnum } from './ClaimDialog'

const CampaignHistory = () => {
  const analytics = useFirebaseAnalytics()
  const { setCampaignTickets, campaignTickets } = useCampaignStore()

  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const onEndReachedCalledDuringMomentum = useRef(true)
  const flatListRef = useRef<FlatList>(null)

  const [activeClaim, setActiveClaim] = useState<{ claimId: string; claimAmount: number } | undefined>(undefined)
  const [claimStatus, setClaimStatus] = useState<ClaimStatusEnum | undefined>(undefined)

  const handleGetCampaignHistory = async (pageNum: number, isRefresh = false) => {
    if (loading) return
    if (!isRefresh && !hasMore) return

    try {
      setLoading(true)
      const response = await campaignService.getUserTicketsCampaignService(pageNum, true)

      if (response?.tickets && response?.tickets?.length > 0) {
        if (isRefresh) {
          setCampaignTickets(response)
          analytics.logCampaignHistoryAction({ position_count: response.tickets.length }, 'campaign_history_view')
        } else {
          const tickets = [...(campaignTickets?.tickets || []), ...response.tickets]
          setCampaignTickets({
            ...response,
            tickets: tickets,
          })

          analytics.logCampaignHistoryAction({ position_count: tickets.length }, 'campaign_history_view')
        }

        setHasMore(pageNum < (response.totalPages || 1))
      } else {
        setCampaignTickets(null)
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
    handleGetCampaignHistory(nextPage)
    onEndReachedCalledDuringMomentum.current = true
  }, [loading, hasMore, page])

  const handleRefresh = useCallback(() => {
    if (loading) return

    setRefreshing(true)
    setPage(1)
    setHasMore(true)
    onEndReachedCalledDuringMomentum.current = true
    handleGetCampaignHistory(1, true)
  }, [loading])

  const handleClaimCampaign = async (campaignEventId: string) => {
    const analyticData = {
      amount: activeClaim?.claimAmount,
      event_id: campaignEventId,
      currency: 'USDC',
    }
    analytics.logRewardAction(analyticData, 'reward_claim_initiated')

    try {
      setClaimStatus(ClaimStatusEnum.Processing)
      const res = await campaignService.postClaimCampaignService(campaignEventId)

      if (res) {
        setClaimStatus(ClaimStatusEnum.Success)
        analytics.logRewardAction({ ...analyticData, success: true }, 'reward_claim_success')
      } else {
        setClaimStatus(ClaimStatusEnum.Error)
        analytics.logRewardAction(
          { ...analyticData, success: false, error_message: 'Something went wrong' },
          'reward_claim_failure',
        )
      }
    } catch (error: any) {
      console.log('error', error)
      setClaimStatus(ClaimStatusEnum.Error)
      analytics.logRewardAction(
        { ...analyticData, success: false, error_message: error.message },
        'reward_claim_failure',
      )
    }
  }

  const handleClose = () => {
    setActiveClaim(undefined)
    setClaimStatus(undefined)
  }

  useEffect(() => {
    handleGetCampaignHistory(1, true)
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
        data={campaignTickets?.tickets || []}
        renderItem={({ item }: { item: TicketsCampaignInterface }) => (
          <CampaignSummaryCard dataCard={item} onClaim={(value) => setActiveClaim(value)} />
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

      {activeClaim && (
        <ClaimDialog
          isOpen={Boolean(activeClaim)}
          onClose={handleClose}
          claimAmount={activeClaim.claimAmount}
          claimStatus={claimStatus}
          onClaim={() => handleClaimCampaign(activeClaim.claimId)}
        />
      )}
    </>
  )
}

export default CampaignHistory
