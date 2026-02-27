export interface RewardReferralStatistic {
  userId: string
  totalRef: number
  totalRefVolume: number
  totalRefReward: number
  totalRebateVolume: number
  totalRebateReward: number
  bonusTierRate: BonusTierRateType
}

export type BonusTierRateType = {
  tierLevel: number
  tierUrl: number
  refRewardRate: number
  rebateRate: number
  kolRefRewardRate: number
  kolRebateRate: number
}

export interface RewardReferralCampaign {
  id: string
  createdAt: string
  updatedAt: string
  name: string
  imageUrl: string
  metadata: any
  startAt: string
  endAt: string
  status: string
  userContext: {
    rank: number
    totalRef: number
    totalVolume: number
  }
}

export interface RewardReferralLeaderboardsInterface {
  data: RewardReferralLeaderboardType[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export type RewardReferralLeaderboardType = {
  displayName: string
  twitterHandle: string
  avatarUrl: string
  rank: string
  totalVolume: number
  totalRef: number
}

export interface RewardTierInterface {
  level: string
  imageUrl: string
  backgroundUrl: string
  refRewardRate: number
  rebateRate: number
  holdingRequired: number
  volumeRequired: number
}
