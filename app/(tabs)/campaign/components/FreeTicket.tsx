import { AppButton } from '@/components/app-button'
import AppInput from '@/components/app-input'
import { AppText } from '@/components/app-text'
import { EventType } from '@/models/campaign.model'
import { getCampaignOptionId } from '@/utils/common.utils'
import { formatNumber } from '@/utils/format.utils'
import React, { FC, Fragment, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

const FreeTicket: FC<FreeTicketProps> = ({ betAction, currentFreeTickets, campaignEvent, onApprove }) => {
  const [quantity, setQuantity] = useState('')

  const toWinAmount = useMemo(() => {
    const userBuyTickets = Number(quantity)
    const totalVolume =
      campaignEvent.initPrize +
      (campaignEvent.totalTicketsSold - campaignEvent.currentFreeTicketsClaimed) * campaignEvent.ticketPrice

    const userBetOptionId = getCampaignOptionId(betAction, campaignEvent.options)

    const totalTicketSoldWinning =
      userBuyTickets + (campaignEvent?.options?.find((item) => item.id === userBetOptionId)?.totalTickets || 0)

    const purchasedUserTickets = campaignEvent.userContext.ticket.reduce((sum, current) => sum + current.quantity, 0)

    const totalUserTickets = userBuyTickets + purchasedUserTickets

    return (totalVolume / totalTicketSoldWinning) * totalUserTickets
  }, [campaignEvent, betAction, quantity])

  const handleQuantityChange = (text: string) => {
    const numericValue = text.replace(/[^0-9]/g, '')

    const value = numericValue === '' ? '' : parseInt(numericValue, 10).toString()

    setQuantity(value)
  }

  useEffect(() => {
    setQuantity((currentFreeTickets || 0).toString())
  }, [currentFreeTickets])

  return (
    <View style={styles.container}>
      <View style={styles.inputSection}>
        {Number(quantity) > currentFreeTickets ? (
          <AppText style={styles.messageError}>You’re out of free tickets</AppText>
        ) : (
          <Fragment />
        )}
        <AppInput
          suffix={<AppText style={styles.suffixText}>Ticket</AppText>}
          style={styles.input}
          keyboardType="numeric"
          value={quantity}
          onChangeText={handleQuantityChange}
        />
        <View style={styles.infoRow}>
          <AppText style={styles.infoText}>
            <AppText style={styles.availableCount}>{currentFreeTickets}</AppText> Free tickets available
          </AppText>
          <AppText style={styles.infoText}>
            To win <AppText style={styles.winAmount}>${formatNumber(toWinAmount)}</AppText>
          </AppText>
        </View>
      </View>

      <AppButton
        title="Approve"
        onPress={() => onApprove(Number(quantity))}
        disabled={currentFreeTickets === 0 || Number(quantity) === 0 || Number(quantity) > currentFreeTickets}
      />
    </View>
  )
}

export default FreeTicket

interface FreeTicketProps {
  currentFreeTickets: number
  onApprove: (quantity: number) => void
  campaignEvent: EventType
  betAction?: 'yes' | 'no'
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  inputSection: {
    gap: 8,
  },
  input: {
    paddingRight: 68,
  },
  suffixText: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: '-50%' }],
    fontSize: 14,
    fontFamily: 'Rubik_600SemiBold',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  infoText: {
    fontSize: 12,
    color: '#747475',
    fontFamily: 'Rubik_400Regular',
  },
  availableCount: {
    fontSize: 12,
    color: '#2F6BFF',
    fontFamily: 'Rubik_600SemiBold',
  },
  winAmount: {
    fontSize: 12,
    color: '#71DB20',
    fontFamily: 'Rubik_600SemiBold',
  },
  messageError: {
    fontSize: 14,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#C71414',
  },
})
