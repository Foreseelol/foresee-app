import { APIError } from '@/services/api-client'
import { userService } from '@/services/user-service'
import { useAuthStore } from '@/stores/auth-store'
import { UserProfile, UserStats, useUserStore } from '@/stores/user-store'
import { useCallback, useEffect, useState } from 'react'

export interface UseUserDataReturn {
  // Data
  userProfile: UserProfile | null
  userStats: UserStats | null
  walletBalances: any | null

  // State
  isLoading: boolean
  isRefreshing: boolean
  error: string | null
  isDataStale: boolean

  // Actions
  refreshUserData: () => Promise<void>
  refreshUserProfile: () => Promise<void>
  refreshWalletBalancesData: () => Promise<void>
  refreshUserStats: () => Promise<void>
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>
  clearError: () => void

  // Quick accessors
  userId: string | null
  twitterHandle: string | null
  displayName: string | null
  avatarUrl: string | null
}

export function useUserData(): UseUserDataReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Store selectors
  const userProfile = useUserStore((state) => state.userProfile)
  const userStats = useUserStore((state) => state.userStats)
  const isDataStale = useUserStore((state) => state.isUserDataExpired())
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const walletBalances = useUserStore((state) => state.walletBalances)

  // Quick accessors
  const userId = useUserStore((state) => state.getUserId())
  const twitterHandle = useUserStore((state) => state.getTwitterHandle())
  const displayName = useUserStore((state) => state.getDisplayName())
  const avatarUrl = useUserStore((state) => state.getAvatarUrl())

  const handleError = (err: unknown) => {
    if (err instanceof APIError) {
      setError(err.message)
    } else if (err instanceof Error) {
      setError(err.message)
    } else {
      setError('An unexpected error occurred')
    }
    console.error('❌ User data error:', err)
  }

  const refreshUserProfile = useCallback(async () => {
    if (!isAuthenticated) {
      setError('Not authenticated')
      return
    }

    try {
      setError(null)
      if (!userProfile) setIsLoading(true)
      else setIsRefreshing(true)

      await userService.fetchCurrentUser(true) // Force refresh
    } catch (error) {
      handleError(error)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [isAuthenticated, userProfile])

  const refreshUserStats = useCallback(async () => {
    if (!isAuthenticated) {
      setError('Not authenticated')
      return
    }

    try {
      setError(null)

      await userService.fetchCurrentUserStats(true) // Force refresh
    } catch (error) {
      handleError(error)
    }
  }, [isAuthenticated])

  const refreshUserData = useCallback(async () => {
    if (!isAuthenticated) {
      setError('Not authenticated')
      return
    }

    try {
      setError(null)
      if (!userProfile) setIsLoading(true)
      else setIsRefreshing(true)

      // Fetch both profile and stats in parallel
      await Promise.all([
        userService.fetchCurrentUser(true),
        userService.fetchCurrentUserStats(true),
        userService.fetchWalletBalances(true).catch(() => {
          // Stats are optional, don't fail the whole operation
          console.warn('⚠️ Failed to fetch user stats')
        }),
      ])
    } catch (error) {
      handleError(error)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [isAuthenticated, userProfile])

  const refreshWalletBalancesData = useCallback(async () => {
    try {
      setError(null)
      if (!walletBalances) setIsLoading(true)
      else setIsRefreshing(true)

      await userService.fetchWalletBalances(true) // Force refresh
    } catch (error) {
      handleError(error)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [walletBalances])

  // Auto-refresh stale data on mount or when authentication changes
  useEffect(() => {
    if (isAuthenticated && (isDataStale || !userProfile)) {
      refreshUserData()
    }
  }, [isAuthenticated, isDataStale, userProfile, refreshUserData])

  const updateUserProfile = useCallback(
    async (data: Partial<UserProfile>) => {
      if (!isAuthenticated) {
        setError('Not authenticated')
        return
      }

      try {
        setError(null)
        setIsRefreshing(true)

        await userService.updateCurrentUser(data)

        console.log('✅ User profile updated successfully')
      } catch (error) {
        handleError(error)
        throw error // Re-throw so calling code can handle it
      } finally {
        setIsRefreshing(false)
      }
    },
    [isAuthenticated],
  )

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    // Data
    userProfile,
    userStats,
    walletBalances,

    // State
    isLoading,
    isRefreshing,
    error,
    isDataStale,

    // Actions
    refreshUserData,
    refreshUserProfile,
    refreshWalletBalancesData,
    refreshUserStats,
    updateUserProfile,
    clearError,

    // Quick accessors
    userId,
    twitterHandle,
    displayName,
    avatarUrl,
  }
}
