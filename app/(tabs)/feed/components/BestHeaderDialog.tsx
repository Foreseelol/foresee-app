import { AppText } from '@/components/app-text'
import { formatNumber } from '@/utils/format.utils'
import React, { FC } from 'react'
import { StyleSheet, View } from 'react-native'

const BestHeaderDialog: FC<BestHeaderDialogProps> = ({ eventName, sticker, betAction, totalBetAmount }) => {
  return (
    <View style={styles.container}>
      <AppText style={styles.eventName}>{eventName}</AppText>

      <AppText style={styles.sticker}>{sticker}</AppText>

      {totalBetAmount > 0 ? (
        <AppText style={styles.voteText}>
          You have bet{' '}
          <AppText style={[styles.voteAction, { color: '#71DB20' }]}>
            ${formatNumber(totalBetAmount / Math.pow(10, 6))}.
          </AppText>
          Do you want to bet more for{' '}
          <AppText style={[styles.voteAction, { color: betAction === 'yes' ? '#D2FF52' : '#1F18F2' }]}>
            {betAction === 'yes' ? 'Yes' : 'No'}
          </AppText>
          ?
        </AppText>
      ) : (
        <AppText style={styles.voteText}>
          You vote{' '}
          <AppText style={[styles.voteAction, { color: betAction === 'yes' ? '#D2FF52' : '#1F18F2' }]}>
            {betAction === 'yes' ? 'Yes' : 'No'}
          </AppText>{' '}
          ?
        </AppText>
      )}
    </View>
  )
}

export default BestHeaderDialog

interface BestHeaderDialogProps {
  eventName: string
  sticker: string
  betAction: 'yes' | 'no'
  totalBetAmount: number
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
  },
  eventName: {
    fontSize: 20,
    lineHeight: 28,
    maxWidth: '80%',
    textAlign: 'center',
    fontFamily: 'Rubik_600SemiBold',
  },
  sticker: {
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'center',
    fontFamily: 'Rubik_600SemiBold',
    color: '#2F6BFF',
  },
  voteText: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
  },
  voteAction: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Rubik_600SemiBold',
  },
})
