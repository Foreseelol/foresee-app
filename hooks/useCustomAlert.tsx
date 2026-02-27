import { useToastStore } from '@/stores/toast-store'

interface AlertConfig {
  title: string
  message?: string
  type?: 'success' | 'error' | 'warning' | 'info'
  confirmText?: string
  cancelText?: string
  showCancel?: boolean
  onConfirm?: () => void
}

export const useCustomAlert = () => {
  const { alertVisible, alertConfig, setAlertVisible, setAlertConfig } = useToastStore()

  const showAlert = (config: AlertConfig) => {
    setAlertConfig(config)
    setAlertVisible(true)
  }

  const hideAlert = () => {
    setAlertVisible(false)
    setAlertConfig({ title: '', type: 'info' })
  }

  const showSuccess = (title: string, message?: string, onConfirm?: () => void) => {
    showAlert({
      title,
      message,
      type: 'success',
      confirmText: 'Great!',
      onConfirm,
    })
  }

  const showError = (title: string, message?: string, onConfirm?: () => void) => {
    showAlert({
      title,
      message,
      type: 'error',
      confirmText: 'OK',
      onConfirm,
    })
  }

  const showWarning = (title: string, message?: string, onConfirm?: () => void) => {
    showAlert({
      title,
      message,
      type: 'warning',
      confirmText: 'Got it',
      onConfirm,
    })
  }

  const showConfirm = (title: string, message?: string, onConfirm?: () => void, onCancel?: () => void) => {
    showAlert({
      title,
      message,
      type: 'warning',
      confirmText: 'Confirm',
      cancelText: 'Cancel',
      showCancel: true,
      onConfirm: onConfirm,
    })
  }

  return {
    alertVisible,
    alertConfig,
    showAlert,
    hideAlert,
    showSuccess,
    showError,
    showWarning,
    showConfirm,
  }
}
