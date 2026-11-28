const apiUrl = (import.meta.env.VITE_API_URL?.trim() || 'http://localhost:3000/api')
  .replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(status) {
    super(`A API respondeu com o status ${status}.`)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, options) {
  const response = await fetch(`${apiUrl}${path}`, options)

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  return response.status === 204 ? undefined : response.json()
}
