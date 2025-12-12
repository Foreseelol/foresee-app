import { AppText } from '@/components/app-text'
import React from 'react'
import { StyleSheet, TouchableOpacity, View } from 'react-native'
import { ConnectButton } from './connect-button'

import animationData from '@/assets/lottie-animation/ConnectionError.json'
import LottieView from 'lottie-react-native'
import { ArrowDirectionIcon } from '../icons'

export interface ErrorStateCardProps {
  onRetry: () => void
  onCancel: () => void
  showBackButton?: boolean
  onBackPress?: () => void
}

export function ErrorStateCard({ onRetry, onCancel, onBackPress }: ErrorStateCardProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={onBackPress}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <ArrowDirectionIcon color="#FFFFFF" />
      </TouchableOpacity>
      <View style={{ alignItems: 'center', gap: 24 }}>
        <LottieView source={animationData} autoPlay loop style={styles.lottieView} resizeMode="contain" />

        <View style={styles.contentContainer}>
          <AppText style={styles.title}>Sorry about this</AppText>

          <AppText style={styles.message}>We could not find your information. Please try again.</AppText>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <ConnectButton onPress={onRetry} style={styles.primaryButton}>
          Try again
        </ConnectButton>

        <ConnectButton onPress={onCancel} style={styles.secondaryButton}>
          Cancel
        </ConnectButton>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 24,
    justifyContent: 'space-between',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  lottieView: {
    width: 180,
    height: 180,
  },
  backButton: {
    alignSelf: 'flex-start',
  },

  iconContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  errorIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EA4335',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorIconText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  contentContainer: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
  },
  title: {
    textAlign: 'center',
    fontFamily: 'Rubik_700Bold',
    fontSize: 24,
  },
  message: {
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'Rubik_400Regular',
    fontSize: 14,
  },
  buttonContainer: {
    gap: 12,
    marginTop: 20,
  },
  primaryButton: {
    marginHorizontal: 0,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#5B5B5C',
    backgroundColor: '#282829',
  },
})
