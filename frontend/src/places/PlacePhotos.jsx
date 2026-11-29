import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import { useApiResource } from '../useApiResource.js'
import PlacePhotoCard from './PlacePhotoCard.jsx'
import PlacePhotoForm from './PlacePhotoForm.jsx'
import { canEditPlace } from './place-permissions.js'

export default function PlacePhotos({ place }) {
  const { session, authenticatedRequest } = useAuth()
  const { pathname, search } = useLocation()
  const path = `/places/${encodeURIComponent(place.id)}/photos`
  const photos = useApiResource(path)
  const pending = useRef(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const user = session?.user

  useEffect(() => () => pending.current?.abort(), [])

  async function change(endpoint, options, successMessage) {
    if (pending.current) return false
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setMessage(null)

    try {
      await authenticatedRequest(endpoint, { ...options, signal: controller.signal })
      if (controller.signal.aborted) return false
      setMessage({ text: successMessage })
      return true
    } catch (error) {
      if (!controller.signal.aborted && error.status !== 401) {
        const errors = {
          400: 'Confira se a foto é JPEG, PNG ou WebP e tem até 5 MB.',
          403: 'Você não tem permissão para remover esta foto.',
          404: 'O lugar ou a foto não está mais disponível.',
          413: 'A foto deve ter até 5 MB.',
        }
        const fallback = options.method === 'POST'
          ? 'Não foi possível confirmar o envio. Confira a galeria antes de tentar novamente.'
          : 'Não foi possível confirmar a remoção. Confira a galeria antes de tentar novamente.'
        setMessage({ error: true, text: errors[error.status] ?? fallback })
      }
      return false
    } finally {
      pending.current = null
      if (!controller.signal.aborted) {
        setConfirmId(null)
        setBusy(false)
        photos.retry()
      }
    }
  }

  return (
    <section className="place-photos" aria-labelledby="place-photo-heading">
      <h2 id="place-photo-heading">Fotos do lugar</h2>
      {message && (
        <p className={message.error ? 'notice form-error' : 'action-confirmation'} role={message.error ? 'alert' : 'status'}>
          {message.text}
        </p>
      )}
      {photos.loading && (
        <p className={photos.data ? 'muted' : 'message-panel'} role="status">
          {photos.data ? 'Atualizando fotos…' : 'Carregando fotos…'}
        </p>
      )}
      {photos.error && (
        <div className="message-panel">
          <p role="alert">Não foi possível carregar as fotos.</p>
          <button className="button" type="button" onClick={photos.retry}>Tentar novamente</button>
        </div>
      )}
      {photos.data?.length === 0 && <p className="message-panel muted">Este lugar ainda não tem fotos.</p>}
      {photos.data?.length > 0 && (
        <ul className="photo-gallery" aria-label="Galeria de fotos">
          {photos.data.map((photo) => (
            <PlacePhotoCard
              key={photo.id}
              photo={photo}
              placeTitle={place.title}
              canDelete={Boolean(user && (user.id === photo.uploaderId || canEditPlace(place, user)))}
              confirming={confirmId === photo.id}
              busy={busy || photos.loading}
              onConfirm={() => setConfirmId(photo.id)}
              onCancel={() => setConfirmId(null)}
              onRemove={() => change(`${path}/${encodeURIComponent(photo.id)}`, { method: 'DELETE' }, 'Foto removida.')}
            />
          ))}
        </ul>
      )}
      {user ? (
        <PlacePhotoForm
          key={user.id}
          busy={busy || photos.loading}
          onUpload={(body) => change(path, { method: 'POST', body }, 'Foto enviada.')}
        />
      ) : (
        <Link className="button place-button-link photo-login" to="/entrar" state={{ returnTo: pathname + search }}>
          Entrar para adicionar foto
        </Link>
      )}
    </section>
  )
}
