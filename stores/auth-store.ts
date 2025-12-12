import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface AuthState {
  // Token data
  accessToken: string | null
  clickButtonConnect: boolean

  // Actions
  setAccessToken: (token: string) => void
  getAccessToken: () => string | null
  clearTokenData: () => void
  setClickButtonConnect: (clickButtonConnect: boolean) => void
  refreshAccessToken: () => Promise<string | null>

  // Computed
  isAuthenticated: boolean
  signInMessageError: string | null
  setSignInMessageError: (signInMessageError: string | null) => void
}

let privyGetAccessToken: (() => Promise<string | null>) | null = null

export const setPrivyMethods = (getToken: () => Promise<string | null>) => {
  privyGetAccessToken = getToken
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      accessToken: null,
      signInMessageError: null,
      clickButtonConnect: false,

      // Actions
      setAccessToken: (accessToken: string) => {
        set({ accessToken })
      },

      getAccessToken: () => {
        return get().accessToken
      },

      clearTokenData: () => {
        set({ accessToken: null })
      },

      setClickButtonConnect: (clickButtonConnect) => {
        set({ clickButtonConnect })
      },

      setSignInMessageError: (signInMessageError: string | null) => {
        set({ signInMessageError: signInMessageError })
      },

      refreshAccessToken: async () => {
        try {
          if (!privyGetAccessToken) {
            console.warn('⚠️ Privy not initialized')
            return null
          }

          const freshToken = await privyGetAccessToken()

          if (freshToken) {
            set({ accessToken: freshToken })
            return freshToken
          }

          return null
        } catch (error) {
          console.error('❌ Failed to refresh access token:', error)
          return null
        }
      },

      // Computed properties
      get isAuthenticated() {
        return !!get().accessToken
      },
    }),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
