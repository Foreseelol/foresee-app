import React from 'react'
import { StyleSheet, Image } from 'react-native'
import { AppView } from '@/components/app-view'
import { AppText } from '@/components/app-text'
import { useThemeColor } from '@/hooks/use-theme-color'

export interface ProfilePreviewCardProps {
  avatarPlaceholder?: string
  showConnectedState?: boolean
  style?: any
}

export function ProfilePreviewCard({ avatarPlaceholder, showConnectedState = false, style }: ProfilePreviewCardProps) {
  const backgroundColor = useThemeColor({ light: '#f8f9fa', dark: '#1c1c1e' }, 'background')
  const borderColor = useThemeColor({}, 'border')
  const secondaryTextColor = useThemeColor({ light: '#666666', dark: '#999999' }, 'text')

  return (
    <AppView
      style={[
        styles.card,
        {
          backgroundColor,
          borderColor,
        },
        style,
      ]}
    >
      {/* Avatar Section */}
      <AppView style={styles.avatarContainer}>
        {avatarPlaceholder ? (
          <Image source={{ uri: avatarPlaceholder }} style={styles.avatar} />
        ) : (
          <AppView style={styles.avatarPlaceholder}>
            <AppText style={styles.avatarIcon}>👤</AppText>
          </AppView>
        )}

        {/* Plus icon for adding/connecting */}
        <AppView style={styles.plusIcon}>
          <AppText style={styles.plusText}>+</AppText>
        </AppView>
      </AppView>

      {/* Profile Creation Steps */}
      <AppView style={styles.stepsContainer}>
        {/* Mock profile elements */}
        <AppView style={styles.mockElement}>
          <AppView style={styles.mockAvatar} />
          <AppView style={styles.mockText}>
            <AppView style={styles.mockLine} />
            <AppView style={[styles.mockLine, styles.mockLineShort]} />
          </AppView>
        </AppView>

        {/* Connection indicator */}
        {showConnectedState && (
          <AppView style={styles.connectionIndicator}>
            <AppText style={[styles.connectionText, { color: secondaryTextColor }]}>Connected</AppText>
          </AppView>
        )}
      </AppView>
    </AppView>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    alignItems: 'center',
    gap: 16,
  },
  avatarContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: 32,
  },
  plusIcon: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4285F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  stepsContainer: {
    width: '100%',
    gap: 12,
  },
  mockElement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mockAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#d0d0d0',
  },
  mockText: {
    flex: 1,
    gap: 4,
  },
  mockLine: {
    height: 8,
    backgroundColor: '#d0d0d0',
    borderRadius: 4,
  },
  mockLineShort: {
    width: '60%',
  },
  connectionIndicator: {
    alignItems: 'center',
    paddingTop: 8,
  },
  connectionText: {
    fontSize: 14,
    fontWeight: '500',
  },
})
