import { useCallback } from 'react'
import { Linking } from 'react-native'

const X_INTENT_URL = 'https://twitter.com/intent/tweet'

interface IMetadata {
  url: string
  text: string
  hashtags?: string
}

export function useXWebIntent() {
  const shareToX = useCallback((promoMetaData: IMetadata) => {
    const params = new URLSearchParams()
    params.set('url', promoMetaData.url)
    params.set('text', promoMetaData.text)
    if (promoMetaData.hashtags) params.set('hashtags', promoMetaData.hashtags)

    const url = `${X_INTENT_URL}?${params.toString()}`
    console.log(url)
    Linking.openURL(url).catch((err) => {
      console.error('Failed to open X intent:', err)
    })
  }, [])

  return { shareToX }
}
