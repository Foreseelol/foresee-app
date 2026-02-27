import { isNil } from 'lodash'

export const convertLargeNumber = (value?: string | number, localeOption = {}) => {
  if (isNil(value)) return 0

  // Nine Zeroes for Billions
  return Math.abs(Number(value)) >= 1.0e9
    ? (Math.abs(Number(value)) / 1.0e9).toLocaleString('en-US', {
        maximumFractionDigits: 2,
        ...localeOption,
      }) + 'B'
    : // Six Zeroes for Millions
      Math.abs(Number(value)) >= 1.0e6
      ? (Math.abs(Number(value)) / 1.0e6).toLocaleString('en-US', {
          maximumFractionDigits: 2,
          ...localeOption,
        }) + 'M'
      : // Three Zeroes for Thousands
        Math.abs(Number(value)) >= 1.0e3
        ? (Math.abs(Number(value)) / 1.0e3).toLocaleString('en-US', {
            maximumFractionDigits: 2,
            ...localeOption,
          }) + 'K'
        : Math.abs(Number(value)).toLocaleString('en-US', {
            maximumFractionDigits: 4,
            minimumFractionDigits: Number.isInteger(Number(value)) ? 0 : 2,
            ...localeOption,
          })
}
export const formatNumber = (
  numberValue?: number,
  maximumFractionDigits = 2,
  minimumFractionDigits = 0,
  localeOption = {},
) => {
  try {
    if (!numberValue && numberValue !== 0) return '--'
    const num = Number(numberValue)

    return num.toLocaleString('en-US', {
      maximumFractionDigits,
      minimumFractionDigits: minimumFractionDigits,
      ...localeOption,
    })
  } catch (error) {
    return String(numberValue)
  }
}

export const formatSUI = (balance: string, pow?: number) => {
  const total = Number(balance)
  const divisor = Math.pow(10, pow ? pow : 9)

  const suiBalance = Number(total / divisor)

  return isNaN(suiBalance) ? 0 : suiBalance
}

export const convertDisplayUnit = (blockChainUnit: number, pow: number) => {
  if (!blockChainUnit || !pow) return 0
  return Number(blockChainUnit / Math.pow(10, pow))
}

export const calculateRate = (amount1: number, amount2: number): string => {
  if (!amount1 || !amount2) return '0.00'

  const rate = amount2 / amount1

  if (isNaN(rate)) return '0.00'

  const decimalPlaces = rate < 0.01 ? 4 : 2
  return rate.toFixed(decimalPlaces)
}

export const calculateSlippage = (slippageBps?: number) => {
  return (slippageBps ?? 0) / 100
}

export const getTimeAgo = (dateString: string): string => {
  if (!dateString) return 'just\u00A0now'

  const now = new Date()
  const past = new Date(dateString)

  if (isNaN(past.getTime())) return 'just\u00A0now'

  const diffMs = now.getTime() - past.getTime()

  if (diffMs < 0) return 'just\u00A0now'

  const minutes = Math.floor(diffMs / (1000 * 60))
  const hours = Math.floor(diffMs / (1000 * 60 * 60))
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (minutes < 1) return 'just\u00A0now'
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`
  if (years < 1) return `${months} month${months > 1 ? 's' : ''} ago`
  return `${years} year${years > 1 ? 's' : ''} ago`
}

export const handleGetSolScanLink = (txHash: string): string => {
  return `https://solscan.io/tx/${txHash}`
}
