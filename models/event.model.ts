export interface EventFeedsInterface {
  limit: number
  page: number
  total: number
  totalPages: number
  feeds: FeedInterface[]
}

export interface FeedInterface {
  id: string
  socialPlatform: string
  socialAccount: string
  socialAccountDisplayName: string
  socialAccountAvatarUrl: string
  postUrl: string
  postContent: string
  postedAt: string
  score: number
  status: string
  isFeatured: boolean
  lastScoreUpdateAt: string
  relatedMarkets: RelatedMarketType[]
  createdAt: string
  updatedAt: string
}

export type RelatedMarketType = {
  id: string
  jupiterMarketId: string
  question: string
  description: string
  status: string
  result: string
  category: string
  subcategory: string
  yesPrice: number
  noPrice: number
  volume: number
  volumeYes: number
  volumeNo: number
  liquidity: number
  liquidityYes: number
  liquidityNo: number
  closesAt: string
  settlesAt: string
  isActive: boolean
  isFeatured: boolean
  feeRate: number
  lastSyncedAt: string
  createdAt: string
  updatedAt: string
  eventMetadata: EventMetadataType
  marketMetadata: MarketMetadataType
  totalUsersYes: number
  totalUsersNo: number
  topYesUsers: TopUsersType[]
  topNoUsers: TopUsersType[]
  userOrders: UserOrdersType[]
  userPositions: UserPositions[]
  jupiterEventId: string
  criteria: string
}

export type TopUsersType = {
  userId: string
  displayName: string
  avatarUrl: string
  positionSize: number
  isYes: boolean
}

export type UserOrdersType = {
  id: string
  jupiterOrderId: string
  status: string
  isYes: boolean
  amount: number
  price: number
  filledAmount: number
  filledPrice: number
  feeRate: number
  feeAmount: number
  createdAt: string
  filledAt: string
}

export type UserPositions = {
  id: string
  jupiterPositionId: string
  isYes: boolean
  amount: number
  averagePrice: number
  totalCost: number
  realizedPnL: number
  unrealizedPnL: number
  currentValue: number
  isClosed: boolean
  isSettled: boolean
  createdAt: string
  closedAt: string
  settledAt: string
}

export type EventMetadataType = {
  title: string
  isLive: boolean
  eventId: string
  imageUrl: string
  subtitle: string
  earlyCloseCondition: string
}

export type MarketMetadataType = {
  event: string
  result: string
  status: string
  pricing: {
    volume: number
    volume24h: number
    openInterest: number
    buyNoPriceUsd: number
    buyYesPriceUsd: number
    sellNoPriceUsd: number
    sellYesPriceUsd: number
  }
  marketId: string
  metadata: {
    title: string
    result: string
    status: string
    marketId: string
    openTime: number
    subtitle: string
    closeTime: number
    isTradable: boolean
    description: string
    settlementTime: number
  }
  openTime: number
  closeTime: number
  settlementTime: number
}

export interface CreateOrderInterface {
  marketId: string
  isYes: boolean
  isBuy: boolean
  depositAmount: number
  assetId: string
}

export interface JupiterOrdersInterface {
  avgPrice: number
  contracts: number
  createOrderTx: string
  isBuy: boolean
  isYes: boolean
  marketId: string
  orderCostAmount: number
  orderPubkey: string
  positionPubkey: string
  status: string
  transferFeeSystemTx: string
  userId: string
  userPublicKey: string
}

export interface JupiterPositionsInterface {
  positions: JupiterPositionInterface[]
  limit: number
  page: number
  total: number
  totalPages: number
}

export interface JupiterPositionInterface {
  id: string
  userId: string
  marketId: string
  userPublicKey: string
  isYes: boolean
  amount: number
  averagePrice: number
  totalCost: number
  realizedPnL: number
  unrealizedPnL: number
  currentValue: number
  isClosed: boolean
  isSettled: boolean
  closedAt: string
  settledAt: string
  lastSyncedAt: string
  jupiterPositionData: any
  createdAt: string
  updatedAt: string
  isClaimable: boolean
  market: {
    id: string
    jupiterMarketId: string
    question: string
    description: string
    status: string
    category: string
    yesPrice: number
    noPrice: number
    closesAt: string
    settlesAt: string
    metadata: {
      event: string
      result: string
      status: string
      pricing: {
        volume: number
        volume24h: number
        openInterest: number
        buyNoPriceUsd: number
        buyYesPriceUsd: number
        sellNoPriceUsd: number
        sellYesPriceUsd: number
      }
      marketId: string
      metadata: {
        title: string
        result: string
        status: string
        marketId: string
        openTime: number
        subtitle: string
        closeTime: number
        isTradable: true
        description: string
        settlementTime: number
      }
      openTime: number
      closeTime: number
      settlementTime: number
    }
  }
  event: {
    id: string
    jupiterEventId: string
    category: string
    subcategory: string
    isLive: boolean
    closeCondition: string
    metadata: {
      title: string
      isLive: true
      eventId: string
      imageUrl: string
      subtitle: string
      earlyCloseCondition: string
    }
  }
}

export interface JupiterOpenOrdersInterface {
  orders: JupiterOpenOrderInterface[]
  limit: number
  page: number
  total: number
  totalPages: number
}

export interface JupiterOpenOrderInterface {
  id: string
  marketId: string
  market: {
    id: string
    jupiterMarketId: string
    question: string
    description: string
    status: string
    category: string
    yesPrice: number
    noPrice: number
    closesAt: string
    settlesAt: string
    metadata: {
      title: string
      result: string
      status: string
      marketId: string
      openTime: number
      subtitle: string
      closeTime: number
      isTradable: boolean
      description: string
      settlementTime: number
    }
  }
  event: {
    id: string
    jupiterEventId: string
    category: string
    subcategory: string
    isLive: boolean
    closeCondition: string
    metadata: {
      title: string
      isLive: true
      eventId: string
      imageUrl: string
      subtitle: string
      earlyCloseCondition: string
    }
  }
  isBuy: boolean
  isYes: boolean
  amount: number
  value: number
}
