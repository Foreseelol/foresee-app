/**
 * Constants for trading and order book calculations
 */

import { SupportedTokenEnum } from '@/models/common.model'

// Trading fees and charges
export const SYSTEM_FEE_RATE = 0.008 // 0.8% system fee (matches BASE_RATE from app.const.ts)
export const CHARGE_GAS_USD = 0.8 // Fixed gas charge in USD

// Gas fee estimates
export const ESTIMATE_GAS_FEE_CAMPAIGN = 0.001
export const ESTIMATE_GAS_FEE_JUPITER = 0.01

// Asset addresses on Solana
export const ASSET_ADDRESSES = {
  [SupportedTokenEnum.USDC]: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  [SupportedTokenEnum.JUP_USD]: 'JuprjznTrTSp2UFa3ZBUFgwdAmtZCq4MQCwysN55USD',
  [SupportedTokenEnum.SEE]: 'see8q1jh1MYFfr51y78rcmmxpvigExcKg5CeH3Z3uQW',
} as const

// Asset configuration
export const ASSET_CONFIG = {
  [SupportedTokenEnum.USDC]: {
    address: ASSET_ADDRESSES[SupportedTokenEnum.USDC],
    symbol: SupportedTokenEnum.USDC,
    decimals: 6,
    name: 'USD Coin',
  },
  [SupportedTokenEnum.JUP_USD]: {
    address: ASSET_ADDRESSES[SupportedTokenEnum.JUP_USD],
    symbol: SupportedTokenEnum.JUP_USD,
    decimals: 6,
    name: 'Jupiter USD',
  },
  [SupportedTokenEnum.SEE]: {
    address: ASSET_ADDRESSES[SupportedTokenEnum.SEE],
    symbol: SupportedTokenEnum.SEE,
    decimals: 9,
    name: 'Foresee Token',
  },
} as const

// Animation and timing constants
export const DEFAULT_TAB_TIMEOUT = 300 // Default timeout for tab selection in milliseconds

// Asset types for type safety
export type SupportedAsset = keyof typeof ASSET_CONFIG

// Legacy constants for backward compatibility
export const USDC_TOKEN_MINT = ASSET_ADDRESSES.USDC // Matches USDC_TOKEN_MINT from app.const.ts
export const BASE_RATE = SYSTEM_FEE_RATE // Matches BASE_RATE from app.const.ts
