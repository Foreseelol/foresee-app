import { AppText } from '@/components/app-text'
import { TimeLineIcon } from '@/components/icons'
import { useEventStore } from '@/stores/event-store'
import { format } from 'date-fns'
import React, { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'

const TimeLine = () => {
  const { detailEvent } = useEventStore()

  const [activeIndex, openTime, closeTime] = useMemo(() => {
    const currentTime = new Date().getTime()
    const firstMarket = detailEvent?.markets && detailEvent?.markets.length > 0 ? detailEvent?.markets[0] : null
    const openTime = firstMarket ? Number(firstMarket.openTime) * 1000 : Number(detailEvent?.beginAt) * 1000
    const closeTime = firstMarket
      ? Number(firstMarket.closeTime) * 1000
      : new Date(detailEvent?.metadata?.closeTime || '').getTime()

    if (currentTime > openTime && currentTime < closeTime) {
      return [1, openTime, closeTime]
    } else {
      return [2, openTime, closeTime]
    }
  }, [detailEvent])

  return (
    <View style={styles.container}>
      <AppText style={styles.title}>Timeline & Payout</AppText>

      <View style={styles.timelineWrapper}>
        <View style={styles.timelineItem}>
          <View
            style={[
              styles.iconContainer,
              activeIndex === 1 ? styles.iconContainerActive : styles.iconContainerInactive,
            ]}
          >
            <TimeLineIcon width={18} height={18} color={activeIndex === 1 ? '#282829' : '#5B5B5C'} />
          </View>
          <View style={styles.contentWrapper}>
            <AppText style={[styles.label, activeIndex === 1 && styles.labelActive]}>Market open</AppText>
            <AppText style={styles.content}>
              {openTime ? format(new Date(Number(openTime)), 'HH:mm dd/MM/yyyy (xxx)') : ''}
            </AppText>
          </View>
        </View>

        <View style={styles.timelineItem}>
          <View
            style={[
              styles.iconContainer,
              activeIndex === 2 ? styles.iconContainerActive : styles.iconContainerInactive,
            ]}
          >
            <TimeLineIcon width={18} height={18} color={activeIndex === 2 ? '#282829' : '#5B5B5C'} />
          </View>
          <View style={styles.contentWrapper}>
            <AppText style={[styles.label, activeIndex === 2 && styles.labelActive]}>Market Closes</AppText>
            <View>
              <AppText style={styles.content}>{detailEvent?.closeCondition}</AppText>
              <AppText style={styles.content}>
                Closes by {closeTime ? format(closeTime, 'HH:mm dd/MM/yyyy (xxx)') : ''}
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.timelineItem}>
          <View
            style={[
              styles.iconContainer,
              activeIndex === 2 ? styles.iconContainerActive : styles.iconContainerInactive,
            ]}
          >
            <TimeLineIcon width={18} height={18} color={activeIndex === 2 ? '#282829' : '#5B5B5C'} />
          </View>
          <View style={styles.contentWrapper}>
            <AppText style={[styles.label, activeIndex === 2 && styles.labelActive]}>Payout Available to Claim</AppText>
            <AppText style={styles.content}>
              If your prediction is correct, the payout is expected within 24 hours after the market closes, and the
              result is finalized.
            </AppText>
          </View>
        </View>
      </View>
    </View>
  )
}

export default TimeLine

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  title: {
    fontSize: 14,
    lineHeight: 18,
  },
  timelineWrapper: {
    gap: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 10,
  },
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainerActive: {
    borderWidth: 4,
    borderColor: '#D2FF52',
    backgroundColor: '#D2FF52',
  },
  iconContainerInactive: {
    borderWidth: 1,
    borderColor: '#4B4B4B',
    backgroundColor: '#101010',
  },
  contentWrapper: {
    gap: 6,
    flex: 1,
  },
  label: {
    fontSize: 12,
    lineHeight: 20,
    color: '#8D8E8F',
  },
  labelActive: {
    color: '#D2FF52',
  },
  content: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    lineHeight: 18,
    color: '#5B5B5C',
    width: '85%',
  },
})
