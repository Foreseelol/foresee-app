import { CampaignRankingInterface, CurrentCampaignInterface } from '@/models/campaign.model'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface CampaignState {
  currentCampaign: CurrentCampaignInterface | null
  campaignRanking: CampaignRankingInterface[] | null
  campaignTickets: any | null

  setCurrentCampaign: (currentCampaign: CurrentCampaignInterface | null) => void
  setCampaignRanking: (campaignRanking: CampaignRankingInterface[] | null) => void
  setCampaignTickets: (campaignTickets: any | null) => void
}

export const useCampaignStore = create<CampaignState>()(
  persist(
    (set, get) => ({
      currentCampaign: null,
      campaignRanking: null,
      campaignTickets: null,

      setCurrentCampaign: (currentCampaign: CurrentCampaignInterface | null) => {
        set({ currentCampaign: currentCampaign })
      },
      setCampaignRanking: (campaignRanking: CampaignRankingInterface[] | null) => {
        set({ campaignRanking })
      },
      setCampaignTickets: (campaignTickets: any | null) => {
        set({ campaignTickets })
      },
    }),
    {
      name: 'campaign-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
