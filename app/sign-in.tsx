import { ForeseeLogo, PowerByPrivyImage, SigninBanner } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ConnectButton } from '@/components/auth/connect-button'
import { ErrorStateCard } from '@/components/auth/error-state-card'
import LogoAnimation from '@/components/logo-animation'
import { usePrivyAuth } from '@/hooks/use-privy-auth'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { useAuthStore } from '@/stores/auth-store'
import { useUserStore } from '@/stores/user-store'
import { isNil } from 'lodash'
import React, { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { storageHelper } from './utils/storage'

type AuthState = 'idle' | 'authenticating' | 'error'

export default function SignInScreen() {
  const { setIsFirstConnect } = useUserStore()
  const { isReady, login } = usePrivyAuth()
  const { signInMessageError, setSignInMessageError } = useAuthStore()
  const analytics = useFirebaseAnalytics()

  const [authState, setAuthState] = useState<AuthState>('idle')

  const handleConnectX = useCallback(async () => {
    if (!isReady || authState === 'authenticating') {
      return
    }

    try {
      setAuthState('authenticating')
      analytics.logAuthAction({ method: 'X' }, 'auth_start')

      await storageHelper.setFirstSignIn(true)

      setIsFirstConnect(true)
      await login()
    } catch (error: any) {
      console.error('❌ Authentication error:', error)
      setIsFirstConnect(false)
    }
  }, [authState, isReady])

  const handleRetry = useCallback(async () => {
    setSignInMessageError(null)
    setAuthState('idle')
    await handleConnectX()
  }, [handleConnectX, setSignInMessageError])

  const handleBackToGuidance = useCallback(async () => {
    setSignInMessageError(null)
    setAuthState('idle')
  }, [setSignInMessageError])

  const showLoading = authState === 'authenticating'

  if (showLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <LogoAnimation />
          <AppText style={{ fontSize: 14, color: '#C0C0C2' }}>
            {authState === 'authenticating' ? 'Connecting with X...' : 'Waiting...'}
          </AppText>
        </View>
      </View>
    )
  }

  if (!isNil(signInMessageError) || authState === 'error') {
    return (
      <ErrorScreen onRetryPress={handleRetry} onCancelPress={handleBackToGuidance} onBackPress={handleBackToGuidance} />
    )
  }

  return <GuidanceScreen onConnectPress={handleConnectX} />
}

function GuidanceScreen({ onConnectPress }: { onConnectPress: () => void }) {
  return (
    <View style={styles.container}>
      <View style={styles.screenContent}>
        <View style={styles.iconContainer}>
          <AppImage source={ForeseeLogo} style={styles.logo} />
          <AppText style={styles.screenTitle}>Foresee it!</AppText>
        </View>

        <AppImage source={SigninBanner} style={styles.banner} />

        <View style={styles.wrapperFeature}>
          <AppText style={{ fontSize: 24 }}>Make predictions social</AppText>

          <AppText
            style={{
              fontSize: 14,
              fontFamily: 'Rubik_400Regular',
              color: '#C0C0C2',
              textAlign: 'center',
            }}
          >
            Join to follow friends, predict trending events, and track your performance in one place.
          </AppText>
        </View>

        <View style={{ width: '100%', alignItems: 'center', gap: 15 }}>
          <ConnectButton onPress={onConnectPress} style={styles.connectButton}>
            Sign in via X
          </ConnectButton>

          <AppImage source={PowerByPrivyImage} style={{ width: 150, height: 13 }} />
        </View>
      </View>
    </View>
  )
}

function ErrorScreen({
  onRetryPress,
  onCancelPress,
  onBackPress,
}: {
  onRetryPress: () => void
  onCancelPress: () => void
  onBackPress: () => void
}) {
  return (
    <View style={[styles.container]}>
      <ErrorStateCard onRetry={onRetryPress} onCancel={onCancelPress} showBackButton={true} onBackPress={onBackPress} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 24,
    alignContent: 'center',
    justifyContent: 'center',
  },
  screenContent: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 20,
    gap: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 56,
    height: 56,
  },
  screenTitle: {
    textAlign: 'center',
    marginBottom: 8,
    fontSize: 24,
  },
  banner: {
    width: 332,
    height: 328,
    marginTop: -40,
    marginBottom: -60,
  },
  wrapperFeature: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    alignItems: 'center',
  },
  connectButton: {
    marginTop: 100,
    width: '100%',
  },
  foreseeLogo: {
    fontSize: 28,
  },
})
