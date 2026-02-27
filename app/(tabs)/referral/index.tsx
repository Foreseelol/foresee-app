import { AppPage } from '@/components/app-page'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { referralService } from '@/services/referral-service'
import { useUserStore } from '@/stores/user-store'
import { usePathname } from 'expo-router'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Banner from './components/Banner'
import Cashback from './components/Cashback'
import Ranking from './components/Ranking'
import ReferralInfo from './components/Referralnfo'
import Statistic from './components/Statistic'

export default function Referral() {
  const pathName = usePathname()
  const analytics = useFirebaseAnalytics()

  const { userProfile } = useUserStore()

  const [isShowRanking, setIsShowRanking] = useState(false)

  useEffect(() => {
    if (pathName !== '/referral') return
    referralService.getRewardReferralStatisticService()
    referralService.getRewardTiersService()
  }, [pathName])

  useEffect(() => {
    if (pathName !== '/referral' || !userProfile?.id) return
    referralService.getRewardReferralCampaignService(userProfile?.id)
  }, [pathName, userProfile])

  useEffect(() => {
    analytics.logNavigationButtonAction({ screen_name: 'referral' }, 'screen_view')
  }, [])

  return isShowRanking ? (
    <View style={{ gap: 16, paddingVertical: 40, flex: 1 }}>
      <Ranking onBack={() => setIsShowRanking(false)} />
    </View>
  ) : (
    <AppPage>
      <View style={styles.container}>
        <Statistic />
        <Banner onPressBanner={() => setIsShowRanking(true)} />
        <ReferralInfo />
        <Cashback />
      </View>
    </AppPage>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  totalEarnedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalEarnedImage: {
    height: 64,
    width: 170,
  },
  comingSoonBadge: {
    width: 52,
    backgroundColor: '#919191',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    height: 14,
    marginLeft: -20,
    marginTop: 10,
  },
  comingSoonText: {
    fontSize: 6,
    color: '#0F0F0F',
    fontFamily: 'Rubik_400Regular',
  },
  referralCard: {
    backgroundColor: '#0F0F0F',
    borderWidth: 1,
    borderColor: '#424242',
    borderRadius: 8,
  },
  referralHeader: {
    backgroundColor: '#1C46F5',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  referralHeaderText: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#FAFAFC',
    lineHeight: 16,
  },
  statsRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statContainer: {
    position: 'relative',
  },
  earnLastImage: {
    height: 44,
    width: 138,
  },
  friendsReferredImage: {
    height: 44,
    width: 138,
  },
  comingSoonBadgeAbsolute: {
    width: 52,
    backgroundColor: '#919191',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    height: 14,
    position: 'absolute',
    top: 12,
    left: 40,
  },
  comingSoonBadgeAbsolute2: {
    width: 52,
    backgroundColor: '#919191',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    height: 14,
    position: 'absolute',
    top: 12,
    left: 76,
  },
  referralLinkCard: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#424242',
    backgroundColor: '#0F0F0F',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  referralLinkContent: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  referralLinkLabel: {
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    color: '#A7A7A8',
  },
  referralLinkValue: {
    fontSize: 12,
    fontFamily: 'Rubik_600SemiBold',
    color: '#FAFAFC',
  },
})
