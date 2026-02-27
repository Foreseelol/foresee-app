import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface AlertConfig {
  title: string
  message?: string
  type?: 'success' | 'error' | 'warning' | 'info'
  confirmText?: string
  cancelText?: string
  showCancel?: boolean
  onConfirm?: () => void
}

export interface ToastState {
  alertVisible: boolean
  setAlertVisible: (alertVisible: boolean) => void

  alertConfig: AlertConfig
  setAlertConfig: (alertConfig: AlertConfig) => void
}

export const useToastStore = create<ToastState>()(
  persist(
    (set, get) => ({
      alertVisible: false,
      alertConfig: {
        title: '',
        type: 'info',
      },

      setAlertVisible: (alertVisible) => {
        set({ alertVisible })
      },
      setAlertConfig: (alertConfig) => {
        set({ alertConfig })
      },
    }),
    {
      name: 'toast-store',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)
