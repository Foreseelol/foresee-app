import { EventFeedsInterface, JupiterOpenOrdersInterface, JupiterPositionsInterface } from '@/models/event.model'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface EventState {
  listFeeds: EventFeedsInterface | null

  setListFeeds: (listFeeds: EventFeedsInterface | null) => void

  positionsHistory: JupiterPositionsInterface | null
  setPositionsHistory: (positionsHistory: JupiterPositionsInterface | null) => void

  openOrdersHistory: JupiterOpenOrdersInterface | null
  setOpenOrdersHistory: (openOrdersHistory: JupiterOpenOrdersInterface | null) => void
}

export const useEventStore = create<EventState>()(
  persist(
    (set, get) => ({
      listFeeds: null,
      positionsHistory: null,
      openOrdersHistory: null,

      setListFeeds: (listFeeds: EventFeedsInterface | null) => {
        set({ listFeeds })
      },

      setPositionsHistory: (positionsHistory: JupiterPositionsInterface | null) => {
        set({ positionsHistory })
      },
      setOpenOrdersHistory: (openOrdersHistory) => {
        set({ openOrdersHistory })
      },
    }),
    {
      name: 'event-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
