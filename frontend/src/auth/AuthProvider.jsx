import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import { AuthContext } from './auth-context.js'

const sessionKey = 'rolemap.session'

function validSession(session) {
  const user = session?.user
  return typeof session?.token === 'string'
    && Boolean(session.token.trim())
    && typeof user?.id === 'string'
    && typeof user.name === 'string'
    && typeof user.email === 'string'
    && (user.role === 'user' || user.role === 'admin')
}

function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey))
    return validSession(session) ? session : null
  } catch {
    return null
  }
}

function saveSession(session) {
  try {
    if (session) sessionStorage.setItem(sessionKey, JSON.stringify(session))
    else sessionStorage.removeItem(sessionKey)
  } catch {
    // The current session still works in memory if browser storage is unavailable.
  }
}

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => ({ session: readSession(), expired: false }))
  const { session, expired } = auth

  useEffect(() => {
    saveSession(session)
  }, [session])

  async function signIn(credentials, signal) {
    const nextSession = await apiRequest('/users/login', {
      method: 'POST',
      json: credentials,
      signal,
    })

    if (signal?.aborted) return
    if (!validSession(nextSession)) throw new Error('Resposta de autenticação inválida.')
    setAuth({ session: nextSession, expired: false })
  }

  function signOut() {
    setAuth({ session: null, expired: false })
  }

  const authenticatedRequest = useCallback(async (path, options = {}) => {
    if (!session) throw new Error('Entre para continuar.')

    const headers = new Headers(options.headers)
    headers.set('Authorization', `Bearer ${session.token}`)

    try {
      return await apiRequest(path, { ...options, headers })
    } catch (error) {
      if (error.status === 401 && !options.signal?.aborted) {
        setAuth((current) => current.session === session ? { session: null, expired: true } : current)
      }
      throw error
    }
  }, [session])

  return (
    <AuthContext value={{ session, expired, signIn, signOut, authenticatedRequest }}>
      {children}
    </AuthContext>
  )
}
