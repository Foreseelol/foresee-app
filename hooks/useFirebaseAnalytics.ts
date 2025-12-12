/* eslint-disable react-hooks/exhaustive-deps */
import { useUserStore } from '@/stores/user-store'
import analytics from '@react-native-firebase/analytics'
import * as Localization from 'expo-localization'
import { usePathname } from 'expo-router'
import { useCallback, useMemo } from 'react'
import { Platform } from 'react-native'

export interface UserPropertiesInterface {
  user_id: string
  country?: string
  balance?: number
  language?: string
}

// Common Params Interface
export interface CommonParamsInterface {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  screen_name?: string
  method?: string
  amount?: number
  currency?: string
  success?: boolean
  platform?: string
  error_code?: string
  error_message?: string
}

// Auth Event Params
export interface AuthParams {
  method?: 'X' | string
  user_id_hashed?: string
  success?: boolean
  error_code?: string
  error_message?: string
}

export type AuthEventName = 'auth_start' | 'auth_success' | 'auth_failure'

// Navigation & Button Event Params
export interface NavigationButtonParams {
  screen_name?: string
  button_name?: string
  url?: string
}

export type NavigationButtonEventName = 'screen_view' | 'button_click' | 'external_link_click'

// Home Screen Bet Event Params
export interface HomeScreenBetParams {
  feed_id?: string
  feed_type?: string
  item_count?: number
  event_id?: string
  market_id?: string
  bet_side?: string
  amount?: number
  currency?: string
  transaction_hash?: string
  error_message?: string
  success?: boolean
}

export type HomeScreenBetEventName = 'feed_view' | 'market_bet_initiated' | 'market_bet_success' | 'market_bet_failure'

// Campaign Event Params
export interface CampaignParams {
  campaign_id?: string
  event_count?: number
  amount?: number
  success?: boolean
  error_code?: string
  error_message?: string
  event_id?: string
  ticket_amount?: number
  currency?: string
}

export type CampaignEventName =
  | 'campaign_event_list_view'
  | 'ticket_claim_free'
  | 'ticket_claim_success'
  | 'ticket_claim_failure'
  | 'ticket_purchase_initiated'
  | 'ticket_purchase_success'
  | 'ticket_purchase_failure'

// User Profile Event Params
export interface UserProfileParams {
  screen_name?: string
  currency?: string
  amount?: number
  success?: boolean
  transaction_hash?: string
  error_code?: string
  error_message?: string
}

export type UserProfileEventName =
  | 'profile_deposit_initiated'
  | 'profile_withdraw_initiated'
  | 'profile_withdraw_success'
  | 'profile_withdraw_failure'

// Position Event Params
export interface PositionParams {
  position_count?: number
  position_id?: string
  event_id?: string
  market_id?: string
  amount?: number
  currency?: string
  success?: boolean
  transaction_hash?: string
  error_code?: string
  error_message?: string
}

export type PositionEventName =
  | 'position_history_view'
  | 'position_claim_initiated'
  | 'position_claim_success'
  | 'position_claim_failure'
  | 'position_close_initiated'
  | 'position_close_success'
  | 'position_close_failure'
  | 'open_orders_view'

// Campaign History Event Params
export interface CampaignHistoryParams {
  position_count?: number
}

export type CampaignHistoryEventName = 'campaign_history_view'

export interface RewardParams {
  event_id?: string
  campaign_id?: string
  amount?: number
  currency?: string
  success?: boolean
  transaction_hash?: string
  error_code?: string
  error_message?: string
}

export type RewardEventName = 'reward_claim_initiated' | 'reward_claim_success' | 'reward_claim_failure'

export interface ReferralParams {
  ref_code: string
  success?: boolean
  error_message?: string
}

export type ReferralEventName = 'add_ref_initiated' | 'add_ref_success' | 'add_ref_failure'

export const useFirebaseAnalytics = (
  customCommonParams?: Partial<Omit<CommonParamsInterface, 'screen_name' | 'platform' | 'language'>>,
) => {
  const pathname = usePathname()
  const { userProfile, walletBalances } = useUserStore()

  const autoDetectedParams = useMemo(() => {
    const platform = Platform.OS === 'web' ? 'web' : 'seeker'

    const locales = Localization.getLocales()
    const language = locales[0]?.languageTag

    const country = locales[0]?.regionCode

    return {
      platform,
      language,
      country,
    }
  }, [])

  const mergedUserProperties = useMemo(
    () => ({
      user_id: userProfile?.id || '',
      balance: walletBalances?.balances.find((item) => item.assetSymbol === 'USDC')?.totalBalance || 0,
      country: autoDetectedParams.country,
      language: autoDetectedParams.language,
    }),
    [autoDetectedParams, walletBalances, userProfile],
  )

  const commonParams = useMemo(
    () => ({
      ...customCommonParams,
      platform: autoDetectedParams.platform as 'seeker' | 'web',
      screen_name: pathname.replaceAll('/', ''),
      currency: 'USDC',
    }),
    [customCommonParams, autoDetectedParams.platform, pathname],
  )

  // Helper function to merge params with user properties and common params
  const mergeParams = useCallback(
    (eventParams: any) => {
      return {
        ...mergedUserProperties,
        ...commonParams,
        ...eventParams,
      }
    },
    [mergedUserProperties, commonParams],
  )

  const logAuthAction = useCallback(async (params: AuthParams, eventName: AuthEventName) => {
    try {
      await analytics().logEvent(eventName, mergeParams(params))
    } catch (error) {
      console.warn(`Failed to log ${eventName}:`, error)
    }
  }, [])

  // Navigation & Button Actions
  const logNavigationButtonAction = useCallback(
    async (params: NavigationButtonParams, eventName: NavigationButtonEventName) => {
      try {
        await analytics().logEvent(eventName as any, mergeParams(params))
      } catch (error) {
        console.warn(`Failed to log ${eventName}:`, error)
      }
    },
    [],
  )

  // Home Screen Bet Actions
  const logHomeScreenBetAction = useCallback(
    async (params: HomeScreenBetParams, eventName: HomeScreenBetEventName) => {
      try {
        await analytics().logEvent(eventName, mergeParams(params))
      } catch (error) {
        console.warn(`Failed to log ${eventName}:`, error)
      }
    },
    [mergedUserProperties, commonParams, pathname],
  )

  // Campaign Actions
  const logCampaignAction = useCallback(
    async (params: CampaignParams, eventName: CampaignEventName) => {
      try {
        await analytics().logEvent(eventName, mergeParams(params))
      } catch (error) {
        console.warn(`Failed to log ${eventName}:`, error)
      }
    },
    [mergedUserProperties, commonParams, pathname],
  )

  // User Profile Actions
  const logUserProfileAction = useCallback(
    async (params: UserProfileParams, eventName: UserProfileEventName) => {
      try {
        await analytics().logEvent(eventName, mergeParams(params))
      } catch (error) {
        console.warn(`Failed to log ${eventName}:`, error)
      }
    },
    [mergedUserProperties, commonParams, pathname],
  )

  // Position Actions
  const logPositionAction = useCallback(
    async (params: PositionParams, eventName: PositionEventName) => {
      try {
        await analytics().logEvent(eventName, mergeParams(params))
      } catch (error) {
        console.warn(`Failed to log ${eventName}:`, error)
      }
    },
    [mergedUserProperties, commonParams, pathname],
  )

  // Campaign History Actions
  const logCampaignHistoryAction = useCallback(
    async (params: CampaignHistoryParams, eventName: CampaignHistoryEventName) => {
      try {
        await analytics().logEvent(eventName, mergeParams(params))
      } catch (error) {
        console.warn(`Failed to log ${eventName}:`, error)
      }
    },
    [mergedUserProperties, commonParams, pathname],
  )

  // Reward Actions
  const logRewardAction = useCallback(
    async (params: RewardParams, eventName: RewardEventName) => {
      try {
        await analytics().logEvent(eventName, mergeParams(params))
      } catch (error) {
        console.warn(`Failed to log ${eventName}:`, error)
      }
    },
    [mergedUserProperties, commonParams, pathname],
  )

  const logReferralAction = useCallback(
    async (params: ReferralParams, eventName: ReferralEventName) => {
      try {
        await analytics().logEvent(eventName, mergeParams(params))
      } catch (error) {
        console.warn(`Failed to log ${eventName}:`, error)
      }
    },
    [mergedUserProperties, commonParams, pathname],
  )

  /**
   * Track custom events
   */
  const logCustomEvent = useCallback(
    async (params: Record<string, any>, eventName: string) => {
      try {
        await analytics().logEvent(eventName, mergeParams(params))
      } catch (error) {
        console.warn('Failed to log custom event:', error)
      }
    },
    [mergedUserProperties, commonParams, pathname],
  )

  return {
    logAuthAction,
    logNavigationButtonAction,
    logHomeScreenBetAction,
    logCampaignAction,
    logUserProfileAction,
    logPositionAction,
    logCampaignHistoryAction,
    logRewardAction,
    logReferralAction,
    logCustomEvent,
  }
}

export default useFirebaseAnalytics
