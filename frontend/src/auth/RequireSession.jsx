import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './auth-context.js'

export default function RequireSession() {
  const { session } = useAuth()
  const { pathname, search, hash } = useLocation()

  return session
    ? <Outlet />
    : <Navigate to="/entrar" replace state={{ returnTo: pathname + search + hash }} />
}
