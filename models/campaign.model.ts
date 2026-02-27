export type PostBuyFreeTicket = {
  campaignEventId: string
  optionId: string
  quantity: number
  transferredAmount?: number
  userId?: string
  transactionId?: string
}

export type BetEventCampaignTransaction = {
  senderAddress: string
  vaultAddress: string
  tokenAddress: string
  amount: number
  quantity: number
  optionId: string
  campaignId: string
}

export enum TicketStatus {
  ACTIVE = 'active',
  CLAIMED = 'claimed',
}

export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  ENDED = 'ended',
}

export type TicketType = {
  id: string
  optionId: string
  acquisitionType: string
  status: TicketStatus
  isFree: boolean
  isPurchased: boolean
  quantity: number
}

export type OptionType = {
  id: string
  campaignEventId: string
  value: 'yes' | 'no' | boolean
  totalTickets: number
  userInfos: {
    avatarUrl: string
    twitterHandle: string
  }[]
  totalJoinedUsers: number
}

export type EventType = {
  id: string
  code: string
  title: string
  criteria: string
  description: string
  imageUrl: string
  status: CampaignStatus
  vaultAddress: string
  ticketPrice: number
  maxTicketsPerUser: number
  totalTicketsQuota: number
  totalTicketsSold: number
  freeTicketsQuota: number
  startTime: string
  endTime: string
  createdAt: string
  updatedAt: string
  isActive: boolean
  canPurchaseTickets: boolean
  hasFreeTickets: boolean
  currentFreeTicketsClaimed: number
  initPrize: number
  userContext: {
    hasTicket: boolean
    ticket: TicketType[]
    eligibleForFreeTicket: boolean
    remainingFreeTickets: number
    canPurchase: boolean
  }
  options: OptionType[]
  reward: {
    nft: string
    point: string
    token: string
  }
  partnerInfo: {
    name: string
    imageUrl: string
  }
}

export interface CurrentCampaignInterface {
  id: string
  name: string
  description: string
  startTime: string
  endTime: string
  imageUrl: string
  status: CampaignStatus
  events: EventType[]
}

export interface CampaignRankingInterface {
  ranking: number
  userInfo: {
    displayName: string
    twitterHandle: string
    avatarUrl: string
  }
  events: {
    code: string
    imageUrl: string
    ticketPrice: number
  }[]
  totalTickets: number
}

export interface CampaignTicketsInterface {
  tickets: TicketsCampaignInterface[]
  limit: number
  page: number
  total: number
  totalPages: number
}

export interface TicketsCampaignInterface {
  id: string
  campaignEvent: {
    id: string
    campaignId: string
    code: string
    title: string
    status: string
    imageUrl: string
    ticketPrice: number
    initPrize: number
    result: string
    ticketCounts: {
      campaignOptionId: string
      totalTickets: number
    }[]
    endsAt: string
  }
  acquisitionType: string
  status: string
  isPurchased: boolean
  isFree: boolean
  option: {
    id: string
    campaignEventId: string
    value: string | boolean
  }
  quantity: number
  isClaimable: boolean
}

export interface GiftCampaignInterface {
  campaignEventId: string
  metadata: GiftCampaignMetadataInterface[]
  status: string
  user: {
    eligibleForFreeTicket: boolean
    remainingFreeTickets: number
  }
}

export interface GiftCampaignMetadataInterface {
  stage: GiftStageEnum
  imageUrl: string
  extendMetadata: {
    titleButton: string
    buttonStyle: any
    buttonTextStyle: any
  }
}

export enum GiftStageEnum {
  DO_TASK = 'DO_TASK',
  IN_PROGRESSING = 'IN_PROGRESSING',
  FINISHED_TASKS = 'FINISHED_TASKS',
}

export enum CampaignCategoryEnum {
  All = 'All',
  Trending = 'Trending',
  Daily = 'Daily',
  Ecosystem = 'Ecosystem',
}
