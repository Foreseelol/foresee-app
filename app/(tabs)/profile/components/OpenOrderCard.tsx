import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { JupiterOpenOrderInterface } from '@/models/event.model'
import { formatNumber } from '@/utils/format.utils'
import React, { FC } from 'react'
import { StyleSheet, View } from 'react-native'

const OpenOrderCard: FC<OpenOrderCardProps> = ({ dataCard }) => {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <AppImage source={dataCard?.event?.metadata?.imageUrl} style={styles.eventImage} />

        <View style={styles.eventDetails}>
          <AppText style={styles.eventName}>{dataCard?.event?.metadata?.title || ''}</AppText>
          <AppText style={styles.stickyText}>{dataCard?.market?.question || ''}</AppText>

          <View style={styles.betRow}>
            <AppText style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#A7A7A8' }}>
              {dataCard.isBuy ? 'Buy' : 'Sell'}
            </AppText>
            <AppText style={[styles.betType, dataCard.isYes ? styles.betYes : styles.betNo]}>
              {dataCard.isYes ? 'Yes' : 'No'}
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.rightSection}>
        <AppText style={[styles.currentValue, { color: dataCard.isBuy ? '#FAFAFC' : '#71DB20' }]}>
          {dataCard.isBuy ? '-' : '+'}${formatNumber(dataCard.value)}
        </AppText>

        <AppText style={{ fontSize: 14, fontFamily: 'Rubik_600SemiBold', color: '#FAAD14' }}>Processing</AppText>
      </View>
    </View>
  )
}

export default OpenOrderCard

interface OpenOrderCardProps {
  dataCard: JupiterOpenOrderInterface
}

export const formatCloseTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000)

  const offsetMinutes = -date.getTimezoneOffset()
  const offsetHours = Math.floor(Math.abs(offsetMinutes) / 60)
  const offsetSign = offsetMinutes >= 0 ? '+' : '-'
  const timezoneString = `${offsetSign}${String(offsetHours).padStart(2, '0')}`

  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()

  return `${hours}:${minutes} ${day}/${month}/${year} (${timezoneString})`
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderColor: '#282829',
  },
  leftSection: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
  },
  eventImage: {
    width: 42,
    height: 42,
    borderRadius: 4,
  },
  eventDetails: {
    maxWidth: 177,
    gap: 8,
  },
  eventName: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 16,
  },
  stickyText: {
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 16,
  },
  betRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flexWrap: 'wrap',
  },

  betType: {
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 16,
  },
  betYes: {
    color: '#D2FF52',
  },
  betNo: {
    color: '#1F18F2',
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: 4,
  },
  currentValue: {
    fontSize: 14,
    fontFamily: 'Rubik_500Medium',
  },
})
