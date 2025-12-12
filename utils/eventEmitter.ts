type EventCallback = () => void

class AppEventEmitter {
  private static instance: AppEventEmitter
  private listeners: Map<string, EventCallback[]> = new Map()

  static getInstance() {
    if (!AppEventEmitter.instance) {
      AppEventEmitter.instance = new AppEventEmitter()
    }
    return AppEventEmitter.instance
  }

  on(event: string, callback: EventCallback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event)?.push(callback)
  }

  off(event: string, callback: EventCallback) {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  emit(event: string) {
    const callbacks = this.listeners.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => callback())
    }
  }

  emitUnauthorized() {
    this.emit('unauthorized')
  }

  onUnauthorized(callback: EventCallback) {
    this.on('unauthorized', callback)
  }

  removeUnauthorizedListener(callback: EventCallback) {
    this.off('unauthorized', callback)
  }
}

export const appEventEmitter = AppEventEmitter.getInstance()
