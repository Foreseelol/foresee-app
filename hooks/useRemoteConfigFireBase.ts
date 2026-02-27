import AsyncStorage from '@react-native-async-storage/async-storage'
import remoteConfig from '@react-native-firebase/remote-config'
import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = '@remote_config_cache'

interface ConfigValue {
  value: string
  asBoolean: () => boolean
  asString: () => string
  asNumber: () => number
}

export const useRemoteConfigFireBase = () => {
  const [config, setConfig] = useState<Record<string, ConfigValue>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [isFromCache, setIsFromCache] = useState(false)

  const isFetchingRef = useRef(false)
  const hasInitializedRef = useRef(false)

  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true
      initializeConfig()
    }
  }, [])

  const initializeConfig = async () => {
    await fetchConfig()
  }

  const loadCachedConfig = async (): Promise<Record<string, ConfigValue> | null> => {
    try {
      const cachedData = await AsyncStorage.getItem(STORAGE_KEY)
      if (cachedData) {
        const parsed = JSON.parse(cachedData)

        const configObject: Record<string, ConfigValue> = {}
        Object.keys(parsed).forEach((key) => {
          const value = parsed[key]
          configObject[key] = createConfigValue(value)
        })

        return configObject
      }
    } catch (err) {
      console.error('❌ Error loading cached config:', err)
    }
    return null
  }

  const saveCachedConfig = async (configData: Record<string, any>) => {
    try {
      const plainObject: Record<string, string> = {}
      Object.keys(configData).forEach((key) => {
        plainObject[key] = configData[key].value
      })

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(plainObject))
      await AsyncStorage.setItem(`${STORAGE_KEY}_timestamp`, new Date().toISOString())
    } catch (err) {
      console.error('❌ Error saving config to cache:', err)
    }
  }

  const createConfigValue = (value: string): ConfigValue => {
    return {
      value,
      asBoolean: () => value.toLowerCase() === 'true',
      asString: () => value,
      asNumber: () => parseFloat(value) || 0,
    }
  }

  const getDefaultConfig = (): Record<string, ConfigValue> => {
    return {
      is_maintenance: createConfigValue('false'),
      jupiter_maintenance_message: createConfigValue(''),
      min_bet_usd: createConfigValue(''),
      gas_fee_campaign_event: createConfigValue(''),
      gas_fee_jupiter: createConfigValue(''),
      banner_ico: createConfigValue(''),
    }
  }

  const fetchConfig = useCallback(async () => {
    // Prevent multiple simultaneous fetches
    if (isFetchingRef.current) {
      return
    }

    try {
      isFetchingRef.current = true
      setError(null)

      await remoteConfig().setDefaults({
        is_maintenance: false,
        jupiter_maintenance_message: '',
        min_bet_usd: '',
        gas_fee_campaign_event: '',
        gas_fee_jupiter: '',
        banner_ico: '',
      })

      await remoteConfig().setConfigSettings({
        minimumFetchIntervalMillis: 0,
      })

      await remoteConfig().fetchAndActivate()

      const allConfig = remoteConfig().getAll()
      const configObject: Record<string, ConfigValue> = {}

      Object.keys(allConfig).forEach((key) => {
        const value = allConfig[key]
        configObject[key] = {
          value: value.asString(),
          asBoolean: () => value.asBoolean(),
          asString: () => value.asString(),
          asNumber: () => value.asNumber(),
        }
      })

      await saveCachedConfig(configObject)

      // Only update state if config actually changed
      const configChanged = JSON.stringify(config) !== JSON.stringify(configObject)
      if (configChanged) {
        setConfig(configObject)
      } else {
        console.log('ℹ️ Config unchanged')
      }

      setIsFromCache(false)
    } catch (err) {
      console.error('❌ Error fetching remote config:', err)
      setError(err as Error)

      const cachedConfig = await loadCachedConfig()
      if (cachedConfig) {
        setConfig(cachedConfig)
        setIsFromCache(true)
        setLoading(false)
      } else if (Object.keys(config).length === 0) {
        const defaultConfig = getDefaultConfig()
        setConfig(defaultConfig)
        console.log('⚠️ Using default config (no cache available)')
      } else {
        console.log('⚠️ Using cached config due to fetch error')
      }

      setIsFromCache(true)
    } finally {
      setLoading(false)
      isFetchingRef.current = false
    }
  }, []) // Remove config from dependencies to prevent loops

  const getCacheTimestamp = async (): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(`${STORAGE_KEY}_timestamp`)
    } catch {
      return null
    }
  }

  const clearCache = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY)
      await AsyncStorage.removeItem(`${STORAGE_KEY}_timestamp`)
    } catch (err) {
      console.error('Error clearing cache:', err)
    }
  }

  return {
    config,
    loading,
    error,
    isFromCache,
    refetch: fetchConfig,
    getCacheTimestamp,
    clearCache,
  }
}
