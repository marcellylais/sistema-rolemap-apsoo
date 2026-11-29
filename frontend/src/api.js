const apiUrl = (import.meta.env.VITE_API_URL?.trim() || 'http://localhost:3000/api')
  .replace(/\/+$/, '')

export function apiAssetUrl(path) {
  const { origin } = new URL(apiUrl, window.location.origin)
  return new URL(path, origin).href
}

export class ApiError extends Error {
  constructor(status) {
    super(`A API respondeu com o status ${status}.`)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, { json, headers: requestHeaders, ...options } = {}) {
  const headers = new Headers(requestHeaders)
  if (json !== undefined) {
    headers.set('Content-Type', 'application/json')
    options.body = JSON.stringify(json)
  }

  const response = await fetch(`${apiUrl}${path}`, { ...options, headers })

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  return response.status === 204 ? undefined : response.json()
}
