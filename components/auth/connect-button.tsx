import { AppText } from '@/components/app-text'
import React, { ReactNode } from 'react'
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native'

export interface ConnectButtonProps {
  onPress: () => void
  loading?: boolean
  disabled?: boolean
  children: ReactNode
  style?: any
}

export function ConnectButton({ onPress, loading = false, disabled = false, children, style }: ConnectButtonProps) {
  const isDisabled = disabled || loading

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: '#1C46F5',
          opacity: isDisabled ? 0.6 : 1,
        },
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#FAFAFC" />
      ) : (
        <AppText style={[styles.buttonText, { color: '#FAFAFC' }]} type="defaultSemiBold">
          {children}
        </AppText>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonText: {
    fontSize: 14,
    fontFamily: 'Rubik_500Medium',
  },
})
