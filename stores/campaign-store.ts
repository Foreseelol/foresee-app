import {
  CampaignRankingInterface,
  CurrentCampaignInterface,
  GiftCampaignInterface,
  GiftStageEnum,
} from '@/models/campaign.model'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface CampaignState {
  currentCampaign: CurrentCampaignInterface | null
  campaignRanking: CampaignRankingInterface[] | null
  campaignTickets: any | null
  giftCampaign: GiftCampaignInterface[] | null
  currentStageGift: GiftStageEnum

  setCurrentCampaign: (currentCampaign: CurrentCampaignInterface | null) => void
  setCampaignRanking: (campaignRanking: CampaignRankingInterface[] | null) => void
  setCampaignTickets: (campaignTickets: any | null) => void
  setGiftCampaign: (giftCampaign: GiftCampaignInterface[] | null) => void
  setCurrentStageGift: (currentStageGift: GiftStageEnum) => void
}

export const useCampaignStore = create<CampaignState>()(
  persist(
    (set, get) => ({
      currentCampaign: null,
      campaignRanking: null,
      campaignTickets: null,
      giftCampaign: null,
      currentStageGift: GiftStageEnum.DO_TASK,

      setCurrentCampaign: (currentCampaign: CurrentCampaignInterface | null) => {
        set({ currentCampaign: currentCampaign })
      },
      setCampaignRanking: (campaignRanking: CampaignRankingInterface[] | null) => {
        set({ campaignRanking })
      },
      setCampaignTickets: (campaignTickets: any | null) => {
        set({ campaignTickets })
      },
      setGiftCampaign: (giftCampaign) => {
        set({ giftCampaign })
      },
      setCurrentStageGift: (currentStageGift) => {
        set({ currentStageGift })
      },
    }),
    {
      name: 'campaign-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
