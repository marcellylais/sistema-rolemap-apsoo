import { apiRequest } from '../api.js'

export function fetchPlacesByIds(ids, options) {
  return Promise.all(ids.map(async (id) => {
    try {
      return await apiRequest(`/places/${encodeURIComponent(id)}`, options)
    } catch (error) {
      if (error.status === 404) return null
      throw error
    }
  }))
}
