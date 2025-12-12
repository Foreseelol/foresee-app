import { AppButton } from '@/components/app-button'
import AppInput from '@/components/app-input'
import { AppText } from '@/components/app-text'
import { AddCircleIcon } from '@/components/icons'
import { EventType } from '@/models/campaign.model'
import { useUserStore } from '@/stores/user-store'
import { formatNumber } from '@/utils/format.utils'
import React, { FC, Fragment, useMemo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

const BuyTicket: FC<BuyTicketProps> = ({ betAction, campaignEvent, onApprove }) => {
  const { walletBalances, setIsOpenDepositDialog } = useUserStore()
  const [quantity, setQuantity] = useState('1')

  const usdcBalance = useMemo(() => {
    return walletBalances?.balances?.find((item) => item.assetSymbol === 'USDC')?.totalBalance || 0
  }, [walletBalances])

  const toWinAmount = useMemo(() => {
    const userBuyTickets = Number(quantity)

    const totalVolume =
      campaignEvent.initPrize +
      campaignEvent.totalTicketsSold * campaignEvent.ticketPrice +
      userBuyTickets * campaignEvent.ticketPrice

    const userBetOptionId = campaignEvent.options.find((item) => item.value === betAction)?.id || ''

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

  const handleDeposit = () => {
    setIsOpenDepositDialog(true)
  }

  return (
    <View style={styles.container}>
      <View style={styles.inputSection}>
        {Number(quantity) * campaignEvent.ticketPrice > usdcBalance ? (
          <AppText style={styles.messageError}>Your wallet is insufficient funds.</AppText>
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <AppText style={{ fontSize: 12, lineHeight: 16, fontFamily: 'Rubik_400Regular', color: '#5B5B5C' }}>
              Cash Balance:{' '}
              <AppText style={{ fontSize: 12, color: '#FFFFFF', lineHeight: 16 }}>
                ${formatNumber(usdcBalance || 0)}
              </AppText>
            </AppText>
            {usdcBalance === 0 || Number(quantity) * campaignEvent.ticketPrice > usdcBalance ? (
              <Pressable onPress={handleDeposit}>
                <AddCircleIcon width={20} height={20} color="#FFFFFF" />
              </Pressable>
            ) : (
              <Fragment />
            )}
          </View>
          <AppText style={styles.infoText}>
            To win <AppText style={styles.winAmount}>${formatNumber(toWinAmount)}</AppText>
          </AppText>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.paymentRow}>
        <AppText style={styles.paymentLabel}>You pay (1 ticket = ${formatNumber(campaignEvent.ticketPrice)})</AppText>
        <AppText
          style={styles.paymentAmount}
        >{`$${formatNumber(campaignEvent.ticketPrice * Number(quantity))} ${Number(quantity) > 0 ? `(${quantity} tickets)` : ''}`}</AppText>
      </View>

      <View style={{ alignItems: 'center', gap: 10 }}>
        <AppButton
          title="Approve"
          onPress={() => onApprove(Number(quantity))}
          disabled={Number(quantity) * campaignEvent.ticketPrice > usdcBalance || !quantity || Number(quantity) === 0}
        />

        <AppText style={{ fontSize: 12, fontFamily: 'Rubik_400Regular', color: '#747475' }}>Platform fee: 0.2%</AppText>
      </View>
    </View>
  )
}

export default BuyTicket

interface BuyTicketProps {
  betAction?: 'yes' | 'no'
  campaignEvent: EventType
  onApprove: (quantity: number) => void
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
  winAmount: {
    fontSize: 12,
    color: '#71DB20',
    fontFamily: 'Rubik_600SemiBold',
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: '#424242',
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paymentLabel: {
    fontSize: 12,
    fontFamily: 'Rubik_400Regular',
    color: '#747475',
  },
  paymentAmount: {
    fontSize: 14,
    fontFamily: 'Rubik_600SemiBold',
    color: '#FFFFFF',
  },
  messageError: {
    fontSize: 14,
    lineHeight: 16,
    fontFamily: 'Rubik_400Regular',
    color: '#C71414',
  },
})
