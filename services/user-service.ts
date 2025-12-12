import { BaseResponseData } from '@/models/common.model'
import { useAuthStore } from '@/stores/auth-store'
import {
  JupiterPositionStatInterface,
  SubmitReferenceInterface,
  UserProfile,
  UserStats,
  useUserStore,
  WalletBalancesType,
} from '@/stores/user-store'
import { CommonUtils } from '@/utils/common.utils'
import { ApiResponse } from 'apisauce'
import { apiClient, APIError } from './api-client'
import { createDappServices } from './config'

class UserService {
  async fetchCurrentUser(forceRefresh = false): Promise<UserProfile | null> {
    try {
      const { userProfile, isUserDataExpired, setUserProfile } = useUserStore.getState()

      const shouldFetch = forceRefresh || !userProfile || isUserDataExpired()

      if (!shouldFetch && userProfile) {
        return userProfile
      }

      const profile = await apiClient.getCurrentUser()

      if (profile.statusCode === 200) {
        setUserProfile(profile.data)

        return profile.data
      } else {
        return null
      }
    } catch (error) {
      console.error('❌ Failed to fetch user profile:', error)

      if (error instanceof APIError && error.code === 'UNAUTHORIZED') {
        // Token might be invalid, clear auth data
        useAuthStore.getState().clearTokenData()
        useUserStore.getState().clearUserData()
      }

      throw error
    }
  }

  /**
   * Fetch current user stats from API and cache them
   */
  async fetchCurrentUserStats(forceRefresh = false): Promise<UserStats | null> {
    try {
      const { userStats, isUserDataExpired, setUserStats } = useUserStore.getState()

      const shouldFetch = forceRefresh || !userStats || isUserDataExpired()

      if (!shouldFetch && userStats) {
        return userStats
      }

      const stats = await apiClient.getCurrentUserStats()

      if (stats.statusCode === 200) {
        const refactorData = {
          ...stats.data,
          currentPortfolioValue: stats.data.currentPortfolioValue / Math.pow(10, 6),
        }
        setUserStats(refactorData)

        return refactorData
      } else {
        return null
      }
    } catch (error) {
      if (error instanceof APIError && error.code === 'UNAUTHORIZED') {
        this.handleAuthError()
      }

      throw error
    }
  }

  /**
   * Update current user profile
   */
  async updateCurrentUser(updateData: Partial<UserProfile>): Promise<UserProfile | null> {
    try {
      const { setUserProfile } = useUserStore.getState()

      const updatedProfile = await apiClient.updateCurrentUser(updateData)

      // Update cache
      setUserProfile(updatedProfile)

      return updatedProfile
    } catch (error) {
      console.error('❌ Failed to update user profile:', error)

      if (error instanceof APIError && error.code === 'UNAUTHORIZED') {
        this.handleAuthError()
      }

      throw error
    }
  }

  async fetchWalletBalances(forceRefresh = false) {
    const { setWalletBalances, walletBalances } = useUserStore.getState()

    const shouldFetch = forceRefresh || !walletBalances

    if (!shouldFetch && walletBalances) {
      return walletBalances
    }

    const apiUrl = '/wallets/balances'

    const response: ApiResponse<BaseResponseData<WalletBalancesType[]>> = await createDappServices().get(apiUrl)

    const responseData: WalletBalancesType[] = CommonUtils.getDappServicesResponseData(response) || []

    const solanaBalances = responseData.find((item) => item.chain === 'solana')

    if (solanaBalances) {
      const refactorBalances = solanaBalances.balances.map((item) => {
        return { ...item, totalBalance: item.totalBalance / Math.pow(10, item.decimals) }
      })

      const newData = { ...solanaBalances, balances: refactorBalances }
      setWalletBalances(newData)
      return newData
    } else {
      return {}
    }
  }

  async getJupiterPositionStat(): Promise<JupiterPositionStatInterface | null> {
    try {
      const { setJupiterPositionStat } = useUserStore.getState()

      const response = await createDappServices().get('/jupiter/positions/stats')

      const responseData: JupiterPositionStatInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as JupiterPositionStatInterface)

      if (responseData) {
        const refactorData = {
          ...responseData,
          currentPortfolioValue: responseData.currentPortfolioValue / Math.pow(10, 6),
        }
        setJupiterPositionStat(refactorData)
        return refactorData
      }

      return null
    } catch (error) {
      console.error('❌ Failed to update user profile:', error)

      if (error instanceof APIError && error.code === 'UNAUTHORIZED') {
        this.handleAuthError()
      }

      throw error
    }
  }

  async postSubmitReference(twitterHandle: string): Promise<SubmitReferenceInterface | null> {
    try {
      const response = await createDappServices().post(`/users/submit-reference/${twitterHandle}`)

      const responseData: SubmitReferenceInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as SubmitReferenceInterface)

      if (responseData) {
        return responseData
      }

      return null
    } catch (error) {
      console.error('❌ Failed to update user profile:', error)

      if (error instanceof APIError && error.code === 'UNAUTHORIZED') {
        this.handleAuthError()
      }

      throw error
    }
  }

  async postWithdrawService(
    recipient: string,
    amount: number,
    tokenAddress: string,
  ): Promise<{ transaction: string } | null> {
    try {
      const response = await createDappServices().post(`/privy-user/withdraw`, {
        recipient,
        amount,
        tokenAddress,
      })

      const responseData: { transaction: string } =
        CommonUtils.getDappServicesResponseData(response) || ({} as { transaction: string })

      if (responseData) {
        return responseData
      }

      return null
    } catch (error) {
      console.error('❌ Failed to update user profile:', error)

      if (error instanceof APIError && error.code === 'UNAUTHORIZED') {
        this.handleAuthError()
      }

      throw error
    }
  }

  /**
   * Initialize user data after successful authentication
   */
  async initializeUserData(accessToken: string): Promise<void> {
    try {
      useAuthStore.getState().setAccessToken(accessToken)

      await Promise.all([
        this.fetchCurrentUser(true), // Force refresh
        this.fetchCurrentUserStats(true),
        this.fetchWalletBalances(true).catch(() => {
          // Stats might not be critical, log but don't fail
          console.warn('⚠️ Failed to fetch user stats during initialization')
        }),
      ])
    } catch (error) {
      console.error('❌ User data initialization failed:', error)

      // Clear any partial data on failure
      this.handleAuthError()

      throw error
    }
  }

  /**
   * Clear all user data and logout
   */
  async logout(): Promise<void> {
    // Clear all stored data
    useAuthStore.getState().clearTokenData()
    useUserStore.getState().clearUserData()
    useUserStore.getState().setIsFirstConnect(false)
  }

  /**
   * Get cached user profile without API call
   */
  getCachedUserProfile(): UserProfile | null {
    return useUserStore.getState().userProfile
  }

  /**
   * Get cached user stats without API call
   */
  getCachedUserStats(): UserStats | null {
    return useUserStore.getState().userStats
  }

  getWalletBalances(): any | null {
    return useUserStore.getState().walletBalances
  }

  /**
   * Check if user data needs refresh
   */
  isUserDataStale(): boolean {
    return useUserStore.getState().isUserDataExpired()
  }

  /**
   * Handle authentication errors (401) by clearing all data
   */
  private handleAuthError(): void {
    useAuthStore.getState().clearTokenData()
    useUserStore.getState().clearUserData()
  }

  /**
   * Check if user should be redirected to login
   * Returns true if user needs to authenticate
   */
  shouldRedirectToLogin(): boolean {
    const { isAuthenticated } = useAuthStore.getState()
    return !isAuthenticated
  }

  /**
   * Check if user data needs to be refreshed
   * Returns true if cached data is stale/missing
   */
  shouldRefreshUserData(): boolean {
    const { hasValidUserData } = useUserStore.getState()
    return !hasValidUserData()
  }
}

// Export singleton instance
export const userService = new UserService()
