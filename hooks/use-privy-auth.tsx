import { storageHelper } from '@/app/utils/storage'
import { useCustomAlert } from '@/hooks/useCustomAlert'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { userService } from '@/services/user-service'
import { useAuthStore } from '@/stores/auth-store'
import { useUserStore } from '@/stores/user-store'
import { useLoginWithOAuth, usePrivy } from '@privy-io/expo'
import { router } from 'expo-router'
import { useCallback, useEffect, useRef } from 'react'

export interface PrivyAuthState {
  // Auth state
  isLoggedIn: boolean
  isLoading: boolean
  isReady: boolean
  user: any | null
  signinMessageError: string | null
  error: any

  // Auth methods
  login: () => Promise<void>
  logout: () => Promise<void>

  // User info
  getUserId: () => string | null
  getTwitterHandle: () => string | null
  getDisplayName: () => string | null
  getAvatarUrl: () => string | null

  // Token management
  getAccessToken: () => Promise<string | null>
}

export function usePrivyAuth(): PrivyAuthState {
  const { setIsFirstConnect } = useUserStore()
  const { user, isReady, logout: privyLogout, getAccessToken: getPrivyAccessToken, error } = usePrivy()
  const { login: privyLogin } = useLoginWithOAuth()

  const isAuthenticatingRef = useRef(false)
  const { showError } = useCustomAlert()
  const analytics = useFirebaseAnalytics()

  const authStore = useAuthStore()
  const userStore = useUserStore()

  const twitterAccount = user?.linked_accounts?.find((account) => account.type === 'twitter_oauth') as any

  const initializeUserAfterLogin = useCallback(async (userId: string) => {
    if (isAuthenticatingRef.current) {
      console.log('⏳ Authentication already in progress, skipping...')
      return
    }

    try {
      isAuthenticatingRef.current = true

      const privyToken = await getPrivyAccessToken()
      if (!privyToken) {
        throw new Error('Failed to get Privy access token')
      }

      await userService.initializeUserData(privyToken)

      analytics.logAuthAction(
        {
          method: 'X',
          user_id_hashed: userId,
          success: true,
        },
        'auth_success',
      )

      console.log('✅ User initialization completed')
    } catch (error: any) {
      console.error('❌ User initialization failed:', error)

      // Clean up on error
      authStore.clearTokenData()
      userStore.clearUserData()
      authStore.setSignInMessageError(error.message)
      setIsFirstConnect(false)

      throw error
    } finally {
      isAuthenticatingRef.current = false
    }
  }, [])

  const handleLogin = useCallback(async (): Promise<void> => {
    if (!isReady) {
      const errorMsg = 'Authentication system not ready'
      authStore.setSignInMessageError(errorMsg)
      throw new Error(errorMsg)
    }

    if (isAuthenticatingRef.current) {
      return
    }

    try {
      const loginResponse = await privyLogin({
        provider: 'twitter',
      })

      if (loginResponse?.id) {
        await initializeUserAfterLogin(loginResponse.id)
      } else {
        throw new Error('No user ID returned from Privy login')
      }
    } catch (error: any) {
      console.error('❌ Login failed:', error)

      analytics.logAuthAction(
        {
          method: 'X',
          success: false,
          error_message: error.message,
        },
        'auth_failure',
      )
      setIsFirstConnect(false)

      await handleLogout()

      const errorMessage = error.message || 'Failed to connect with X. Please try again.'
      authStore.setSignInMessageError(errorMessage)
      showError(errorMessage)

      throw error
    }
  }, [isReady])

  const handleLogout = useCallback(async () => {
    try {
      await userService.logout()

      await storageHelper.clearFirstSignIn()

      privyLogout()

      router.replace('/sign-in')
    } catch (error) {
      console.error('❌ Logout error:', error)

      authStore.clearTokenData()
      userStore.clearUserData()
      authStore.setSignInMessageError(null)
    }
  }, [])

  const handleGetAccessToken = useCallback(async (): Promise<string | null> => {
    try {
      const cachedToken = authStore.getAccessToken()
      if (cachedToken) {
        return cachedToken
      }

      if (!user) {
        return null
      }

      const token = await getPrivyAccessToken()

      if (token) {
        authStore.setAccessToken(token)
      }

      return token
    } catch (error) {
      console.error('❌ Failed to get access token:', error)
      setIsFirstConnect(false)
      return null
    }
  }, [])

  const getUserId = useCallback((): string | null => {
    return userStore.getUserId() || user?.id || null
  }, [userStore, user])

  const getTwitterHandle = useCallback((): string | null => {
    return userStore.getTwitterHandle() || twitterAccount?.username || null
  }, [userStore, twitterAccount])

  const getDisplayName = useCallback((): string | null => {
    const cachedName = userStore.getDisplayName()
    if (cachedName && cachedName !== 'User') return cachedName

    return twitterAccount?.name || twitterAccount?.username || 'User'
  }, [userStore, twitterAccount])

  const getAvatarUrl = useCallback((): string | null => {
    return userStore.getAvatarUrl() || twitterAccount?.profile_picture_url || null
  }, [userStore, twitterAccount])

  useEffect(() => {
    if (__DEV__) {
      console.log('🔐 Privy Auth State:', {
        ready: isReady,
        privyLoggedIn: !!user,
        storeAuthenticated: authStore.isAuthenticated,
        userId: user?.id,
        twitterAccount: twitterAccount?.username,
        cachedUser: userStore.getUserId(),
      })
    }
  }, [isReady, user, twitterAccount, authStore.isAuthenticated, userStore])

  return {
    isLoggedIn: authStore.isAuthenticated || !!user,
    isLoading: isAuthenticatingRef.current,
    isReady: isReady,
    user: userStore.userProfile || user,
    signinMessageError: authStore.signInMessageError,
    error,

    login: handleLogin,
    logout: handleLogout,

    getUserId,
    getTwitterHandle,
    getDisplayName,
    getAvatarUrl,

    getAccessToken: handleGetAccessToken,
  }
}
