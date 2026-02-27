// api-client.ts (RECOMMENDED)
import { AssetsInterface, UserProfile, UserStats } from '@/stores/user-store'

import { ApiResponse } from 'apisauce'
import { createDappServices } from './config'

interface APIError {
  code: string
  message: string
  traceId?: string
}

class APIClient {
  private handleResponse<T>(response: ApiResponse<T>): T {
    if (!response.ok) {
      const errorData = (response.data as any) || {
        code: 'UNKNOWN_ERROR',
        message: response.problem || `HTTP ${(response as any).status}`,
      }

      throw new APIError(errorData.code || 'API_ERROR', errorData.message || 'Request failed', errorData.traceId)
    }

    if (!response.data) {
      throw new APIError('NO_DATA', 'No data received from server')
    }

    return response.data
  }

  async getCurrentUser(): Promise<{ statusCode: number; data: UserProfile }> {
    const response = await createDappServices().get('/users/profile')

    return this.handleResponse(response)
  }

  async updateCurrentUser(updateData: Partial<UserProfile>): Promise<UserProfile> {
    const response = await createDappServices().put('/users/me', updateData)

    return this.handleResponse(response)
  }

  async getCurrentUserStats(): Promise<{ statusCode: number; data: UserStats }> {
    const response = await createDappServices().get('/users/me/stats')

    return this.handleResponse(response)
  }

  async searchUsers(twitterHandle: string): Promise<UserProfile[]> {
    const response = await createDappServices().get('/users/search', {
      twitter: twitterHandle,
    })

    return this.handleResponse(response)
  }

  async getUserById(id: string): Promise<UserProfile> {
    const response = await createDappServices().get(`/users/${id}`)

    return this.handleResponse(response)
  }

  async deactivateCurrentUser(): Promise<{ message: string }> {
    const response = await createDappServices().delete('/users/me')

    return this.handleResponse(response)
  }

  async getListAssets(): Promise<{ statusCode: number; data: AssetsInterface[] }> {
    const response = await createDappServices().get('/swap/asset')

    return this.handleResponse(response)
  }
}

// Custom API Error class
class APIError extends Error {
  public code: string
  public traceId?: string

  constructor(code: string, message: string, traceId?: string) {
    super(message)
    this.name = 'APIError'
    this.code = code
    this.traceId = traceId
  }
}

// Export singleton instance
export const apiClient = new APIClient()
export { APIError }
