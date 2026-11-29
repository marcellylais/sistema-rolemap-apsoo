import { useCallback } from 'react'
import { fetchPlacesByIds } from '../places/place-api.js'
import { useAuth } from '../auth/auth-context.js'
import { useApiResource } from '../useApiResource.js'

export function useSavedPlaces() {
  const { authenticatedRequest } = useAuth()

  const fetchPlaces = useCallback(async (path, options) => {
    const ids = await authenticatedRequest(path, options)
    const details = await fetchPlacesByIds(ids, options)
    const places = details.filter(Boolean)
    return { places, unavailable: ids.length - places.length }
  }, [authenticatedRequest])

  return useApiResource('/favorites', fetchPlaces)
}
