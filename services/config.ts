import { ApiConstant } from '@/constants'
import { useAuthStore } from '@/stores/auth-store'
import { appEventEmitter } from '@/utils/eventEmitter'
import apisauce, { ApisauceConfig } from 'apisauce'

const DEFAULT_CONFIG: ApisauceConfig = {
  baseURL: process.env.EXPO_PUBLIC_SERVICE_URL || ApiConstant.BASE_URL,
  headers: { ...ApiConstant.HEADER_DEFAULT },
}

const Api = apisauce.create(DEFAULT_CONFIG)

Api.addRequestTransform((request) => {
  const { getAccessToken } = useAuthStore.getState()
  const token = getAccessToken()

  if (token) {
    request.headers = {
      ...request.headers,
      Authorization: `Bearer ${token}`,
    }
  }
})

const createApiWithRetry = () => {
  const originalGet = Api.get.bind(Api)
  const originalPost = Api.post.bind(Api)
  const originalPut = Api.put.bind(Api)
  const originalDelete = Api.delete.bind(Api)
  const originalPatch = Api.patch.bind(Api)

  const withRetry = (method: any) => {
    return async (...args: any[]) => {
      const response = await method(...args)

      if (response.status !== ApiConstant.STT_UNAUTHORIZED) {
        return response
      }

      const { refreshAccessToken } = useAuthStore.getState()
      const newToken = await refreshAccessToken()

      if (!newToken) {
        appEventEmitter.emitUnauthorized()
        return response
      }

      const retryResponse = await method(...args)

      if (retryResponse.status === ApiConstant.STT_UNAUTHORIZED) {
        appEventEmitter.emitUnauthorized()
      }

      return retryResponse
    }
  }

  return {
    get: withRetry(originalGet),
    post: withRetry(originalPost),
    put: withRetry(originalPut),
    delete: withRetry(originalDelete),
    patch: withRetry(originalPatch),

    setHeader: Api.setHeader.bind(Api),
    setHeaders: Api.setHeaders.bind(Api),
    deleteHeader: Api.deleteHeader.bind(Api),
    setBaseURL: Api.setBaseURL.bind(Api),
  }
}

const ApiWithRetry = createApiWithRetry()
export default ApiWithRetry

export const createDappServices = () => ApiWithRetry
