import { ASSET_CONFIG, SupportedAsset } from '@/constants/trading.const'
import { SupportedTokenEnum } from '@/models/common.model'

/**
 * Utility functions for working with supported assets
 */

/**
 * Get asset configuration by symbol
 */
export const getAssetBySymbol = (symbol: string): SupportedAsset | null => {
  const asset = Object.keys(ASSET_CONFIG).find(
    (key) => ASSET_CONFIG[key as SupportedAsset].symbol === symbol,
  ) as SupportedAsset

  return asset || null
}

/**
 * Get asset configuration by address
 */
export const getAssetByAddress = (address: string): SupportedAsset | null => {
  const asset = Object.keys(ASSET_CONFIG).find(
    (key) => ASSET_CONFIG[key as SupportedAsset].address === address,
  ) as SupportedAsset

  return asset || null
}

/**
 * Get balance for a specific asset from wallet balances
 */
export const getAssetBalance = (
  walletBalances: any,
  asset: Omit<typeof SupportedTokenEnum, 'SOL'>[keyof Omit<typeof SupportedTokenEnum, 'SOL'>],
): number => {
  if (!walletBalances?.balances) return 0

  const config = ASSET_CONFIG[asset]
  const balance = walletBalances.balances.find((item: any) => item.assetSymbol === config.symbol)

  return balance?.totalBalance || 0
}

/**
 * Check if an asset is a stablecoin
 */
export const isStablecoin = (asset?: SupportedTokenEnum): boolean => {
  return (
    asset === ASSET_CONFIG[SupportedTokenEnum.USDC].symbol || asset === ASSET_CONFIG[SupportedTokenEnum.JUP_USD].symbol
  )
}

/**
 * Format asset amount with symbol
 */
export const formatAssetAmount = (amount: number, asset: SupportedAsset, showSymbol = true): string => {
  const config = ASSET_CONFIG[asset]
  const formatted = amount.toFixed(config.decimals)

  return showSymbol ? `${formatted} ${config.symbol}` : formatted
}
