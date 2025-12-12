import { PrivyProvider } from '@privy-io/expo'
import Constants from 'expo-constants'
import React, { useEffect } from 'react'

interface PrivyProviderWrapperProps {
  children: React.ReactNode
}

export function PrivyProviderWrapper({ children }: PrivyProviderWrapperProps) {
  // Try multiple ways to get the environment variables
  const appId = Constants.expoConfig?.extra?.privyAppId || process.env.EXPO_PUBLIC_PRIVY_APP_ID
  const clientId = Constants.expoConfig?.extra?.privyClientId || process.env.EXPO_PUBLIC_PRIVY_CLIENT_ID

  // Debug configuration and add initialization timeout tracking
  useEffect(() => {
    if (__DEV__) {
      console.log('🔧 Privy Config:', {
        appId: appId ? '✅ Set' : '❌ Missing',
        clientId: clientId ? '✅ Set' : '❌ Missing',
      })

      // Add timeout warning for Privy initialization
      const timeout = setTimeout(() => {
        console.warn('⚠️ Privy taking longer than expected to initialize (>10s)')
      }, 10000)

      return () => clearTimeout(timeout)
    }
  }, [appId, clientId])

  if (!appId || !clientId) {
    console.error('❌ Privy configuration missing - check .env file')
    return <>{children}</>
  }

  return (
    <PrivyProvider
      appId={appId}
      clientId={clientId}
      config={{
        embedded: {
          solana: { createOnLogin: 'users-without-wallets' },
        },
      }}
    >
      {children}
    </PrivyProvider>
  )
}
