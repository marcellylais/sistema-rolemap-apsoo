import { useEffect, useState } from 'react'
import { apiRequest } from './api.js'

export function useApiResource(path) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!path) return

    const controller = new AbortController()

    apiRequest(path, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ path, attempt, data })
      },
      (error) => {
        if (!controller.signal.aborted) setResult({ path, attempt, error })
      },
    )

    return () => controller.abort()
  }, [path, attempt])

  const current = result?.path === path && result.attempt === attempt ? result : null

  return {
    data: current?.data,
    error: current?.error,
    loading: Boolean(path && !current),
    retry: () => setAttempt((previous) => previous + 1),
  }
}
