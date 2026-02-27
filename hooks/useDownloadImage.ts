import { Asset } from 'expo-asset'
import * as FileSystem from 'expo-file-system'
import * as MediaLibrary from 'expo-media-library'
import { useCallback } from 'react'
import { useCustomAlert } from './useCustomAlert'

const DOWNLOAD_FILE_NAME = 'foresee-downloaded.png'
export function useDownloadImage() {
  const { showSuccess } = useCustomAlert()

  const ensurePermission = useCallback(async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync()
    if (status !== 'granted') {
      showSuccess('You need to allow storage/photos permission to save images.')
      return false
    }
    return true
  }, [showSuccess])

  // Remote download
  const downloadRemoteImage = useCallback(
    async ({ uri, name }: { uri: string; name?: string }) => {
      try {
        if (!(await ensurePermission())) return false

        const fileName = name || DOWNLOAD_FILE_NAME
        const fileUri = ((FileSystem as any).cacheDirectory || '') + fileName
        const { uri: localUri } = await FileSystem.downloadAsync(uri, fileUri)

        const asset = await MediaLibrary.createAssetAsync(localUri)
        await MediaLibrary.createAlbumAsync('Download', asset, false)

        showSuccess('Image saved to gallery!')
        return true
      } catch (err) {
        console.log('downloadRemoteImage error', err)
        showSuccess('Failed to download remote image.')
        return false
      }
    },
    [ensurePermission, showSuccess],
  )

  // Local download (assets/images/...)
  const downloadLocalImage = useCallback(
    async ({ assetModule, name }: { assetModule: number; name?: string }) => {
      try {
        if (!(await ensurePermission())) return false

        // Resolve and download asset to file:// path
        const asset = Asset.fromModule(assetModule)
        await asset.downloadAsync() // ensures it's local

        const localUri = asset.localUri || asset.uri
        if (!localUri) throw new Error('Could not resolve local asset')

        const fileName = name || DOWNLOAD_FILE_NAME
        const fileUri = ((FileSystem as any).cacheDirectory || '') + fileName
        await FileSystem.copyAsync({ from: localUri, to: fileUri })

        const mediaAsset = await MediaLibrary.createAssetAsync(fileUri)
        await MediaLibrary.createAlbumAsync('Download', mediaAsset, false)

        showSuccess('Image saved to gallery!')
        return true
      } catch (err) {
        console.log('downloadLocalImage error', err)
        showSuccess('Failed to save local image.')
        return false
      }
    },
    [ensurePermission, showSuccess],
  )

  const downloadImageFromUrl = useCallback(
    async ({ url, name }: { url: string; name?: string }) => {
      try {
        if (!(await ensurePermission())) return false

        const fileName = name || `${Date.now()}.jpg`
        const fileUri = (FileSystem.cacheDirectory || '') + fileName

        const downloadResult = await FileSystem.downloadAsync(url, fileUri)

        if (downloadResult.status !== 200) {
          throw new Error('Failed to download image')
        }

        const mediaAsset = await MediaLibrary.createAssetAsync(downloadResult.uri)
        await MediaLibrary.createAlbumAsync('Download', mediaAsset, false)

        showSuccess('Image saved to gallery!')
        return true
      } catch (err) {
        console.log('downloadImageFromUrl error', err)
        showSuccess('Failed to save image.')
        return false
      }
    },
    [ensurePermission, showSuccess],
  )

  return { downloadRemoteImage, downloadLocalImage, downloadImageFromUrl }
}
