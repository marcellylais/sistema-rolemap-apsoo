import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import { useApiResource } from '../useApiResource.js'

export default function PlaceFavorite({ placeId }) {
  const { session, authenticatedRequest } = useAuth()
  const location = useLocation()
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const pending = useRef(false)
  const path = `/favorites/${encodeURIComponent(placeId)}`
  const favorite = useApiResource(session ? `${path}/check` : null, authenticatedRequest)
  const saved = favorite.data === true

  async function toggleFavorite() {
    if (pending.current || favorite.loading || favorite.error) return

    pending.current = true
    setSaving(true)
    setMessage(null)

    try {
      if (saved) {
        await authenticatedRequest(path, { method: 'DELETE' })
      } else {
        await authenticatedRequest('/favorites', { method: 'POST', json: { placeId } })
      }
      setMessage({ text: saved ? 'Lugar removido dos salvos.' : 'Lugar salvo.' })
    } catch (error) {
      if (saved && error.status === 404) {
        setMessage({ text: 'Lugar removido dos salvos.' })
      } else if (error.status !== 401) {
        setMessage({ error: true, text: 'Não foi possível atualizar os salvos. Tente novamente.' })
      }
    } finally {
      favorite.retry()
      pending.current = false
      setSaving(false)
    }
  }

  if (!session) {
    return (
      <Link
        className="button favorite-login"
        to="/entrar"
        state={{ returnTo: location.pathname + location.search }}
      >
        Entrar para salvar
      </Link>
    )
  }

  return (
    <div className="favorite-control">
      <button
        className="button"
        type="button"
        onClick={favorite.error ? favorite.retry : toggleFavorite}
        disabled={saving || favorite.loading}
      >
        {favorite.error
          ? 'Verificar salvos novamente'
          : saving || favorite.loading
            ? 'Verificando salvos…'
            : saved ? 'Remover dos salvos' : 'Salvar'}
      </button>
      {favorite.error && <p className="muted" role="alert">Não foi possível consultar os salvos.</p>}
      {message && <p className="muted" role={message.error ? 'alert' : 'status'}>{message.text}</p>}
    </div>
  )
}
