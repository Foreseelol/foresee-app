import { Top1Image, Top2Image, Top3Image } from '@/assets/images'
import { AppExternalLink } from '@/components/app-external-link'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { campaignService } from '@/services/campaign-service'
import { useCampaignStore } from '@/stores/campaign-store'
import { formatNumber } from '@/utils/format.utils'
import React, { Fragment, useEffect } from 'react'
import { StyleSheet, View } from 'react-native'

const Ranking = () => {
  const { currentCampaign, campaignRanking } = useCampaignStore()

  const handleGetCampaignRank = async () => {
    try {
      if (!currentCampaign?.id) return
      await campaignService.getCampaignRankingService(currentCampaign.id)
    } catch (error) {
      console.log('error', error)
    }
  }

  useEffect(() => {
    if (!currentCampaign || !currentCampaign.id) return
    handleGetCampaignRank()
  }, [currentCampaign])

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppText style={styles.headerRank}>Rank</AppText>
        <AppText style={styles.headerName}>Name</AppText>
        <AppText style={styles.headerEvents}>Tickets</AppText>
        <AppText style={styles.headerTickets}>Volume</AppText>
      </View>

      <View>
        {campaignRanking && campaignRanking?.length > 0 ? (
          campaignRanking.map((item, index) => (
            <View key={index} style={styles.dataRow}>
              <View style={styles.rankCell}>{handleGetRank(item.ranking)}</View>
              <View style={styles.nameCell}>
                <AppExternalLink href={`https://x.com/${item?.userInfo.twitterHandle}`}>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', width: '100%', display: 'flex' }}>
                    <AppImage source={item.userInfo?.avatarUrl} style={styles.avatar} />
                    <View style={styles.nameInfo}>
                      <AppText style={styles.displayName} numberOfLines={1}>
                        {item.userInfo?.displayName}
                      </AppText>
                      <AppText style={styles.twitterHandle} numberOfLines={1}>
                        @{item.userInfo?.twitterHandle}
                      </AppText>
                    </View>
                  </View>
                </AppExternalLink>
              </View>
              <AppText style={styles.ticketsText}>{formatNumber(item.totalTickets)}</AppText>
              <AppText style={styles.ticketsText}>
                ${formatNumber(item.totalTickets * item.events[0].ticketPrice)}
              </AppText>
            </View>
          ))
        ) : (
          <Fragment />
        )}
      </View>
    </View>
  )
}

export default Ranking

const handleGetRank = (rank: number) => {
  switch (rank) {
    case 1:
      return <AppImage source={Top1Image} style={styles.rankTop1} />
    case 2:
      return <AppImage source={Top2Image} style={styles.rankTop2} />
    case 3:
      return <AppImage source={Top3Image} style={styles.rankTop3} />

    default:
      return <AppText style={styles.rankNumber}>{rank}</AppText>
  }
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 20,
    backgroundColor: '#1C1C1C',
    borderRadius: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: '#1F242F',
  },
  headerRank: {
    fontSize: 11,
    lineHeight: 20,
    fontFamily: 'Rubik_400Regular',
    color: '#AEB2BA',
    width: '15%',
    textAlign: 'center',
  },
  headerName: {
    fontSize: 11,
    lineHeight: 20,
    fontFamily: 'Rubik_400Regular',
    color: '#AEB2BA',
    width: '35%',
    paddingLeft: 16,
  },
  headerEvents: {
    fontSize: 11,
    lineHeight: 20,
    fontFamily: 'Rubik_400Regular',
    color: '#AEB2BA',
    width: '25%',
    textAlign: 'center',
  },
  headerTickets: {
    fontSize: 11,
    lineHeight: 20,
    fontFamily: 'Rubik_400Regular',
    color: '#AEB2BA',
    width: '25%',
    textAlign: 'center',
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#1F242F',
  },
  rankCell: {
    alignItems: 'center',
    width: '15%',
  },
  rankTop1: {
    width: 34,
    height: 31,
  },
  rankTop2: {
    width: 35,
    height: 35,
  },
  rankTop3: {
    width: 35,
    height: 32,
  },
  rankNumber: {
    fontSize: 12,
    lineHeight: 20,
    fontFamily: 'Rubik_400Regular',
    color: '#6B7280',
  },
  nameCell: {
    width: '35%',
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 1000,
  },
  nameInfo: {
    gap: 2,
    flex: 1,
  },
  displayName: {
    fontSize: 14,
    lineHeight: 16,
    color: '#FFFFFF',
    fontFamily: 'Rubik_400Regular',
  },
  twitterHandle: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_500Medium',
    color: '#747475',
  },
  eventsCell: {
    width: '25%',
    flexDirection: 'row',
    gap: 2,
    paddingLeft: 10,
    alignItems: 'center',
  },
  eventsAvatars: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  eventAvatar: {
    width: 24,
    height: 24,
    borderRadius: 1000,
  },
  eventsCount: {
    fontSize: 10,
    fontFamily: 'Rubik_500Medium',
    color: '#FFFFFF',
  },
  ticketsText: {
    fontSize: 12,
    lineHeight: 20,
    fontFamily: 'Rubik_500Medium',
    color: '#FFFFFF',
    width: '25%',
    textAlign: 'center',
  },
})
