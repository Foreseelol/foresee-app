import { AppText } from '@/components/app-text'
import { useCountdownByTimestamp } from '@/hooks/useCountdown'
import { useCampaignStore } from '@/stores/campaign-store'
import React, { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'

const CountdownTime = () => {
  const { currentCampaign } = useCampaignStore()

  const { endTime, label } = useMemo(() => {
    const currentTime = new Date().getTime()
    const startTime = new Date(currentCampaign?.startTime || '').getTime()
    const endTime = new Date(currentCampaign?.endTime || '').getTime()

    if (currentTime < startTime) {
      return {
        label: 'Campaign starts in',
        endTime: startTime / 1000,
      }
    } else if (currentTime > endTime) {
      return {
        label: 'Campaign ended',
        endTime: 0,
      }
    } else {
      return {
        label: 'Campaign ends in',
        endTime: endTime / 1000,
      }
    }
  }, [currentCampaign])

  const timeRemain = useCountdownByTimestamp(endTime) || 0

  const { days, hours, minutes, seconds } = useMemo(() => {
    const days = Math.floor(timeRemain / (24 * 60 * 60))
    const hours = Math.floor((timeRemain % (24 * 60 * 60)) / (60 * 60))
    const minutes = Math.floor((timeRemain % (60 * 60)) / 60)
    const seconds = Math.floor(timeRemain % 60)

    return { days, hours, minutes, seconds }
  }, [timeRemain])

  return (
    <View style={styles.container}>
      <AppText style={{ fontSize: 10, lineHeight: 14 }}>{label}</AppText>
      <View style={styles.content}>
        <CountdownTimeItem label="DAY" value={days} />
        <AppText style={styles.separator}>:</AppText>
        <CountdownTimeItem label="HOUR" value={hours} />
        <AppText style={styles.separator}>:</AppText>
        <CountdownTimeItem label="MINUTE" value={minutes} />
        <AppText style={styles.separator}>:</AppText>
        <CountdownTimeItem label="SECOND" value={seconds} />
      </View>
    </View>
  )
}

export default CountdownTime

const CountdownTimeItem = ({ label, value }: { label: string; value: number }) => {
  return (
    <View style={styles.itemContainer}>
      <AppText style={styles.valueText}>{value < 10 ? `0${value}` : value}</AppText>
      <AppText style={styles.labelText}>{value > 1 ? `${label}S` : label}</AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 20,
    paddingVertical: 4,
    backgroundColor: '#1C46F5',
    borderRadius: 12,
    maxWidth: 267,
  },
  content: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  separator: {
    fontSize: 10,
    lineHeight: 38,
    fontFamily: 'Rubik_400Regular',
  },
  itemContainer: {
    alignItems: 'center',
  },
  valueText: {
    fontFamily: 'Rubik_600SemiBold',
    color: '#FFFFFF',
  },
  labelText: {
    fontSize: 8,
    color: '#478DD3',
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
  },
})
