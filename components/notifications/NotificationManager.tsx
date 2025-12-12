import React, { useEffect, useRef } from 'react'
import { Platform } from 'react-native'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { useFirebaseNotifications } from '@/hooks/useFirebaseNotifications'

interface NotificationManagerProps {
  children: React.ReactNode
  onNavigate?: (path: string) => void
}

export const NotificationManager: React.FC<NotificationManagerProps> = ({ children, onNavigate }) => {
  const analytics = useFirebaseAnalytics()
  const notifications = useFirebaseNotifications()

  // Track initialization state
  const initializationRef = useRef(false)

  // Initialize notifications when component mounts
  useEffect(() => {
    const initializeNotifications = async () => {
      if (initializationRef.current) {
        console.log('🔔 Notifications already initialized, skipping...')
        return
      }

      try {
        console.log('🔔 Initializing Firebase notifications...')
        initializationRef.current = true

        // Request permissions and setup notifications
        const success = await notifications.initializeNotifications()

        if (success) {
          console.log('✅ Notifications initialized successfully')

          // Track successful initialization
          await analytics.logCustomEvent(
            {
              fcm_token_available: !!notifications.fcmToken,
              platform: Platform.OS,
              success: true,
            },
            'notification_init_success',
          )
        } else {
          console.log('❌ Notifications initialization failed')
          initializationRef.current = false // Allow retry on failure

          // Track failed initialization
          await analytics.logCustomEvent(
            {
              authorization_status: notifications.authorizationStatus,
              platform: Platform.OS,
              success: false,
              error_code: 'notification_initialization_failed',
              error_message: 'Failed to initialize notifications',
            },
            'notification_init_failed',
          )
        }
      } catch (error) {
        console.error('❌ Notification initialization error:', error)
        initializationRef.current = false // Allow retry on error
        await analytics.logCustomEvent(
          {
            error_message: error instanceof Error ? error.message : 'Unknown error',
            error_code: `notification_initialization_error`,
            success: false,
            platform: Platform.OS,
          },
          'notification_init_failed',
        )
      }
    }

    initializeNotifications()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Intentionally run only once on mount

  // Check for initial notification when app opens
  useEffect(() => {
    const checkInitialNotification = async () => {
      try {
        await notifications.checkInitialNotification()

        // The hook internally handles the initial notification
        // We can track that the check was performed
        await analytics.logCustomEvent(
          {
            platform: Platform.OS,
            success: true,
          },
          'initial_notification_checked',
        )
      } catch (error) {
        console.error('❌ Error checking initial notification:', error)

        await analytics.logCustomEvent(
          {
            error_message: error instanceof Error ? error.message : 'Unknown error',
            error_code: `initial_notification_check_error`,
            success: false,
            platform: Platform.OS,
          },
          'initial_notification_check_failed',
        )
      }
    }

    // Delay to allow notifications to initialize first
    const timeoutId = setTimeout(checkInitialNotification, 1000)

    return () => clearTimeout(timeoutId)
  }, [notifications])

  return <>{children}</>
}
