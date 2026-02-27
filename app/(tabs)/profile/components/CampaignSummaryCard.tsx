import { AppButton } from '@/components/app-button'
import { AppImage } from '@/components/app-image'
import { AppText } from '@/components/app-text'
import { ClockIcon } from '@/components/icons'
import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { TicketsCampaignInterface } from '@/models/campaign.model'
import { formatNumber } from '@/utils/format.utils'
import React, { FC, Fragment, useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import { formatCloseTime } from './PositionSummaryCard'

const CampaignSummaryCard: FC<CampaignSummaryCardProps> = ({ sticky, dataCard, onClaim }) => {
  const analytics = useFirebaseAnalytics()
  const { totalWin, currentValue, claimPercent } = useMemo(() => {
    const currentValue = dataCard.quantity * dataCard.campaignEvent.ticketPrice

    const campaignEvent = dataCard.campaignEvent

    const ticketPrice = campaignEvent.ticketPrice
    const totalTicketSold =
      campaignEvent.ticketCounts.reduce((sum, current) => sum + Number(current.totalTickets), 0) || 0

    const userBetOptionId = dataCard.option.id

    const totalTicketSoldWinning =
      campaignEvent?.ticketCounts.find((item) => item.campaignOptionId === userBetOptionId)?.totalTickets || 0

    const totalWin =
      ((totalTicketSold * ticketPrice + campaignEvent.initPrize) / Number(totalTicketSoldWinning)) *
        Number(dataCard.quantity) || 0

    const claimPercent = ((totalWin - currentValue) / currentValue) * 100 || 0

    return {
      totalWin,
      currentValue,
      claimPercent,
    }
  }, [dataCard])

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <AppImage source={dataCard?.campaignEvent?.imageUrl} style={styles.eventImage} />

        <View style={styles.eventDetails}>
          <AppText style={styles.eventName}>{dataCard?.campaignEvent?.title}</AppText>
          {sticky && <AppText style={styles.stickyText}>{sticky}</AppText>}

          <View style={styles.betRow}>
            <AppText style={styles.betAmountText}>
              <AppText style={[styles.betAmountText, { color: '#2F6BFF', fontFamily: 'Rubik_600SemiBold' }]}>
                {dataCard.quantity}
              </AppText>{' '}
              tickets on
            </AppText>
            <AppText
              style={[
                styles.betType,
                dataCard.option.value === true || dataCard.option.value === 'yes' ? styles.betYes : styles.betNo,
              ]}
            >
              {dataCard.option.value === true || dataCard.option.value === 'yes' ? 'Yes' : 'No'}
            </AppText>
            {dataCard.isClaimable ? (
              <Fragment />
            ) : (
              <AppText style={styles.betAmountText}>to win ${formatNumber(totalWin)}</AppText>
            )}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <ClockIcon width={16} height={16} color="#A7A7A8" />
            <AppText style={{ fontSize: 12, lineHeight: 14, color: '#A7A7A8', fontFamily: 'Rubik_400Regular' }}>
              {formatCloseTime(new Date(dataCard.campaignEvent.endsAt).getTime() / 1000)}
            </AppText>
          </View>
        </View>
      </View>

      {dataCard.isClaimable ? (
        <View style={styles.rightSection}>
          <AppText style={styles.currentValue}>${formatNumber(currentValue)}</AppText>

          <AppText style={[styles.profitLoss, totalWin > 0 ? styles.profit : styles.loss]}>
            {`$${formatNumber(totalWin)} (${'+' + formatNumber(claimPercent)}%)`}
          </AppText>

          <AppButton
            variant="green"
            title="Claim"
            style={styles.sellButton}
            titleStyle={{ color: '#090909' }}
            onPress={() => {
              analytics.logNavigationButtonAction({ button_name: 'Claim campaign' }, 'button_click')
              onClaim({ claimAmount: totalWin, claimId: dataCard.campaignEvent.id })
            }}
          />
        </View>
      ) : (
        <AppText style={styles.currentValue}>${formatNumber(currentValue)}</AppText>
      )}
    </View>
  )
}

export default CampaignSummaryCard

interface CampaignSummaryCardProps {
  sticky?: string
  dataCard: TicketsCampaignInterface
  onClaim: ({ claimAmount, claimId }: { claimAmount: number; claimId: string }) => void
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
    maxWidth: 185,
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
    lineHeight: 18,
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
