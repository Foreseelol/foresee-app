import { PositionSummaryTabsEnum } from '@/models/common.model'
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
  balances: {
    id: string
    assetSymbol: string
    assetName: string
    availableBalance: number
    pendingBalance: number
    totalBalance: number
    decimals: number
    chain: string
    lastUpdated: string
  }[]
  totalAssets: 2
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

      clearUserData: () => {
        set({
          userProfile: null,
          userStats: null,
          lastFetched: null,
        })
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
