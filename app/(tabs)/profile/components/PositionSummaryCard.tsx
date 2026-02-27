import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ClockIcon } from '@/components/icons'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { JupiterPositionInterface } from '@/models/event.model'
import { formatNumber } from '@/utils/format.utils'
import React, { FC, Fragment, useMemo } from 'react'
import { StyleSheet, View } from 'react-native'

const PositionSummaryCard: FC<PositionSummaryCardProps> = ({ dataCard, onSell, onClaim }) => {
  const analytics = useFirebaseAnalytics()

  const profitLoss = useMemo(() => {
    const currentValue = dataCard.totalCost + dataCard.unrealizedPnL
    const pnl = dataCard.unrealizedPnL
    const pnlPercent = (dataCard.unrealizedPnL / dataCard.totalCost) * 100

    return {
      currentValue,
      pnl,
      pnlPercent,
    }
  }, [dataCard])

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <AppImage source={dataCard?.event?.metadata?.imageUrl} style={styles.eventImage} />

        <View style={styles.eventDetails}>
          <AppText style={styles.eventName}>{dataCard?.event?.metadata?.title || ''}</AppText>
          <AppText style={styles.stickyText}>{dataCard?.market?.question || ''}</AppText>

          <View style={styles.betRow}>
            <AppText style={styles.betAmountText}>${dataCard?.totalCost?.toFixed(2)} on</AppText>
            <AppText style={[styles.betType, dataCard.isYes ? styles.betYes : styles.betNo]}>
              {dataCard.isYes ? 'Yes' : 'No'}
            </AppText>
            <AppText style={styles.betAmountText}>to win ${(dataCard?.amount || 0).toFixed(2)}</AppText>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <ClockIcon width={16} height={16} color="#A7A7A8" />
            <AppText style={{ fontSize: 12, lineHeight: 14, color: '#A7A7A8', fontFamily: 'Rubik_400Regular' }}>
              {formatCloseTime(dataCard.market?.metadata?.closeTime)}
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.rightSection}>
        <AppText style={styles.currentValue}>${formatNumber(profitLoss.currentValue)}</AppText>

        <AppText style={[styles.profitLoss, profitLoss.pnl > 0 ? styles.profit : styles.loss]}>
          {profitLoss.pnl > 0 ? '+' : '-'}${Math.abs(profitLoss.pnl).toFixed(2)} (
          {Math.abs(profitLoss.pnlPercent).toFixed(2)}%)
        </AppText>

        {!dataCard.isClosed && !dataCard.isSettled && !dataCard.isClaimable ? (
          <AppButton
            title="Sell"
            style={styles.sellButton}
            onPress={() => {
              analytics.logNavigationButtonAction({ button_name: 'Sell position' }, 'button_click')
              onSell()
            }}
          />
        ) : dataCard.isClaimable ? (
          <AppButton
            variant="green"
            title="Claim"
            style={styles.sellButton}
            titleStyle={{ color: '#090909' }}
            onPress={() => {
              analytics.logNavigationButtonAction({ button_name: 'Claim position' }, 'button_click')
              onClaim()
            }}
          />
        ) : (
          <Fragment />
        )}
      </View>
    </View>
  )
}

export default PositionSummaryCard

interface PositionSummaryCardProps {
  dataCard: JupiterPositionInterface
  onSell: () => void
  onClaim: () => void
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
  betAmountText: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#A7A7A8',
    lineHeight: 16,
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
  profitLoss: {
    fontSize: 12,
    fontFamily: 'Rubik_500Medium',
    lineHeight: 16,
  },
  profit: {
    color: '#71DB20',
  },
  loss: {
    color: '#DC2626',
  },
  sellButton: {
    width: 80,
    paddingVertical: 8,
    marginTop: 12,
  },
})
