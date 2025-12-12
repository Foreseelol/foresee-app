import { ProcessingImage } from '@/assets/images'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import SpinningRefreshIcon from '@/components/spinning-refresh-icon'
import React from 'react'
import { StyleSheet, View } from 'react-native'

const TransactionProcessing = () => {
  return (
    <View>
      <AppText style={styles.statusText}>Processing State</AppText>
      <View style={styles.content}>
        <SpinningRefreshIcon style={styles.iconContainer}>
          <AppImage source={ProcessingImage} style={styles.processingImage} />
        </SpinningRefreshIcon>

        <AppText style={styles.messageText}>{'Processing your transaction.\n Do not close the app'}</AppText>
      </View>
    </View>
  )
}

export default TransactionProcessing

const styles = StyleSheet.create({
  statusText: {
    color: '#FAAD14',
    textAlign: 'center',
  },
  content: {
    padding: 40,
    alignItems: 'center',
    gap: 24,
  },
  iconContainer: {
    width: 70,
    height: 70,
  },
  processingImage: {
    width: 70,
    height: 70,
  },
  messageText: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#8C8C8C',
  },
})
