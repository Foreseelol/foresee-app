import {
  getMessaging,
  AuthorizationStatus,
  FirebaseMessagingTypes,
  getToken as getMessagingToken,
  onMessage as onMessagingMessage,
  hasPermission as hasMessagingPermission,
  onTokenRefresh as onMessagingTokenRefresh,
  subscribeToTopic as subscribeToMessagingTopic,
  requestPermission as requestMessagingPermission,
  unsubscribeFromTopic as unsubscribeFromMessagingTopic,
  setBackgroundMessageHandler as setMessagingBackgroundHandler,
  getInitialNotification as getMessagingInitialNotification,
} from '@react-native-firebase/messaging'
import { getApp } from '@react-native-firebase/app'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, AppState, AppStateStatus, Platform, PermissionsAndroid } from 'react-native'

import AsyncStorage from '@react-native-async-storage/async-storage'

export interface NotificationData {
  id: string
  title: string
  body: string
  type: 'transaction' | 'price_alert' | 'system' | 'defi_update' | 'security' | 'promotional'
  data?: {
    transactionId?: string
    tokenSymbol?: string
    amount?: string
    walletAddress?: string
    actionUrl?: string
    [key: string]: any
  }
  timestamp: number
  read: boolean
}

export interface NotificationSettings {
  transactionAlerts: boolean
  priceAlerts: boolean
  securityAlerts: boolean
  systemUpdates: boolean
  promotional: boolean
  dnd: boolean // Do not disturb
  dndStartHour: number // 22 (10 PM)
  dndEndHour: number // 8 (8 AM)
}

const DEFAULT_SETTINGS: NotificationSettings = {
  transactionAlerts: true,
  priceAlerts: true,
  securityAlerts: true,
  systemUpdates: true,
  promotional: true,
  dnd: false,
  dndStartHour: 22,
  dndEndHour: 8,
}

const STORAGE_KEYS = {
  FCM_TOKEN: '@ensofi_fcm_token',
  NOTIFICATION_SETTINGS: '@ensofi_notification_settings',
  NOTIFICATION_HISTORY: '@ensofi_notification_history',
} as const

export const useFirebaseNotifications = () => {
  const messagingInstance = getMessaging(getApp())

  const [fcmToken, setFcmToken] = useState<string | null>(null)
  const [authorizationStatus, setAuthorizationStatus] = useState<number>(AuthorizationStatus.NOT_DETERMINED)
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS)
  const [notificationHistory, setNotificationHistory] = useState<NotificationData[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const appState = useRef(AppState.currentState)
  const initializationRef = useRef(false)

  /**
   * Request user permission for notifications
   */
  const requestUserPermission = useCallback(async (): Promise<boolean> => {
    try {
      console.log('🔑 Requesting notification permission...')

      // For Android 13+ (API level 33+), request POST_NOTIFICATIONS permission first
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const hasPermission = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)

        if (!hasPermission) {
          const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)

          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            console.log('❌ Android notification permission denied')
            return false
          }
        }
      }

      // Check if Firebase permission is already granted
      const currentAuthStatus = await hasMessagingPermission(messagingInstance)
      if (
        currentAuthStatus === AuthorizationStatus.AUTHORIZED ||
        currentAuthStatus === AuthorizationStatus.PROVISIONAL
      ) {
        console.log('✅ Notification permission already granted')
        setAuthorizationStatus(currentAuthStatus)
        return true
      }

      // Request Firebase messaging permission
      const authStatus = await requestMessagingPermission(messagingInstance)

      const enabled = authStatus === AuthorizationStatus.AUTHORIZED || authStatus === AuthorizationStatus.PROVISIONAL

      if (enabled) {
        console.log('✅ Notification permission granted')
        setAuthorizationStatus(authStatus)
      } else {
        console.log('❌ Notification permission denied')
        setAuthorizationStatus(authStatus)
      }

      return enabled
    } catch (error) {
      console.warn('Failed to request notification permission:', error)
      return false
    }
  }, [messagingInstance]) /**
   * Get FCM registration token
   */
  const getFCMToken = useCallback(async (): Promise<string | null> => {
    try {
      const token = await getMessagingToken(messagingInstance)
      setFcmToken(token)

      // Store token locally
      await AsyncStorage.setItem(STORAGE_KEYS.FCM_TOKEN, token)

      console.log('🔑 FCM Token:', token)
      return token
    } catch (error) {
      console.warn('Failed to get FCM token:', error)
      return null
    }
  }, [messagingInstance])

  /**
   * Subscribe to topic for targeted notifications
   */
  const subscribeToTopic = useCallback(
    async (topic: string): Promise<boolean> => {
      try {
        console.log(`📢 Subscribing to topic: ${topic}`)
        await subscribeToMessagingTopic(messagingInstance, topic)
        console.log(`✅ Successfully subscribed to topic: ${topic}`)
        return true
      } catch (error) {
        console.warn(`Failed to subscribe to topic ${topic}:`, error)
        return false
      }
    },
    [messagingInstance],
  )

  /**
   * Unsubscribe from topic
   */
  const unsubscribeFromTopic = useCallback(
    async (topic: string): Promise<boolean> => {
      try {
        await unsubscribeFromMessagingTopic(messagingInstance, topic)
        console.log(`❌ Unsubscribed from topic: ${topic}`)
        return true
      } catch (error) {
        console.warn(`Failed to unsubscribe from topic ${topic}:`, error)
        return false
      }
    },
    [messagingInstance],
  )

  /**
   * Get current notification settings
   */
  const getNotificationSettings = useCallback(async (): Promise<NotificationSettings> => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATION_SETTINGS)
      const settings = stored ? JSON.parse(stored) : DEFAULT_SETTINGS
      setNotificationSettings(settings)
      return settings
    } catch (error) {
      console.warn('Failed to get notification settings:', error)
      return DEFAULT_SETTINGS
    }
  }, [])

  /**
   * Update notification settings
   */
  const updateNotificationSettings = useCallback(
    async (newSettings: Partial<NotificationSettings>): Promise<void> => {
      try {
        const currentSettings = await getNotificationSettings()
        const updatedSettings = { ...currentSettings, ...newSettings }

        await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_SETTINGS, JSON.stringify(updatedSettings))
        setNotificationSettings(updatedSettings)

        console.log('⚙️ Notification settings updated:', newSettings)
      } catch (error) {
        console.warn('Failed to update notification settings:', error)
      }
    },
    [getNotificationSettings],
  )

  /**
   * Check if notifications should be shown (respect DND settings)
   */
  const shouldShowNotification = useCallback(
    (type: NotificationData['type']): boolean => {
      const settings = notificationSettings
      const now = new Date()
      const currentHour = now.getHours()

      // Check do not disturb
      if (settings.dnd) {
        const isDndTime =
          settings.dndStartHour > settings.dndEndHour
            ? currentHour >= settings.dndStartHour || currentHour < settings.dndEndHour
            : currentHour >= settings.dndStartHour && currentHour < settings.dndEndHour

        // Always show security alerts even during DND
        if (isDndTime && type !== 'security') {
          return false
        }
      }

      // Check specific notification type settings
      switch (type) {
        case 'transaction':
          return settings.transactionAlerts
        case 'price_alert':
          return settings.priceAlerts
        case 'security':
          return settings.securityAlerts
        case 'system':
          return settings.systemUpdates
        case 'promotional':
          return settings.promotional
        case 'defi_update':
          return settings.systemUpdates
        default:
          return true
      }
    },
    [notificationSettings],
  )

  /**
   * Handle foreground message
   */
  const handleForegroundMessage = useCallback(
    (message: FirebaseMessagingTypes.RemoteMessage) => {
      if (!message.notification) return

      const notificationData: NotificationData = {
        id: message.messageId || Date.now().toString(),
        title: message.notification.title || 'EnsoFi Notification',
        body: message.notification.body || '',
        type: (message.data?.type as NotificationData['type']) || 'system',
        data: message.data,
        timestamp: Date.now(),
        read: false,
      }

      // Check if we should show this notification
      if (!shouldShowNotification(notificationData.type)) {
        return
      }

      // Show in-app alert for important notifications
      if (['transaction', 'security'].includes(notificationData.type)) {
        Alert.alert(notificationData.title, notificationData.body, [
          { text: 'Dismiss', style: 'cancel' },
          {
            text: 'View',
            onPress: () => {
              // Handle navigation based on notification data
              if (notificationData.data?.actionUrl) {
                console.log('Navigate to:', notificationData.data.actionUrl)
              }
            },
          },
        ])
      }
      // TODO display notification

      console.log('📨 Foreground notification received:', notificationData)
    },
    [shouldShowNotification],
  )

  /**
   * Handle background/quit state message
   */
  const handleBackgroundMessage = useCallback(async (message: FirebaseMessagingTypes.RemoteMessage) => {
    if (!message.notification) return Promise.resolve()

    const notificationData: NotificationData = {
      id: message.messageId || Date.now().toString(),
      title: message.notification.title || 'EnsoFi Notification',
      body: message.notification.body || '',
      type: (message.data?.type as NotificationData['type']) || 'system',
      data: message.data,
      timestamp: Date.now(),
      read: false,
    }
    // TODO display notification

    console.log('🔔 Background notification received:', notificationData)
    return Promise.resolve()
  }, [])

  /**
   * Initialize notifications
   */
  const initializeNotifications = useCallback(async (): Promise<boolean> => {
    if (initializationRef.current) {
      console.log('🔔 Notifications already initialized, skipping...')
      return true
    }

    try {
      console.log('🔔 Initializing Firebase notifications...')
      initializationRef.current = true

      // Request permission first
      const hasPermission = await requestUserPermission()
      if (!hasPermission) {
        initializationRef.current = false
        return false
      }

      // Get FCM token
      await getFCMToken()

      // Load settings and history
      const currentSettings = await getNotificationSettings()

      // Subscribe to default topics based on freshly loaded settings
      if (currentSettings.transactionAlerts) {
        await subscribeToTopic('transaction_alerts')
      }
      if (currentSettings.priceAlerts) {
        await subscribeToTopic('price_alerts')
      }
      if (currentSettings.securityAlerts) {
        await subscribeToTopic('security_alerts')
      }
      if (currentSettings.systemUpdates) {
        await subscribeToTopic('system_updates')
      }

      console.log('✅ Notifications initialized successfully')
      return true
    } catch (error) {
      console.warn('Failed to initialize notifications:', error)
      initializationRef.current = false
      return false
    }
  }, [requestUserPermission, getFCMToken, getNotificationSettings, subscribeToTopic])

  /**
   * Setup message handlers
   */
  useEffect(() => {
    // Foreground message handler
    const unsubscribeForeground = onMessagingMessage(messagingInstance, handleForegroundMessage)

    // Background message handler
    setMessagingBackgroundHandler(messagingInstance, handleBackgroundMessage)

    // Token refresh handler
    const unsubscribeTokenRefresh = onMessagingTokenRefresh(messagingInstance, async (token) => {
      console.log('🔄 FCM Token refreshed:', token.substring(0, 20) + '...')
      setFcmToken(token)
      await AsyncStorage.setItem(STORAGE_KEYS.FCM_TOKEN, token)
    })

    // App state change handler
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        // App has come to foreground, refresh notification history
        // TODO handle message here
      }
      appState.current = nextAppState
    }

    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange)

    return () => {
      unsubscribeForeground()
      unsubscribeTokenRefresh()
      appStateSubscription?.remove()
    }
  }, [handleForegroundMessage, handleBackgroundMessage, messagingInstance])

  /**
   * Check if app was opened from notification
   */
  const checkInitialNotification = useCallback(async () => {
    try {
      const initialNotification = await getMessagingInitialNotification(messagingInstance)
      if (initialNotification) {
        console.log('🎯 App opened from notification:', initialNotification)

        // Handle the notification action
        if (initialNotification.data?.actionUrl) {
          console.log('Navigate to:', initialNotification.data.actionUrl)
        }
      }
    } catch (error) {
      console.warn('Failed to check initial notification:', error)
    }
  }, [messagingInstance])

  return {
    // State
    fcmToken,
    authorizationStatus,
    notificationSettings,
    notificationHistory,
    unreadCount,

    // Core functions
    initializeNotifications,
    requestUserPermission,
    getFCMToken,

    // Topic management
    subscribeToTopic,
    unsubscribeFromTopic,

    // Settings management
    getNotificationSettings,
    updateNotificationSettings,

    // Utility functions
    shouldShowNotification,
    checkInitialNotification,
  }
}

export default useFirebaseNotifications
