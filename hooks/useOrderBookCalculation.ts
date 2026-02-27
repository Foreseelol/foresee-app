import { CHARGE_GAS_USD, SYSTEM_FEE_RATE } from '@/constants/trading.const'
import { JupiterOrderBookData } from '@/models/event.model'
import { useMemo } from 'react'

interface OrderBookCalculationResult {
  toWinAmount: number
  chance: number
  pricePerShare: number
  shares: number
  totalCost: number
  refund: number
  fee: number
}

/**
 * Hook to calculate order book values for betting
 */
export const useOrderBookCalculation = (
  jupiterOrderBook: JupiterOrderBookData | null,
  betAmount: string,
  betAction: 'yes' | 'no' | undefined,
  systemFeeRate = SYSTEM_FEE_RATE,
  chargeGasUsd = CHARGE_GAS_USD,
): OrderBookCalculationResult => {
  return useMemo(() => {
    if (!jupiterOrderBook || !betAction) {
      return {
        toWinAmount: 0,
        chance: 0,
        pricePerShare: 0,
        shares: 0,
        totalCost: 0,
        refund: 0,
        fee: 0,
      }
    }

    let chance = 0
    let pricePerShare = 0
    let shares = 0
    let totalCost = 0
    let refund = 0

    const feeAmount = Number(betAmount) * systemFeeRate + chargeGasUsd

    const book = betAction === 'yes' ? jupiterOrderBook.no_dollars : jupiterOrderBook.yes_dollars

    let remainingUsd = Number(betAmount) - feeAmount

    for (let i = book.length - 1; i >= 0; i--) {
      const [price, size] = book[i]

      const sharePrice = 1 - Number(price) // complement pricing

      const maxBuyableShares = Math.min(size, remainingUsd / sharePrice)

      if (maxBuyableShares <= 0) break

      const cost = maxBuyableShares * sharePrice

      shares += maxBuyableShares
      totalCost += cost
      remainingUsd -= cost

      if (remainingUsd <= 0) break
    }

    if (shares > 0) {
      pricePerShare = totalCost / shares
      chance = pricePerShare * 100
    }

    refund = remainingUsd

    return {
      toWinAmount: shares, // * 1USD
      chance,
      pricePerShare,
      shares,
      totalCost,
      refund,
      fee: feeAmount,
    }
  }, [betAmount, jupiterOrderBook, betAction, systemFeeRate, chargeGasUsd])
}
