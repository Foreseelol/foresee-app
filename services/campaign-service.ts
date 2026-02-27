import { AppConstant } from '@/constants'
import {
  CampaignCategoryEnum,
  CampaignRankingInterface,
  CampaignTicketsInterface,
  CurrentCampaignInterface,
  GiftCampaignInterface,
  PostBuyFreeTicket,
} from '@/models/campaign.model'
import { useCampaignStore } from '@/stores/campaign-store'
import { CommonUtils } from '@/utils/common.utils'
import { createDappServices } from './config'

export class CampaignService {
  async getCurrentCampaignService(category: CampaignCategoryEnum): Promise<CurrentCampaignInterface | null> {
    const { setCurrentCampaign } = useCampaignStore.getState()
    try {
      let params = {}

      if (category !== CampaignCategoryEnum.All) {
        params = { ...params, categories: category }
      }

      const response = await createDappServices().get('/campaign/current', params)

      const responseData: CurrentCampaignInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as CurrentCampaignInterface)

      if (responseData) {
        const refactorEvent = responseData.events?.map((item) => {
          return {
            ...item,
            ticketPrice: item.ticketPrice / Math.pow(10, 6),
            initPrize: item.initPrize / Math.pow(10, 6),
          }
        })

        setCurrentCampaign({ ...responseData, events: refactorEvent })

        return { ...responseData, events: refactorEvent }
      } else {
        setCurrentCampaign(null)

        return null
      }
    } catch (error) {
      setCurrentCampaign(null)
      throw error
    }
  }

  async postBuyFreeTicketService(data: PostBuyFreeTicket): Promise<any> {
    try {
      const response = await createDappServices().post('/campaign/buy/free-tickets', data)

      if (response.status === 201) {
        return true
      }
      return false
    } catch (error) {
      throw error
    }
  }

  async postBuyTicketService(data: PostBuyFreeTicket): Promise<{ transaction: string } | null> {
    try {
      const response = await createDappServices().post('/campaign/buy', data)

      const responseData: { transaction: string } =
        CommonUtils.getDappServicesResponseData(response) || ({} as { transaction: string })

      if (responseData) {
        return responseData
      }

      return null
    } catch (error) {
      throw error
    }
  }

  async getCampaignRankingService(campaignId: string): Promise<CampaignRankingInterface[] | null> {
    const { setCampaignRanking } = useCampaignStore.getState()
    try {
      const response = await createDappServices().get(`/campaign/ranking/${campaignId}?pageNum=1&pageSize=100`)

      const responseData: CampaignRankingInterface[] =
        CommonUtils.getDappServicesResponseData(response) || ([] as CampaignRankingInterface[])

      if (responseData) {
        const refactor = responseData.map((item) => {
          const refactorEvent = item.events.map((event) => {
            return {
              ...event,
              ticketPrice: event.ticketPrice / Math.pow(10, 6),
            }
          })

          return { ...item, events: refactorEvent }
        })
        setCampaignRanking(refactor)
        return refactor
      }

      setCampaignRanking(null)
      return null
    } catch (error) {
      setCampaignRanking(null)
      throw error
    }
  }

  async getUserTicketsCampaignService(pageNum: number, isActive: boolean): Promise<CampaignTicketsInterface | null> {
    try {
      const response = await createDappServices().get(`/campaign/tickets`, {
        isActive,
        pageNum,
        pageSize: AppConstant.DEFAULT_PAGE_SIZE,
      })

      const responseData: CampaignTicketsInterface =
        CommonUtils.getDappServicesResponseData(response) || ({} as CampaignTicketsInterface)

      if (responseData) {
        const refactorData = responseData.tickets.map((item) => {
          return {
            ...item,
            campaignEvent: {
              ...item.campaignEvent,
              ticketPrice: item.campaignEvent.ticketPrice / Math.pow(10, 6),
              initPrize: item.campaignEvent.initPrize / Math.pow(10, 6),
            },
          }
        })
        return { ...responseData, tickets: refactorData }
      }
      return null
    } catch (error) {
      throw error
    }
  }

  async postClaimCampaignService(campaignEventId: string): Promise<boolean> {
    try {
      const response = await createDappServices().post(`/campaign/${campaignEventId}/claim`)

      if (response.status === 201) {
        return true
      }
      return false
    } catch (error) {
      throw error
    }
  }

  async getGiftCampaignService(campaignEventId?: string): Promise<GiftCampaignInterface[] | null> {
    const { setGiftCampaign } = useCampaignStore.getState()
    try {
      const response = await createDappServices().get(`/campaign/gift`, { campaignEventId })

      const responseData: GiftCampaignInterface[] =
        CommonUtils.getDappServicesResponseData(response) || ([] as GiftCampaignInterface[])

      if (responseData) {
        setGiftCampaign(responseData)
        return responseData
      }

      setGiftCampaign(null)
      return null
    } catch (error) {
      setGiftCampaign(null)
      throw error
    }
  }
}

export const campaignService = new CampaignService()
