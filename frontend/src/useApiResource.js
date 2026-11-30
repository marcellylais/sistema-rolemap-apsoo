import { useEffect, useState } from 'react'
import { apiRequest } from './api.js'

export function useApiResource(path, request = apiRequest) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!path) return

    const controller = new AbortController()

    request(path, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ path, request, attempt, data })
      },
      (error) => {
        if (!controller.signal.aborted) {
          setResult((previous) => ({
            path,
            request,
            attempt,
            error,
            data: previous?.path === path && previous.request === request ? previous.data : undefined,
          }))
        }
      },
    )

    return () => controller.abort()
  }, [path, request, attempt])

  const resource = result?.path === path && result.request === request ? result : null
  const current = resource?.attempt === attempt ? resource : null

  function retry() {
    setAttempt((previous) => previous + 1)
  }

  function invalidate() {
    setResult(null)
    retry()
  }

  return {
    data: resource?.data,
    error: current?.error,
    loading: Boolean(path && !current),
    retry,
    invalidate,
  }
}
