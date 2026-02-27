import { AppPage } from '@/components/app-page'
import { AppText } from '@/components/app-text'
import { ArrowUpIcon, RankingIcon } from '@/components/icons'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { CampaignCategoryEnum } from '@/models/campaign.model'
import { campaignService } from '@/services/campaign-service'
import { userService } from '@/services/user-service'
import { useAuthStore } from '@/stores/auth-store'
import { useCampaignStore } from '@/stores/campaign-store'
import { usePathname } from 'expo-router'
import { isNil } from 'lodash'
import React, { useEffect, useState } from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'
import CampaignCard from './components/CampaignCard'
import CampaignCategory from './components/CampaignCategory'
import Introduction from './components/Introduction'
import Ranking from './components/Ranking'
import RulesDialog from './components/RulesDialog'

export default function Campaign() {
  const pathName = usePathname()
  const analytics = useFirebaseAnalytics()
  const { accessToken } = useAuthStore()
  const { currentCampaign } = useCampaignStore()

  const [activeRules, setActiveRules] = useState<string | undefined>(undefined)
  const [selectedTab, setSelectedTab] = useState(CampaignTabsEnum.Event)
  const [selectedCategory, setSelectedCategory] = useState(CampaignCategoryEnum.All)

  const handleGetBalance = async () => {
    await userService.fetchWalletBalances(true)
  }

  const handleGetCurrentCampaign = async () => {
    try {
      const res = await campaignService.getCurrentCampaignService(selectedCategory)

      analytics.logCampaignAction({ event_count: res?.events.length, campaign_id: res?.id }, 'campaign_event_list_view')
    } catch (error) {
      console.log('error', error)
    }
  }

  useEffect(() => {
    if (!accessToken || pathName !== '/campaign') return
    handleGetCurrentCampaign()
  }, [accessToken, pathName, selectedCategory])

  useEffect(() => {
    analytics.logNavigationButtonAction({ screen_name: 'campaign' }, 'screen_view')
    handleGetBalance()
  }, [])

  useEffect(() => {
    if (pathName !== '/campaign') {
      setSelectedCategory(CampaignCategoryEnum.All)
    }
  }, [pathName])

  return (
    <AppPage style={styles.page}>
      <Introduction />
      <View style={styles.contentContainer}>
        {selectedTab === CampaignTabsEnum.Event ? (
          <View style={{ gap: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <CampaignCategory
                selectedCategory={selectedCategory}
                onSelectCategory={(value) => setSelectedCategory(value)}
              />

              <View style={{ height: 28, width: 1, backgroundColor: '#424242' }} />

              <TouchableOpacity
                style={{
                  backgroundColor: '#1C46F5',
                  width: 28,
                  height: 28,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: 4,
                }}
                onPress={() => setSelectedTab(CampaignTabsEnum.Ranking)}
              >
                <RankingIcon color="#FFFFFF" style={{ width: 21, height: 21 }} />
              </TouchableOpacity>
            </View>
            {currentCampaign?.events?.map((item) => (
              <CampaignCard
                selectedCategory={selectedCategory}
                key={item.id}
                campaignEvent={item}
                onActiveRules={(rules) => setActiveRules(rules)}
              />
            ))}
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <TouchableOpacity
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
              onPress={() => setSelectedTab(CampaignTabsEnum.Event)}
            >
              <ArrowUpIcon style={{ width: 24, height: 24 }} color="#FFFFFF" />
              <AppText style={{ fontSize: 14 }}>Ranking</AppText>
            </TouchableOpacity>
            <Ranking />
          </View>
        )}
      </View>

      {activeRules && (
        <RulesDialog isOpen={!isNil(activeRules)} onClose={() => setActiveRules(undefined)} rules={activeRules} />
      )}
    </AppPage>
  )
}

export enum CampaignTabsEnum {
  Event = 'Event',
  Ranking = 'Ranking',
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 0,
  },
  contentContainer: {
    gap: 20,
    paddingHorizontal: 20,
  },
})
