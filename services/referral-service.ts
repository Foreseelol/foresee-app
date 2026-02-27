import {
  RewardReferralCampaign,
  RewardReferralLeaderboardsInterface,
  RewardReferralStatistic,
  RewardTierInterface,
} from '@/models/referral.model'
import { useReferralStore } from '@/stores/referral-store'
import { CommonUtils } from '@/utils/common.utils'
import { createDappServices } from './config'

export class ReferralService {
  async getRewardReferralStatisticService(): Promise<RewardReferralStatistic | null> {
    const { setRewardReferralStatistic } = useReferralStore.getState()
    try {
      const response = await createDappServices().get('/reward-referral/statistic')

      const responseData: RewardReferralStatistic =
        CommonUtils.getDappServicesResponseData(response) || ({} as RewardReferralStatistic)

      if (responseData) {
        const decimals = 6
        const refactorData = {
          ...responseData,
          totalRefVolume: responseData.totalRefVolume / Math.pow(10, decimals),
          totalRefReward: responseData.totalRefReward / Math.pow(10, decimals),
          totalRebateVolume: responseData.totalRebateVolume / Math.pow(10, decimals),
          totalRebateReward: responseData.totalRebateReward / Math.pow(10, decimals),
        }
        setRewardReferralStatistic(refactorData)
        return refactorData
      } else {
        setRewardReferralStatistic(null)

        return null
      }
    } catch (error) {
      setRewardReferralStatistic(null)
      throw error
    }
  }

  async getRewardReferralCampaignService(userId: string): Promise<RewardReferralCampaign | null> {
    const { setRewardReferralCampaign } = useReferralStore.getState()
    try {
      const response = await createDappServices().get('/reward-referral/campaign', { userId })

      const responseData: RewardReferralCampaign =
        CommonUtils.getDappServicesResponseData(response) || ({} as RewardReferralCampaign)

      if (responseData) {
        const decimals = 6

        const refactorData = {
          ...responseData,
          userContext: {
            ...responseData.userContext,
            totalVolume: responseData?.userContext?.totalVolume / Math.pow(10, decimals),
          },
        }
        setRewardReferralCampaign(refactorData)
        return refactorData
      } else {
        setRewardReferralCampaign(null)

        return null
      }
    } catch (error) {
      setRewardReferralCampaign(null)
      throw error
    }
  }

  async getRewardReferralLeaderboardService(
    pageNum: number,
    pageSize: number,
    campaignId?: string,
  ): Promise<null | RewardReferralLeaderboardsInterface> {
    const { setRewardReferralCampaign } = useReferralStore.getState()
    try {
      const response = await createDappServices().get('/reward-referral/leaderboard', { pageNum, pageSize, campaignId })

      const responseData: RewardReferralLeaderboardsInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as RewardReferralLeaderboardsInterface)

      if (responseData) {
        const decimals = 6

        const refactorData = {
          ...responseData,
          data: responseData?.data?.map((item) => {
            return {
              ...item,
              totalVolume: item.totalVolume / Math.pow(10, decimals),
            }
          }),
        }
        return refactorData
      } else {
        return null
      }
    } catch (error) {
      setRewardReferralCampaign(null)
      throw error
    }
  }

  async getRewardTiersService(): Promise<null | RewardTierInterface[]> {
    const { setRewardTiers } = useReferralStore.getState()
    try {
      const response = await createDappServices().get('/reward-referral/tiers')

      const responseData: RewardTierInterface[] =
        CommonUtils.getDappServicesResponseData(response) || ([] as RewardTierInterface[])

      if (responseData) {
        setRewardTiers(responseData)
        return responseData
      } else {
        setRewardTiers(null)
        return null
      }
    } catch (error) {
      setRewardTiers(null)
      throw error
    }
  }

  async upgradeTierService(): Promise<{ isSuccess: boolean; messageError: string }> {
    try {
      const response = await createDappServices().post('/reward-referral/upgrade-tier')

      if (response?.data?.statusCode === 201) {
        return {
          isSuccess: true,
          messageError: '',
        }
      } else {
        return {
          isSuccess: false,
          messageError: response?.data?.message,
        }
      }
    } catch (error: any) {
      return {
        isSuccess: false,
        messageError: error.message,
      }
    }
  }
}

export const referralService = new ReferralService()
