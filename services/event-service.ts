import { AppConstant } from '@/constants'
import {
  Category,
  CategoryEnum,
  CreateOrderInterface,
  EventFeedsAlphaInterface,
  EventFeedsInterface,
  FeedInterface,
  FetchJupiterEventResponse,
  JupiterEvent,
  JupiterForecastMarketItem,
  JupiterForecastMarketResponse,
  JupiterOpenOrdersInterface,
  JupiterOrderBookData,
  JupiterOrdersInterface,
  JupiterPositionsInterface,
} from '@/models/event.model'
import { useEventStore } from '@/stores/event-store'
import { CommonUtils } from '@/utils/common.utils'
import { createDappServices } from './config'

// Cache for raw forecast data: marketId -> { data, timestamp }
const forecastCache = new Map<string, { data: JupiterForecastMarketItem[]; timestamp: number }>()
// Map to prevent duplicate concurrent requests: marketId -> Promise
const pendingRequests = new Map<string, Promise<JupiterForecastMarketItem[]>>()
const CACHE_TTL_MS = 120 * 1000 // 2 minute cache

export class EventService {
  async getFeedsService(
    page: number,
    category: CategoryEnum,
    subcategory?: string,
  ): Promise<EventFeedsInterface | null> {
    try {
      const response = await createDappServices().get('/feeds', {
        page: page,
        limit: AppConstant.DEFAULT_PAGE_SIZE,
        category,
        subcategory,
      })

      const responseData: EventFeedsInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as EventFeedsInterface)

      if (responseData) {
        return responseData
      }
      return null
    } catch (error) {
      throw error
    }
  }

  async getFeedsAlphaService(
    page: number,
    category: CategoryEnum,
    subcategory?: string,
  ): Promise<EventFeedsAlphaInterface | null> {
    try {
      const response = await createDappServices().get('/feeds/alpha', {
        page: page,
        limit: AppConstant.DEFAULT_PAGE_SIZE,
        category,
        subcategory,
      })

      const responseData: EventFeedsAlphaInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as EventFeedsAlphaInterface)

      if (responseData) {
        return responseData
      }
      return null
    } catch (error) {
      throw error
    }
  }

  async postCreateOrderService(
    data: CreateOrderInterface,
  ): Promise<{ data?: JupiterOrdersInterface; messageError: string }> {
    try {
      const response: any = await createDappServices().post('/jupiter/orders', data)

      if (response?.data?.error) {
        return {
          messageError: response?.data.message,
          data: undefined,
        }
      } else {
        return {
          messageError: '',
          data: response.data.data,
        }
      }
    } catch (error: any) {
      return {
        messageError: error.message,
        data: undefined,
      }
    }
  }

  async postClaimPositionService(positionId: string): Promise<{
    transaction: string
  } | null> {
    try {
      const response = await createDappServices().post(`/jupiter/positions/${positionId}/claim`)

      const responseData: {
        transaction: string
      } =
        CommonUtils.getDappServicesResponseData(response) ||
        ({} as {
          transaction: string
        })

      if (responseData) {
        return responseData
      }
      return null
    } catch (error) {
      throw error
    }
  }

  async getJupiterPositions(pageNum: number): Promise<JupiterPositionsInterface | null> {
    try {
      const response = await createDappServices().get('/jupiter/positions', {
        page: pageNum,
        limit: AppConstant.DEFAULT_PAGE_SIZE,
      })

      const responseData: JupiterPositionsInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as JupiterPositionsInterface)

      if (responseData) {
        const refactorPositions = responseData?.positions?.map((item) => {
          const centDecimal = 4
          return {
            ...item,
            averagePrice: convertCentToUsd(item.averagePrice / Math.pow(10, centDecimal)),
            totalCost: convertCentToUsd(item.totalCost / Math.pow(10, centDecimal)),
            realizedPnL: convertCentToUsd(item.realizedPnL / Math.pow(10, centDecimal)),
            currentValue: convertCentToUsd(item.currentValue / Math.pow(10, centDecimal)),
            unrealizedPnL: convertCentToUsd(item.unrealizedPnL / Math.pow(10, centDecimal)),
          }
        })
        return {
          ...responseData,
          positions: refactorPositions,
        }
      }
      return null
    } catch (error) {
      throw error
    }
  }

  async getJupiterOrdersService(pageNum: number): Promise<JupiterOpenOrdersInterface | null> {
    try {
      const response = await createDappServices().get('/jupiter/orders', {
        page: pageNum,
        limit: AppConstant.DEFAULT_PAGE_SIZE,
        status: 'pending',
      })

      const responseData: JupiterOpenOrdersInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as JupiterOpenOrdersInterface)

      if (responseData) {
        const refactorPositions = responseData?.orders?.map((item) => {
          const centDecimal = 4
          return {
            ...item,
            value: convertCentToUsd(item.value / Math.pow(10, centDecimal)),
          }
        })
        return {
          ...responseData,
          orders: refactorPositions,
        }
      }
      return null
    } catch (error) {
      throw error
    }
  }

  async getFeedByIdService(feedId: string): Promise<FeedInterface | null> {
    try {
      const response = await createDappServices().get(`/feeds/${feedId}`)

      const responseData: FeedInterface = CommonUtils.getDappServicesResponseData(response) || ({} as FeedInterface)

      if (responseData) {
        return responseData
      }
      return null
    } catch (error) {
      throw error
    }
  }

  async getJupiterOrderBooksService(marketId: string) {
    try {
      const requestOptions = {
        method: 'GET',
        headers: new Headers(),
      }

      const response = await fetch(`https://prediction-market-api.jup.ag/api/v1/orderbook/${marketId}`, requestOptions)
      const result = await response.json()

      return result as JupiterOrderBookData
    } catch (error) {
      console.error(error)
      throw error
    }
  }

  async checkTradingActiveService() {
    try {
      const { setTradingActive } = useEventStore.getState()
      const requestOptions = {
        method: 'GET',
        headers: new Headers(),
      }

      const response = await fetch(`https://prediction-market-api.jup.ag/api/v1/trading-status`, requestOptions)
      const result = await response.json()

      const tradingActive = result.trading_active ?? true

      setTradingActive(tradingActive)
      return tradingActive
    } catch (error) {
      console.error(error)
      throw error
    }
  }

  async getCategoriesMarketsService() {
    const { setDiscoverCategory } = useEventStore.getState()
    try {
      const response = await createDappServices().get(`/jupiter/markets/categories/list`)

      const responseData: Category[] = CommonUtils.getDappServicesResponseData(response) || ([] as Category[])

      if (responseData) {
        setDiscoverCategory(responseData)
        return responseData
      }

      setDiscoverCategory([])
      return []
    } catch (error) {
      setDiscoverCategory([])
      throw error
    }
  }

  async getDiscoverEventsService(params: {
    provider: 'polymarket'
    includeMarkets: true
    start?: number
    end?: number
    category?: string
    subcategory?: string
    sortBy?: 'volume' | 'beginAt'
    sortDirection?: 'asc' | 'desc'
    filter?: 'new' | 'live' | 'trending'
  }) {
    try {
      const queryParams = new URLSearchParams()

      // Dynamically append only defined values
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value))
        }
      })

      const url = `https://prediction-market-api.jup.ag/api/v1/events${
        queryParams.toString() ? `?${queryParams.toString()}` : ''
      }`

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to fetch events: ${response.status} - ${errorText}`)
      }

      const data = await response.json()
      return data as FetchJupiterEventResponse
    } catch (error) {
      return null
    }
  }

  async searchEventsService(params: {
    query: string
    start?: number
    end?: number
    provider?: 'polymarket'
    includeMarkets?: true
  }) {
    try {
      const queryParams = new URLSearchParams()

      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value))
        }
      })

      const url = `https://prediction-market-api.jup.ag/api/v1/events/search${
        queryParams.toString() ? `?${queryParams.toString()}` : ''
      }`

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to search events: ${response.status} - ${errorText}`)
      }

      const data = await response.json()

      return data.data as JupiterEvent[]
    } catch (error) {
      return null
    }
  }

  async getDetailEventService(
    eventId: string,
    params?: {
      provider?: 'polymarket'
      includeMarkets?: true
    },
  ) {
    const { setDetailEvent } = useEventStore.getState()
    try {
      const queryParams = new URLSearchParams()

      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            queryParams.append(key, String(value))
          }
        })
      }

      const url = `https://prediction-market-api.jup.ag/api/v1/events/${eventId}${
        queryParams.toString() ? `?${queryParams.toString()}` : ''
      }`

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to fetch event detail: ${response.status} - ${errorText}`)
      }

      const data = await response.json()

      if (data) {
        setDetailEvent(data)
        return data as JupiterEvent
      }
      setDetailEvent(null)
      return null
    } catch (error) {
      setDetailEvent(null)
      return null
    }
  }

  /**
   * Fetch raw forecast data with caching and request deduplication
   */
  async fetchForecastRaw(marketId: string): Promise<JupiterForecastMarketItem[]> {
    const now = Date.now()
    const cached = forecastCache.get(marketId)

    if (cached && now - cached.timestamp < CACHE_TTL_MS) {
      console.log(`[Forecast] Cache hit for ${marketId}`)
      return cached.data
    }

    // Check if there's already a pending request for this marketId
    const existingRequest = pendingRequests.get(marketId)
    if (existingRequest) {
      console.log(`[Forecast] Request dedup for ${marketId}`)
      return existingRequest
    }

    // Create and store the request promise
    const requestPromise = this.performForecastFetch(marketId)
    pendingRequests.set(marketId, requestPromise)

    try {
      const forecastHistory = await requestPromise
      forecastCache.set(marketId, { data: forecastHistory, timestamp: now })
      return forecastHistory.sort((a, b) => a.end_period_ts - b.end_period_ts)
    } catch (error) {
      console.error(`[Forecast] Error fetching ${marketId}:`, error)
      throw error
    } finally {
      // Remove from pending requests whether success or failure
      pendingRequests.delete(marketId)
    }
  }

  private async performForecastFetch(marketId: string): Promise<JupiterForecastMarketItem[]> {
    const url = `https://prediction-market-api.jup.ag/api/v1/forecast?marketId=${marketId}`

    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Failed to fetch forecast: ${response.status} - ${errorText}`)
    }

    const data = await response.json()
    // API returns data sorted by end_period_ts ascending, no need to sort
    return data.forecast_history ?? []
  }

  /**
   * Process raw forecast data by period and duration
   */
  processForecastData(
    forecastHistory: JupiterForecastMarketItem[],
    periodInterval: number,
    durationHours?: number,
  ): JupiterForecastMarketResponse[] {
    if (!forecastHistory.length) return []

    const now = Math.floor(Date.now() / 1000)
    const result: JupiterForecastMarketResponse[] = []

    // Default 5 minutes interval, no resample needed
    if (periodInterval === 5) {
      const dataToProcess =
        durationHours !== undefined ? forecastHistory.slice(-Math.floor((durationHours * 60) / 5)) : forecastHistory

      for (const item of dataToProcess) {
        result.push({
          value: item.numerical_forecast,
          date: new Date(item.end_period_ts * 1000).toISOString(),
        })
      }
      return result
    }

    // Resample by interval
    let filteredData = forecastHistory
    let startTs: number
    let endTs: number

    const firstTs = forecastHistory[0].end_period_ts

    if (durationHours !== undefined) {
      startTs = now - durationHours * 60 * 60
      if (startTs < firstTs) startTs = firstTs
      endTs = now
      // Binary search for start index instead of filter
      const startIdx = this.binarySearchLowerBound(forecastHistory, startTs)
      const endIdx = this.binarySearchUpperBound(forecastHistory, endTs)
      filteredData = forecastHistory.slice(startIdx, endIdx + 1)
    } else {
      if (!forecastHistory.length) return []
      startTs = forecastHistory[0].end_period_ts
      endTs = forecastHistory[forecastHistory.length - 1].end_period_ts
    }

    if (!filteredData.length) return []

    const stepSeconds = periodInterval * 60

    for (let targetTs = startTs; targetTs <= endTs; targetTs += stepSeconds) {
      const closest = this.findClosestForecastBinary(filteredData, targetTs)
      if (closest) {
        result.push({
          value: closest.numerical_forecast,
          date: new Date(closest.end_period_ts * 1000).toISOString(),
        })
      }
    }

    return result
  }

  /**
   * Get forecast data for all time periods (preprocessed)
   */
  async getForecastMarketAllPeriods(marketId: string): Promise<{
    '24H': JupiterForecastMarketResponse[]
    '7D': JupiterForecastMarketResponse[]
    '30D': JupiterForecastMarketResponse[]
    ALL: JupiterForecastMarketResponse[]
  }> {
    try {
      const rawData = await this.fetchForecastRaw(marketId)

      const result = {
        '24H': this.processForecastData(rawData, 5, 24),
        '7D': this.processForecastData(rawData, 60, 168),
        '30D': this.processForecastData(rawData, 60, 720),
        ALL: this.processForecastData(rawData, 60),
      }

      return result
    } catch (error) {
      console.error('getForecastMarketAllPeriods error:', error)
      return {
        '24H': [],
        '7D': [],
        '30D': [],
        ALL: [],
      }
    }
  }

  async getForecastMarket(
    marketId: string,
    periodInterval: number,
    durationHours?: number,
  ): Promise<JupiterForecastMarketResponse[]> {
    try {
      const rawData = await this.fetchForecastRaw(marketId)
      return this.processForecastData(rawData, periodInterval, durationHours)
    } catch (error) {
      console.error('getForecastMarket error:', error)
      return []
    }
  }

  /**
   * Binary search: find index of first element >= targetTs
   */
  binarySearchLowerBound(data: JupiterForecastMarketItem[], targetTs: number): number {
    let left = 0
    let right = data.length

    while (left < right) {
      const mid = Math.floor((left + right) / 2)
      if (data[mid].end_period_ts < targetTs) {
        left = mid + 1
      } else {
        right = mid
      }
    }
    return left
  }

  /**
   * Binary search: find index of last element <= targetTs
   */
  binarySearchUpperBound(data: JupiterForecastMarketItem[], targetTs: number): number {
    let left = 0
    let right = data.length

    while (left < right) {
      const mid = Math.floor((left + right) / 2)
      if (data[mid].end_period_ts <= targetTs) {
        left = mid + 1
      } else {
        right = mid
      }
    }
    return left - 1
  }

  /**
   * Binary search to find closest forecast to targetTs - O(log n)
   */
  findClosestForecastBinary(data: JupiterForecastMarketItem[], targetTs: number): JupiterForecastMarketItem | null {
    if (!data.length) return null
    if (data.length === 1) return data[0]

    let left = 0
    let right = data.length - 1

    // Binary search to find insertion point
    while (left < right) {
      const mid = Math.floor((left + right) / 2)
      if (data[mid].end_period_ts < targetTs) {
        left = mid + 1
      } else {
        right = mid
      }
    }

    // Compare with adjacent elements to find closest
    if (left === 0) return data[0]
    if (left >= data.length) return data[data.length - 1]

    const diffLeft = Math.abs(data[left - 1].end_period_ts - targetTs)
    const diffRight = Math.abs(data[left].end_period_ts - targetTs)

    return diffLeft <= diffRight ? data[left - 1] : data[left]
  }

  /** Clear forecast cache (useful for force refresh) */
  clearForecastCache(marketId?: string) {
    if (marketId) {
      forecastCache.delete(marketId)
      pendingRequests.delete(marketId) // Also clear any pending request
    } else {
      forecastCache.clear()
      pendingRequests.clear() // Also clear all pending requests
    }
  }
}

export const eventService = new EventService()

const convertCentToUsd = (value: number) => {
  return value / 100
}
