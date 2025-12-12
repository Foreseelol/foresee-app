import { AppText } from '@/components/app-text'
import { ChartIcon, ClockIcon, YeyIcon } from '@/components/icons'
import { convertLargeNumber } from '@/utils/format.utils'
import { format } from 'date-fns'
import React, { FC } from 'react'
import { StyleSheet, View } from 'react-native'

const EventCardFooter: FC<EventFooterProps> = ({ closeTime, volume, totalBet }) => {
  return (
    <View style={styles.footerContainer}>
      <View style={styles.participantsBadge}>
        <YeyIcon width={18} height={18} color="#A7A7A8" />

        <AppText style={styles.participantsCount}>+{totalBet || 0}</AppText>
      </View>

      <View style={styles.metaInfo}>
        <View style={styles.metaItem}>
          <ClockIcon width={20} height={20} color="#A7A7A8" />
          <AppText style={styles.metaText}>{format(closeTime * 1000, 'MMM d, yyyy')}</AppText>
        </View>
        <View style={styles.metaItem}>
          <ChartIcon width={20} height={20} color="#A7A7A8" />
          <AppText style={styles.metaText}>${convertLargeNumber(volume)}</AppText>
        </View>
      </View>
    </View>
  )
}

export default EventCardFooter

interface EventFooterProps {
  totalBetInfo: any
  closeTime: number
  volume: number
  totalBet: number
}

const styles = StyleSheet.create({
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: '#424242',
    marginTop: 4,
  },

  participantsBadge: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    backgroundColor: '#282829',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#5B5B5C',
    borderRadius: 34,
  },

  avatarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarMedium: {
    width: 24,
    height: 24,
    borderRadius: 1000,
  },
  participantsCount: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: 'Rubik_500Medium',
    color: '#FFFFFF',
  },
  metaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: 'Rubik_500Medium',
    color: '#A7A7A8',
  },
})
