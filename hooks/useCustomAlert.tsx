import { useState } from 'react'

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
  const [alertVisible, setAlertVisible] = useState(false)
  const [alertConfig, setAlertConfig] = useState<AlertConfig>({
    title: '',
    type: 'info',
  })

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
