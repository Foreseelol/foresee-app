import { CurrentCampaignInterface } from '@/models/campaign.model'
import { FeedAlphaInterface, FeedInterface } from '@/models/event.model'
import { Connection, ConnectionConfig, PublicKey } from '@solana/web3.js'

export class CommonUtils {
  static getDappServicesResponseData<T>(response: any): T | undefined {
    if (response?.data?.data) {
      return response.data.data
    }
    return undefined
  }
}

export async function retry<T>(fn: () => Promise<T>, delay: number, maxRetries: number): Promise<T> {
  return await recall(fn, delay, 0, maxRetries)
}

async function recall<T>(fn: () => T, delay: number, retries: number, maxRetries: number): Promise<T> {
  try {
    return await fn()
  } catch (err) {
    if (retries > maxRetries) {
      throw err
    }
    await wait(delay)
  }

  return await recall(fn, delay, retries + 1, maxRetries)
}

export const wait = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function retryUntilCampaignChanged(
  fn: () => Promise<CurrentCampaignInterface | null>,
  campaignEventId: string,
  delay: number,
  maxRetries: number,
) {
  let previousData: CurrentCampaignInterface | null = null
  let retries = 0

  while (retries <= maxRetries) {
    try {
      const newData = await fn()

      const oldTotal = previousData?.events?.find((e) => e.id === campaignEventId)?.totalTicketsSold || 0
      const newTotal = newData?.events?.find((e) => e.id === campaignEventId)?.totalTicketsSold || 0

      if (previousData === null) {
        previousData = newData
      } else if (newTotal > oldTotal) {
        return newData
      }
      if (retries >= maxRetries) {
        return newData
      }

      await wait(delay)
      retries++
    } catch (err) {
      console.error(`❌ [RETRY] Attempt ${retries + 1} failed:`, err)

      if (retries >= maxRetries) {
        throw err
      }

      await wait(delay)
      retries++
    }
  }

  throw new Error('Retry failed')
}

export async function retryUntilFeedUpdated(
  getFeedFn: () => Promise<FeedInterface | null>,
  currentFeed: FeedInterface,
  delay: number,
): Promise<FeedInterface | null | FeedAlphaInterface> {
  let retries = 0

  while (true) {
    try {
      retries++

      const newFeed = await getFeedFn()

      const oldVolume = currentFeed?.relatedMarkets?.[0]?.volume || 0
      const newVolume = newFeed?.relatedMarkets?.[0]?.volume || 0

      const oldAmount =
        (currentFeed?.relatedMarkets?.[0]?.totalUsersYes || 0) +
        (currentFeed?.relatedMarkets?.[0]?.userPositions[0]?.amount || 0)
      const newAmount =
        (newFeed?.relatedMarkets?.[0]?.totalUsersYes || 0) +
        (newFeed?.relatedMarkets?.[0]?.userPositions[0]?.amount || 0)

      if (newVolume !== oldVolume || newAmount !== oldAmount) {
        return newFeed
      }

      await wait(delay)
    } catch (err) {
      console.error(`❌ [RETRY FEED] Attempt ${retries + 1} failed:`, err)

      throw err
    }
  }
}

export const validateSolWalletAddress = (address: string): boolean => {
  try {
    const pubkey = new PublicKey(address)
    return PublicKey.isOnCurve(pubkey.toBuffer())
  } catch (error) {
    return false
  }
}

export const getConnection = async (connectionConfig?: ConnectionConfig) => {
  const rpc = process.env.EXPO_PUBLIC_RPC_URL || ''
  const wsEndpoint = process.env.EXPO_PUBLIC_WS_RPC

  const config: ConnectionConfig = {
    ...connectionConfig,
    httpHeaders: {
      'User-Agent': 'Foresee app',
      Origin: 'https://foresee.lol',
    },
    wsEndpoint: wsEndpoint,
  }

  return new Connection(rpc, config)
}

export const getCampaignOptionId = (
  betAction: 'yes' | 'no' | boolean | undefined,
  options: { id: string; value: string | boolean }[],
): string => {
  if (betAction === undefined) return ''

  const betActionBoolean = betAction === 'yes' ? true : false
  return options.find((item) => item.value === betAction || item.value === betActionBoolean)?.id || ''
}

export const truncateHash = (address?: string, startLength = 5, endLength = 5) => {
  if (!address) return ''
  return `${address.substring(0, startLength)}...${address.substring(address.length - endLength)}`
}
