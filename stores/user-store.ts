import { PositionSummaryTabsEnum, SupportedTokenEnum } from '@/models/common.model'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface UserProfile {
  accountStatus: 'active'
  avatarUrl: string
  bio: string
  createdAt: string
  displayName: string
  id: string
  lastLoginAt: string
  location: string
  notificationsEnabled: boolean
  privyUserId: string
  profileCompletionScore: number
  profileVisibility: string
  timezone: null
  twitterHandle: string
  updatedAt: string
  walletAddresses: WalletAddressType[]
  referral?: {
    twitterHandle: string
    displayName?: string
    description?: string
    avatarUrl?: string
    bio?: string
  }
  linkedWallet: {
    walletAddress: string
    provider: string
  }
}

export interface WalletAddressType {
  address: string
  chain: string
  createdAt: string
  id: string
  network: string
  provider: string
  providerWalletId: string
  status: string
  updatedAt: string
}

export interface WalletBalancesType {
  walletAddress: string
  chain: string
  provider: 'string'
  balances: WalletBalanceType[]
  totalAssets: number
}

export type WalletBalanceType = {
  id: string
  assetSymbol: SupportedTokenEnum
  assetName: string
  availableBalance: number
  pendingBalance: number
  totalBalance: number
  totalBalanceValue: number
  decimals: number
  chain: string
  lastUpdated: string
  tokenAddress: string
}

export interface JupiterPositionStatInterface {
  userId: string
  totalPredicts: number
  currentPortfolioValue: number
}

export interface SubmitReferenceInterface {
  twitterHandle: string
  displayName: string
  avatarUrl: string
  bio: string
}

export interface UserStats {
  lastActive: string
  memberSince: string
  userId: string
  currentPortfolioValue: number
  totalPredicts: number
}

export interface AssetsInterface {
  name: string
  symbol: string
  tokenAddress: string
  decimals: number
}

export interface BalanceInterface {
  balance: number
  decimals: number
}

export type SwapDialogSource = 'profile' | 'levelup'

export enum TransactionType {
  DEPOSIT_FUNDS = 'deposit_funds',
  WITHDRAW_FUNDS = 'withdraw_funds',

  PURCHASE_TICKET = 'purchase_ticket',
  CLAIM_TICKET = 'claim_ticket',
  LOST_TICKET = 'lost_ticket',

  BUY_JUPITER_ORDER = 'buy_jupiter_order',
  SELL_JUPITER_ORDER = 'sell_jupiter_order',
  CLAIM_JUPITER_POSITION = 'claim_jupiter_position',
  LOST_JUPITER_POSITION = 'lost_jupiter_position',
  REFUND = 'refund',

  SWAP = 'swap',
}

export interface AssetResponse {
  symbol: SupportedTokenEnum
  tokenAddress: string
  decimals: number
}

export interface DepositMetadata {
  amount: number
  asset: AssetResponse
}

export interface WithdrawMetadata {
  amount: number
  asset: AssetResponse
}

export interface RefundMetadata {
  amountValue: number
  asset: AssetResponse
}

export interface CampaignMetadata {
  campaignEventId: string
  campaignEventTitle: string
  imageUrl: string
  amountValue: number
  asset: AssetResponse
  ticketOption?: string
  quantity?: number
  isLive?: boolean
}

export interface JupiterMetadata {
  orderId: string
  positionId: string
  marketId: string
  eventId: string
  imageUrl: string
  eventTitle: string
  marketTitle: string
  amountValue: number
  isYes?: boolean
  quantity?: number
  avgPrice?: number
  isLive?: boolean
}

export interface SwapMetadata {
  inAsset: AssetResponse
  inAmount: number
  outAsset: AssetResponse
  outAmount: number
}

export interface UserHistoryItem {
  transactionType: TransactionType
  metadata: DepositMetadata | WithdrawMetadata | CampaignMetadata | JupiterMetadata | SwapMetadata | RefundMetadata
  signature: string
  date: string
}

export interface UserHistoryResponse {
  data: UserHistoryItem[]
  page: number
  limit: number
  total: number
  totalPages: number
}

interface UserStore {
  // User data
  userProfile: UserProfile | null
  userStats: UserStats | null
  lastFetched: number | null
  walletBalances: WalletBalancesType | null
  isOpenDepositDialog: boolean
  jupiterPositionStat: JupiterPositionStatInterface | null
  openConfettiEffect: boolean
  isFirstConnect: boolean
  selectedPositionTab: PositionSummaryTabsEnum
  seekerBalance: Map<SupportedTokenEnum, BalanceInterface> | null
  isShowingFreeTicketButton: boolean
  isOpenFreeTicketDialog: boolean
  solBalance: number
  isOpenSwapDialog: boolean
  assets: AssetsInterface[] | null
  swapDialogSource: SwapDialogSource
  userHistory: UserHistoryResponse | null

  // Actions
  setUserProfile: (profile: UserProfile | null) => void
  setUserStats: (stats: UserStats | null) => void
  setWalletBalances: (walletBalances: WalletBalancesType | null) => void
  clearUserData: () => void
  isUserDataExpired: () => boolean
  hasValidUserData: () => boolean
  setIsOpenDepositDialog: (isOpenDepositDialog: boolean) => void
  setJupiterPositionStat: (jupiterPositionStat: JupiterPositionStatInterface | null) => void
  setOpenConfettiEffect: (openConfettiEffect: boolean) => void
  setIsFirstConnect: (isFirstConnect: boolean) => void
  setSelectedPositionTab: (selectedPositionTab: PositionSummaryTabsEnum) => void
  setSeekerBalance: (seekerBalance: Map<SupportedTokenEnum, BalanceInterface> | null) => void
  setIsShowingFreeTicketButton: (isShowingFreeTicketButton: boolean) => void
  setIsOpenFreeTicketDialog: (isOpenFreeTicketDialog: boolean) => void
  setSolBalance: (solBalance: number) => void
  setAssets: (assets: AssetsInterface[] | null) => void
  setIsOpenSwapDialog: (isOpen: boolean, source?: SwapDialogSource) => void
  setUserHistory: (userHistory: UserHistoryResponse | null) => void

  // Getters
  getUserId: () => string | null
  getTwitterHandle: () => string | null
  getDisplayName: () => string | null
  getAvatarUrl: () => string | null
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      // Initial state
      userProfile: null,
      userStats: null,
      lastFetched: null,
      walletBalances: null,
      isOpenDepositDialog: false,
      jupiterPositionStat: null,
      openConfettiEffect: false,
      isFirstConnect: false,
      selectedPositionTab: PositionSummaryTabsEnum.Positions,
      seekerBalance: null,
      isShowingFreeTicketButton: false,
      isOpenFreeTicketDialog: false,
      solBalance: 0,
      isOpenSwapDialog: false,
      assets: null,
      swapDialogSource: 'profile',
      userHistory: null,

      // Actions
      setUserProfile: (profile) => {
        set({
          userProfile: profile,
          lastFetched: profile ? Date.now() : null,
        })
      },

      setUserStats: (stats) => {
        set({ userStats: stats })
      },

      setWalletBalances: (walletBalances) => {
        set({ walletBalances: walletBalances })
      },

      setJupiterPositionStat: (jupiterPositionStat) => {
        set({ jupiterPositionStat })
      },

      setOpenConfettiEffect: (openConfettiEffect) => {
        set({ openConfettiEffect })
      },
      setIsFirstConnect: (isFirstConnect) => {
        set({ isFirstConnect })
      },
      setSelectedPositionTab: (selectedPositionTab) => {
        set({ selectedPositionTab })
      },
      setSeekerBalance: (seekerBalance) => {
        set({ seekerBalance })
      },

      setIsShowingFreeTicketButton: (isShowingFreeTicketButton) => {
        set({ isShowingFreeTicketButton })
      },

      setIsOpenFreeTicketDialog: (isOpenFreeTicketDialog) => {
        set({ isOpenFreeTicketDialog })
      },

      setSolBalance: (solBalance) => {
        set({ solBalance })
      },

      setIsOpenSwapDialog: (isOpen: boolean, source: SwapDialogSource = 'profile') =>
        set({
          isOpenSwapDialog: isOpen,
          swapDialogSource: source,
        }),
      setAssets: (assets) => {
        set({ assets })
      },

      clearUserData: () => {
        set({
          userProfile: null,
          userStats: null,
          lastFetched: null,
        })
      },

      setUserHistory: (userHistory) => {
        set({ userHistory })
      },

      // Cache management
      isUserDataExpired: () => {
        const state = get()
        if (!state.lastFetched) return true

        const expiryTime = parseInt(process.env.EXPO_PUBLIC_USER_CACHE_EXPIRY || '3600000') // 1 hour default
        return Date.now() - state.lastFetched > expiryTime
      },

      hasValidUserData: () => {
        const state = get()
        return state.userProfile !== null && !state.isUserDataExpired()
      },
      setIsOpenDepositDialog: (isOpenDepositDialog: boolean) => {
        set({ isOpenDepositDialog })
      },

      // Getters
      getUserId: () => {
        const { userProfile } = get()
        return userProfile?.id || null
      },

      getTwitterHandle: () => {
        const { userProfile } = get()
        return userProfile?.twitterHandle || null
      },

      getDisplayName: () => {
        const { userProfile } = get()
        return userProfile?.displayName || userProfile?.twitterHandle || 'User'
      },

      getAvatarUrl: () => {
        const { userProfile } = get()
        return userProfile?.avatarUrl || null
      },
    }),
    {
      name: 'foresee-user-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // Persist all user data
      partialize: (state) => ({
        userProfile: state.userProfile,
        userStats: state.userStats,
        lastFetched: state.lastFetched,
      }),
    },
  ),
)
