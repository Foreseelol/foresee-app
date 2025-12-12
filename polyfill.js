import { getRandomValues as expoCryptoGetRandomValues } from 'expo-crypto'
import { Buffer } from 'buffer'
import structuredClone from '@ungap/structured-clone'
import process from 'process'
import 'react-native-get-random-values'

Buffer.prototype.subarray = function subarray(begin, end) {
  const result = Uint8Array.prototype.subarray.apply(this, [begin, end])
  Object.setPrototypeOf(result, Buffer.prototype) // Explicitly add the `Buffer` prototype (adds `readUIntLE`!)
  return result
}

if (!global.structuredClone) {
  global.structuredClone = structuredClone
}

global.Buffer = Buffer
global.process = process

// getRandomValues polyfill
class Crypto {
  getRandomValues = expoCryptoGetRandomValues
}

const webCrypto = typeof crypto !== 'undefined' ? crypto : new Crypto()

;(() => {
  const { polyfillGlobal } = require('react-native/Libraries/Utilities/PolyfillFunctions')

  if (!global.structuredClone) {
    polyfillGlobal('structuredClone', () => structuredClone)
  }

  if (typeof crypto === 'undefined') {
    Object.defineProperty(window, 'crypto', {
      configurable: true,
      enumerable: true,
      get: () => webCrypto,
    })
  }
})()

// Mock fs module for packages that try to import it
global.fs = {
  readFileSync: () => {
    throw new Error('fs.readFileSync is not available in React Native')
  },
  writeFileSync: () => {
    throw new Error('fs.writeFileSync is not available in React Native')
  },
  existsSync: () => false,
  mkdirSync: () => {
    throw new Error('fs.mkdirSync is not available in React Native')
  },
  readdirSync: () => {
    throw new Error('fs.readdirSync is not available in React Native')
  },
}

// Mock path module
global.path = {
  join: (...args) => args.join('/'),
  resolve: (...args) => args.join('/'),
  dirname: (filepath) => filepath.split('/').slice(0, -1).join('/'),
  basename: (filepath) => filepath.split('/').pop(),
  extname: (filepath) => {
    const parts = filepath.split('.')
    return parts.length > 1 ? `.${parts.pop()}` : ''
  },
}

// Mock os module
global.os = {
  platform: () => 'react-native',
  homedir: () => '/home',
  tmpdir: () => '/tmp',
}

// Mock Event API for React Native
if (typeof global.Event === 'undefined') {
  global.Event = function Event(type, eventInitDict = {}) {
    this.type = type
    this.bubbles = eventInitDict.bubbles || false
    this.cancelable = eventInitDict.cancelable || false
    this.composed = eventInitDict.composed || false
    this.currentTarget = null
    this.defaultPrevented = false
    this.eventPhase = 0
    this.isTrusted = false
    this.target = null
    this.timeStamp = Date.now()
  }

  global.Event.prototype.preventDefault = function () {
    this.defaultPrevented = true
  }

  global.Event.prototype.stopPropagation = function () {
    // No-op in React Native
  }

  global.Event.prototype.stopImmediatePropagation = function () {
    // No-op in React Native
  }
}

// Mock CustomEvent
if (typeof global.CustomEvent === 'undefined') {
  global.CustomEvent = function CustomEvent(type, eventInitDict = {}) {
    global.Event.call(this, type, eventInitDict)
    this.detail = eventInitDict.detail || null
  }
  global.CustomEvent.prototype = Object.create(global.Event.prototype)
  global.CustomEvent.prototype.constructor = global.CustomEvent
}

// Mock EventTarget
if (typeof global.EventTarget === 'undefined') {
  global.EventTarget = function EventTarget() {
    this._listeners = {}
  }

  global.EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (!this._listeners[type]) {
      this._listeners[type] = []
    }
    this._listeners[type].push(listener)
  }

  global.EventTarget.prototype.removeEventListener = function (type, listener, options) {
    if (this._listeners[type]) {
      const index = this._listeners[type].indexOf(listener)
      if (index > -1) {
        this._listeners[type].splice(index, 1)
      }
    }
  }

  global.EventTarget.prototype.dispatchEvent = function (event) {
    if (this._listeners[event.type]) {
      this._listeners[event.type].forEach((listener) => {
        if (typeof listener === 'function') {
          listener.call(this, event)
        }
      })
    }
    return !event.defaultPrevented
  }
}
