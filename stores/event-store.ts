import { AppConstant } from '@/constants'
import {
  Category,
  EventFeedsAlphaInterface,
  EventFeedsInterface,
  FetchJupiterEventResponse,
  JupiterEvent,
  JupiterOpenOrdersInterface,
  JupiterPositionsInterface,
} from '@/models/event.model'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface EventState {
  listFeeds: EventFeedsInterface | null
  listFeedAlpha: EventFeedsAlphaInterface | null

  setListFeeds: (listFeeds: EventFeedsInterface | null) => void
  setListFeedAlpha: (listFeeds: EventFeedsAlphaInterface | null) => void

  positionsHistory: JupiterPositionsInterface | null
  setPositionsHistory: (positionsHistory: JupiterPositionsInterface | null) => void

  openOrdersHistory: JupiterOpenOrdersInterface | null
  setOpenOrdersHistory: (openOrdersHistory: JupiterOpenOrdersInterface | null) => void

  tradingActive: boolean
  setTradingActive: (tradingActive: boolean) => void

  minimumBetAmount: number
  setMinimumBetAmount: (minimumBetAmount: number) => void

  isShowSearchDialog: boolean
  setIsShowSearchDialog: (isShowSearchDialog: boolean) => void

  discoverCategory: Category[]
  setDiscoverCategory: (discoverCategory: Category[]) => void

  discoverEvent: FetchJupiterEventResponse | null
  setDiscoverEvent: (discoverEvent: FetchJupiterEventResponse | null) => void

  detailEvent: JupiterEvent | null
  setDetailEvent: (detailEvent: JupiterEvent | null) => void
}

export const useEventStore = create<EventState>()(
  persist(
    (set, get) => ({
      listFeeds: null,
      positionsHistory: null,
      openOrdersHistory: null,
      tradingActive: false,
      listFeedAlpha: null,
      minimumBetAmount: AppConstant.MINIMUM_BET,
      isShowSearchDialog: false,
      discoverCategory: [],
      discoverEvent: null,
      detailEvent: null,

      setListFeeds: (listFeeds: EventFeedsInterface | null) => {
        set({ listFeeds })
      },

      setListFeedAlpha: (listFeedAlpha: EventFeedsAlphaInterface | null) => {
        set({ listFeedAlpha })
      },

      setPositionsHistory: (positionsHistory: JupiterPositionsInterface | null) => {
        set({ positionsHistory })
      },
      setOpenOrdersHistory: (openOrdersHistory) => {
        set({ openOrdersHistory })
      },
      setTradingActive: (tradingActive) => {
        set({ tradingActive })
      },

      setMinimumBetAmount: (minimumBetAmount) => {
        set({ minimumBetAmount })
      },
      setIsShowSearchDialog: (isShowSearchDialog) => {
        set({ isShowSearchDialog })
      },

      setDiscoverCategory: (discoverCategory) => {
        set({ discoverCategory })
      },
      setDiscoverEvent: (discoverEvent) => {
        set({ discoverEvent })
      },
      setDetailEvent: (detailEvent) => {
        set({ detailEvent })
      },
    }),
    {
      name: 'event-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
