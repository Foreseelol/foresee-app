import { BaseResponseData, SupportedTokenEnum } from '@/models/common.model'
import { useAuthStore } from '@/stores/auth-store'
import {
  AssetsInterface,
  JupiterPositionStatInterface,
  SubmitReferenceInterface,
  UserHistoryResponse,
  UserProfile,
  UserStats,
  useUserStore,
  WalletBalancesType,
} from '@/stores/user-store'
import { CommonUtils, getConnection } from '@/utils/common.utils'
import {
  createAssociatedTokenAccountInstruction,
  createTransferInstruction,
  getAssociatedTokenAddress,
  TOKEN_PROGRAM_ID,
} from '@solana/spl-token'
import { LAMPORTS_PER_SOL, PublicKey, Transaction } from '@solana/web3.js'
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
      const refactorBalances = solanaBalances.balances
        .map((item) => {
          return {
            ...item,
            totalBalance: Number(item.totalBalance) / Math.pow(10, item.decimals),
            totalBalanceValue: Number(item.totalBalanceValue) / Math.pow(10, 6),
          }
        })
        .filter((item) => item.assetSymbol !== SupportedTokenEnum.SOL)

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

  async postSubmitReference(twitterHandle: string): Promise<{
    data?: SubmitReferenceInterface
    messageError?: string
  } | null> {
    try {
      const response = await createDappServices().post(`/users/submit-reference/${twitterHandle}`)

      const responseData: SubmitReferenceInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as SubmitReferenceInterface)

      if (response.data.message) {
        return {
          data: undefined,
          messageError: response.data.message,
        }
      } else if (responseData) {
        return {
          data: responseData,
          messageError: undefined,
        }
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

  async postLinkWalletService(walletAddress: string, signature: string): Promise<any> {
    try {
      const response = await createDappServices().post(`/users/link-wallet`, {
        walletAddress,
        signature,
      })

      if (response.status === 201) {
        return true
      }
      return false
    } catch (error) {
      console.error('❌ Failed to update user profile:', error)

      if (error instanceof APIError && error.code === 'UNAUTHORIZED') {
        this.handleAuthError()
      }

      throw error
    }
  }

  async postUnLinkWalletService(): Promise<any> {
    try {
      const response = await createDappServices().post(`/users/unlink-wallet`)

      if (response.status === 201) {
        return true
      }
      return false
    } catch (error) {
      console.error('❌ Failed to update user profile:', error)

      if (error instanceof APIError && error.code === 'UNAUTHORIZED') {
        this.handleAuthError()
      }

      throw error
    }
  }

  async createTransferTransaction(
    fromAddress: PublicKey,
    toAddress: PublicKey,
    tokenSymbol: SupportedTokenEnum,
    amount: number,
    assets: AssetsInterface[],
  ): Promise<Transaction | null> {
    const connection = await getConnection()

    const asset = assets?.find((asset) => asset.symbol == tokenSymbol.toString())
    if (!asset) {
      console.log('Not found token address to deposit')
      return null
    }

    const tokenAddress = asset.tokenAddress
    const amountInSmallestUnit = amount * Math.pow(10, asset.decimals)

    const senderATA = await getAssociatedTokenAddress(new PublicKey(tokenAddress), fromAddress, false)
    const receiverATA = await getAssociatedTokenAddress(new PublicKey(tokenAddress), toAddress, false)
    const instructions = []

    const receiverAccountInfo = await connection.getAccountInfo(receiverATA)
    if (!receiverAccountInfo) {
      instructions.push(
        createAssociatedTokenAccountInstruction(fromAddress, receiverATA, toAddress, new PublicKey(tokenAddress)),
      )
    }

    instructions.push(
      createTransferInstruction(senderATA, receiverATA, fromAddress, amountInSmallestUnit, [], TOKEN_PROGRAM_ID),
    )

    const transaction = new Transaction()

    transaction.add(...instructions)

    const { blockhash } = await connection.getLatestBlockhash()
    transaction.recentBlockhash = blockhash
    transaction.feePayer = fromAddress

    return transaction
  }

  async getSolBalance(walletAddress: string) {
    const { setSolBalance } = useUserStore.getState()
    try {
      const connection = await getConnection()

      const balanceInLamports = await connection.getBalance(new PublicKey(walletAddress))

      const balanceInSol = balanceInLamports / LAMPORTS_PER_SOL

      setSolBalance(balanceInSol || 0)

      return balanceInSol || 0
    } catch (error) {
      console.error('Error getting SOL balance:', error)
      setSolBalance(0)
      return 0
    }
  }

  async convertTokenPrice(inputMint: string, outputMint: string, amount: number, outputDecimals: number) {
    try {
      const response = await createDappServices().get(`/swap/quote`, {
        inTokenAddress: inputMint,
        outTokenAddress: outputMint,
        amount: amount,
        slippage: 50,
      })

      if (response?.data?.statusCode === 200 || response?.data?.data) {
        const responseData = response?.data?.data

        return responseData?.outAmount ? Number(responseData?.outAmount) / Math.pow(10, outputDecimals) : 0
      }

      return 0
    } catch (error) {
      console.error('Error converting token price:', error)
      return 0
    }
  }

  async swapTransactionService(inTokenAddress: string, outTokenAddress: string, amount: number) {
    try {
      const response = await createDappServices().post(`/swap`, {
        inTokenAddress,
        outTokenAddress,
        amount: amount,
        slippage: 50,
      })

      if (response?.data?.statusCode === 201 || response?.data?.data) {
        const responseData = response?.data?.data

        return responseData?.swapTransaction || null
      }

      return null
    } catch (error) {
      console.error('Error swapBalanceService:', error)
      return null
    }
  }

  async fetchListAssets(): Promise<AssetsInterface[]> {
    const { setAssets } = useUserStore.getState()
    try {
      const assets = await apiClient.getListAssets()

      setAssets(assets?.data)
      return assets?.data
    } catch (error) {
      setAssets(null)
      console.error('❌ Failed to fetch list assets:', error)
      throw error
    }
  }

  async getUserHistoryService(
    filter: string,
    pageNum?: number,
    pageSize?: number,
  ): Promise<UserHistoryResponse | null> {
    try {
      const response = await createDappServices().get(`/user-history`, { filter, pageNum, pageSize })

      const responseData: UserHistoryResponse =
        CommonUtils.getDappServicesResponseData(response) || ({} as UserHistoryResponse)

      if (responseData) {
        return responseData
      }
      return null
    } catch (error) {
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
