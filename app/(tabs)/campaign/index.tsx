import { AppButton } from '@/components/app-button'
import { AppPage } from '@/components/app-page'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { campaignService } from '@/services/campaign-service'
import { userService } from '@/services/user-service'
import { useAuthStore } from '@/stores/auth-store'
import { useCampaignStore } from '@/stores/campaign-store'
import { usePathname } from 'expo-router'
import { isNil } from 'lodash'
import React, { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import CampaignCard from './components/CampaignCard'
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

  const handleGetBalance = async () => {
    await userService.fetchWalletBalances()
  }

  const handleGetCurrentCampaign = async () => {
    try {
      const res = await campaignService.getCurrentCampaignService()

      analytics.logCampaignAction({ event_count: res?.events.length, campaign_id: res?.id }, 'campaign_event_list_view')
    } catch (error) {
      console.log('error', error)
    }
  }

  useEffect(() => {
    if (!accessToken || pathName !== '/campaign') return
    handleGetCurrentCampaign()
  }, [accessToken, pathName])

  useEffect(() => {
    analytics.logNavigationButtonAction({ screen_name: 'campaign' }, 'screen_view')
    handleGetBalance()
  }, [])

  return (
    <AppPage style={styles.page}>
      <Introduction />
      <View style={styles.contentContainer}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            flex: 1,
            width: 'auto',
          }}
        >
          {Object.values(CampaignTabsEnum).map((item, index) => (
            <AppButton
              variant={selectedTab === item ? 'primary' : 'grey'}
              key={index}
              title={item}
              style={{ width: 78, height: 32, paddingVertical: 0 }}
              titleStyle={{ fontSize: 12 }}
              onPress={() => {
                analytics.logNavigationButtonAction({ button_name: `${item} tab` }, 'button_click')
                setSelectedTab(item)
              }}
            ></AppButton>
          ))}
        </View>

        {selectedTab === CampaignTabsEnum.Event ? (
          <>
            {currentCampaign?.events?.map((item) => (
              <CampaignCard key={item.id} campaignEvent={item} onActiveRules={(rules) => setActiveRules(rules)} />
            ))}
          </>
        ) : (
          <Ranking />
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
