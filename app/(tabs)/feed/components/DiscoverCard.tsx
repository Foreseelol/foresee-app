import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ChartIcon, ClockIcon } from '@/components/icons'
import { JupiterEvent, JupiterMarket } from '@/models/event.model'
import { useEventStore } from '@/stores/event-store'
import { convertLargeNumber } from '@/utils/format.utils'
import { format, parseISO } from 'date-fns'
import { useRouter } from 'expo-router'
import React, { FC } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

interface DiscoverCardProps {
  cardData: JupiterEvent
  onBet: ({ betAction, market }: { betAction: 'yes' | 'no'; market: JupiterMarket }) => void
}

const DiscoverCard: FC<DiscoverCardProps> = ({ cardData, onBet }) => {
  const router = useRouter()
  const { tradingActive } = useEventStore()

  return (
    <Pressable style={styles.container} onPress={() => router.push(`/(tabs)/feed/${cardData.eventId}` as any)}>
      <View style={styles.header}>
        <AppImage source={cardData.metadata.imageUrl} style={styles.image} />
        <View style={styles.headerTextContainer}>
          <AppText style={styles.title} numberOfLines={2} ellipsizeMode="tail">
            {cardData.metadata.title}
          </AppText>
          <AppText style={styles.subtitle}>{`Total maket ${cardData.markets.length}`}</AppText>
        </View>
      </View>

      <View style={styles.contentContainer}>
        {cardData.markets.slice(0, 3).map((item, index) => (
          <View key={index} style={styles.betRow}>
            <AppText style={styles.betTitle} numberOfLines={1} ellipsizeMode="tail">
              {item?.metadata?.title}
            </AppText>

            <View style={styles.betActions}>
              <AppText style={styles.percent}>
                {Math.round((item?.pricing?.buyYesPriceUsd / Math.pow(10, 6)) * 100)}%
              </AppText>
              <AppButton
                variant="green"
                title="Yes"
                style={styles.yesButton}
                onPress={() => onBet({ betAction: 'yes', market: item })}
                disabled={!tradingActive}
              />
              <AppButton
                title="No"
                style={styles.noButton}
                onPress={() => onBet({ betAction: 'no', market: item })}
                disabled={!tradingActive}
              />
            </View>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <ClockIcon color="#A7A7A8" />
          <AppText style={styles.footerText}>
            Ends on{' '}
            {cardData?.metadata?.closeTime ? format(parseISO(cardData?.metadata?.closeTime || ''), 'MMM d, yyyy') : ''}
          </AppText>
        </View>

        <View style={styles.footerItem}>
          <ChartIcon color="#A7A7A8" />
          <AppText style={styles.footerText}>
            ${convertLargeNumber(Number(cardData.volumeUsd) / Math.pow(10, 6))} Vol
          </AppText>
        </View>
      </View>
    </Pressable>
  )
}

export default DiscoverCard

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    backgroundColor: '#1C1C1C',
    gap: 14,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 16,
    width: '100%',
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 50,
    flexShrink: 0,
  },
  headerTextContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 18,
    color: '#FAFAFC',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 18,
    color: '#C0C0C2',
    fontFamily: 'Rubik_400Regular',
  },
  contentContainer: {
    paddingHorizontal: 16,
    gap: 12,
  },
  betRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  betTitle: {
    fontSize: 14,
    fontFamily: 'Rubik_400Regular',
    color: '#C0C0C2',
    flex: 1,
  },
  betActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  percent: {
    fontSize: 14,
    fontFamily: 'Rubik_700Bold',
    marginRight: 8,
  },
  yesButton: {
    width: 56,
    paddingVertical: 8,
  },
  noButton: {
    width: 56,
    paddingVertical: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF0A',
    justifyContent: 'space-between',
  },
  footerItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  footerText: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: 'Rubik_500Medium',
    color: '#A7A7A8',
  },
})
