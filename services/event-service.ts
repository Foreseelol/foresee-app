import { AppConstant } from '@/constants'
import {
  CreateOrderInterface,
  EventFeedsInterface,
  FeedInterface,
  JupiterOpenOrdersInterface,
  JupiterOrdersInterface,
  JupiterPositionsInterface,
} from '@/models/event.model'
import { CommonUtils } from '@/utils/common.utils'
import { createDappServices } from './config'

export class EventService {
  async getFeedsService(page: number): Promise<EventFeedsInterface | null> {
    try {
      const response = await createDappServices().get('/feeds', {
        page: page,
        limit: AppConstant.DEFAULT_PAGE_SIZE,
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
}

export const eventService = new EventService()

const convertCentToUsd = (value: number) => {
  return value / 100
}
