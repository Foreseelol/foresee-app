import {
  RewardReferralCampaign,
  RewardReferralLeaderboardsInterface,
  RewardReferralStatistic,
  RewardTierInterface,
} from '@/models/referral.model'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface ReferralState {
  rewardReferralStatistic: null | RewardReferralStatistic
  rewardReferralCampaign: RewardReferralCampaign | null
  rewardReferralLeaderboard: RewardReferralLeaderboardsInterface | null
  rewardTiers: RewardTierInterface[] | null

  setRewardReferralStatistic: (rewardReferralStatistic: null | RewardReferralStatistic) => void
  setRewardReferralCampaign: (rewardReferralCampaign: RewardReferralCampaign | null) => void
  setRewardReferralLeaderboard: (rewardReferralLeaderboard: RewardReferralLeaderboardsInterface | null) => void
  setRewardTiers: (rewardTiers: RewardTierInterface[] | null) => void
}

export const useReferralStore = create<ReferralState>()(
  persist(
    (set, get) => ({
      rewardReferralStatistic: null,
      rewardReferralCampaign: null,
      rewardReferralLeaderboard: null,
      rewardTiers: null,

      setRewardReferralStatistic: (rewardReferralStatistic) => {
        set({ rewardReferralStatistic })
      },
      setRewardReferralCampaign: (rewardReferralCampaign) => {
        set({ rewardReferralCampaign })
      },
      setRewardReferralLeaderboard: (rewardReferralLeaderboard) => {
        set({ rewardReferralLeaderboard })
      },
      setRewardTiers: (rewardTiers) => {
        set({ rewardTiers })
      },
    }),
    {
      name: 'referral-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
