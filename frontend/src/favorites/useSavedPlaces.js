import { useCallback } from 'react'
import { apiRequest } from '../api.js'
import { useAuth } from '../auth/auth-context.js'
import { useApiResource } from '../useApiResource.js'

export function useSavedPlaces() {
  const { authenticatedRequest } = useAuth()

  const fetchPlaces = useCallback(async (path, options) => {
    const ids = await authenticatedRequest(path, options)
    const details = await Promise.all(ids.map(async (id) => {
      try {
        return await apiRequest(`/places/${encodeURIComponent(id)}`, options)
      } catch (error) {
        if (error.status === 404) return null
        throw error
      }
    }))
    const places = details.filter(Boolean)
    return { places, unavailable: ids.length - places.length }
  }, [authenticatedRequest])

  return useApiResource('/favorites', fetchPlaces)
}
