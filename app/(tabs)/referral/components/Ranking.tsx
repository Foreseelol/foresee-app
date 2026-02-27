import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ArrowUpIcon } from '@/components/icons'
import { useReferralStore } from '@/stores/referral-store'
import React, { FC } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import CurrentRank from './CurrentRank'
import TableRank from './TableRank'

interface RankingProps {
  onBack: () => void
}

const Ranking: FC<RankingProps> = ({ onBack }) => {
  const { rewardReferralCampaign } = useReferralStore()

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppImage
          source={rewardReferralCampaign?.metadata?.leaderboardUrl}
          style={StyleSheet.absoluteFillObject}
          contentFit="fill"
        />

        <Pressable style={styles.backButton} onPress={onBack}>
          <ArrowUpIcon color="#FFFFFF" />
          <AppText style={styles.backButtonText}>Ranking</AppText>
        </Pressable>
      </View>

      <View style={styles.content}>
        <CurrentRank />
        <TableRank />
      </View>
    </View>
  )
}

export default Ranking

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 202,
    paddingHorizontal: 30,
    paddingTop: 8,
    paddingBottom: 30,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: -6,
  },
  backButtonText: {
    fontSize: 14,
    color: '#F2F3F5',
    fontFamily: 'Rubik_600SemiBold',
  },
  rewardTitle: {
    fontSize: 20,
    color: '#FFFFFF',
    fontFamily: 'Rubik_600SemiBold',
    marginTop: 16,
  },
  description: {
    maxWidth: '62%',
    fontSize: 12,
    color: '#E6E6E6',
    fontFamily: 'Rubik_400Regular',
    marginTop: 4,
    lineHeight: 18,
  },
  dateText: {
    maxWidth: '50%',
    fontSize: 12,
    color: '#E6E6E6',
    fontFamily: 'Rubik_400Regular',
    lineHeight: 18,
    marginTop: 10,
  },
  content: {
    flex: 1,
    backgroundColor: '#000000',
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
    paddingTop: 20,
    paddingHorizontal: 16,
    marginTop: -35,
    gap: 18,
  },
})
