import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import { fetchPlacesByIds } from '../places/place-api.js'
import { useApiResource } from '../useApiResource.js'
import ItineraryFields from './ItineraryFields.jsx'
import { readItineraryFields } from './itinerary-fields.js'
import ItineraryStops from './ItineraryStops.jsx'
import SavedPlacePicker from './SavedPlacePicker.jsx'

export default function ItineraryDetails() {
  const { itineraryId } = useParams()
  const { authenticatedRequest } = useAuth()
  const path = `/itineraries/${encodeURIComponent(itineraryId)}`
  const fetchItinerary = useCallback(async (endpoint, options) => {
    const itinerary = await authenticatedRequest(endpoint, options)
    const placeIds = itinerary.placeIds
    if (!Array.isArray(placeIds)) return { itinerary, stops: null }

    const places = await fetchPlacesByIds(placeIds, options)
    return { itinerary, stops: placeIds.map((id, index) => ({ id, place: places[index] })) }
  }, [authenticatedRequest])
  const details = useApiResource(path, fetchItinerary)
  const restricted = [403, 404].includes(details.error?.status)

  return (
    <>
      <Link className="back-link" to="/roteiros">← Voltar para roteiros</Link>
      {details.loading && !details.data && <p className="message-panel" role="status">Carregando roteiro…</p>}
      {details.error && (
        <div className="message-panel">
          <p role="alert">
            {restricted ? 'Roteiro não encontrado ou indisponível para sua conta.' : 'Não foi possível carregar o roteiro.'}
          </p>
          {!restricted && <button className="button" type="button" onClick={details.retry}>Tentar novamente</button>}
        </div>
      )}
      {details.data && !restricted && (
        <ItineraryEditor
          key={itineraryId}
          path={path}
          itinerary={details.data.itinerary}
          stops={details.data.stops}
          refresh={details.retry}
          refreshing={details.loading}
        />
      )}
    </>
  )
}

function ItineraryEditor({ path, itinerary, stops, refresh, refreshing }) {
  const { authenticatedRequest } = useAuth()
  const { state } = useLocation()
  const navigate = useNavigate()
  const pending = useRef(null)
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(state?.created ? { text: 'Roteiro salvo.' } : null)
  const busy = saving || refreshing

  useEffect(() => () => pending.current?.abort(), [])

  async function change(endpoint, options, text, onSuccess) {
    if (pending.current || refreshing) return
    const controller = new AbortController()
    pending.current = controller
    setSaving(true)
    setFeedback(null)
    try {
      await authenticatedRequest(endpoint, { ...options, signal: controller.signal })
      if (controller.signal.aborted) return
      if (text) setFeedback({ text })
      if (onSuccess) onSuccess()
      else refresh()
    } catch (error) {
      if (controller.signal.aborted || error.status === 401) return
      setFeedback({
        error: true,
        text: error.status === 409
          ? 'Esse lugar já está no roteiro.'
          : 'Não foi possível atualizar o roteiro. Tente novamente.',
      })
      if ([403, 404, 409].includes(error.status)) refresh()
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setSaving(false)
    }
  }

  function saveFields(event) {
    event.preventDefault()
    const fields = readItineraryFields(event.currentTarget)
    if (!fields.title) {
      setFeedback({ error: true, text: 'Informe o título do roteiro.' })
      return
    }
    change(path, { method: 'PUT', json: fields }, 'Roteiro atualizado.', () => {
      setEditing(false)
      refresh()
    })
  }

  function addStop(place) {
    if (itinerary.placeIds.includes(place.id)) return
    change(`${path}/places`, { method: 'POST', json: { placeId: place.id } }, 'Parada adicionada.')
  }

  function removeStop(placeId) {
    change(`${path}/places/${encodeURIComponent(placeId)}`, { method: 'DELETE' }, 'Parada removida.')
  }

  return (
    <article>
      <header className="page-intro"><h1>{itinerary.title}</h1></header>
      {feedback && <p className={feedback.error ? 'notice' : 'review-confirmation'} role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
      <div className="itinerary-grid itinerary-overview">
        <section className="message-panel itinerary-panel" aria-labelledby="stored-itinerary-information">
          <h2 id="stored-itinerary-information">Informações do roteiro</h2>
          {editing ? (
            <form className="itinerary-form" onSubmit={saveFields}>
              <ItineraryFields itinerary={itinerary} disabled={busy} />
              <div className="itinerary-actions">
                <button className="button" type="button" disabled={busy} onClick={() => setEditing(false)}>Cancelar edição</button>
                <button className="button button-primary" type="submit" disabled={busy}>Salvar alterações</button>
              </div>
            </form>
          ) : (
            <>
              <p className="muted itinerary-description">{itinerary.description || 'Este roteiro ainda não tem descrição.'}</p>
              <button className="button" type="button" disabled={busy} onClick={() => setEditing(true)}>Editar informações</button>
            </>
          )}
        </section>

        <section className="message-panel itinerary-panel" aria-labelledby="stored-itinerary-stops">
          <h2 id="stored-itinerary-stops">Paradas do roteiro</h2>
          {stops === null ? <p className="notice" role="status">A API não retornou as paradas deste roteiro.</p> : (
            <>
              <ItineraryStops stops={stops} disabled={busy} onRemove={removeStop} />
              <SavedPlacePicker selectedIds={itinerary.placeIds} onAdd={addStop} disabled={busy} />
            </>
          )}
        </section>
      </div>

      <section className="itinerary-delete" aria-label="Excluir roteiro">
        {confirmDelete ? (
          <>
            <p>Excluir este roteiro e suas paradas?</p>
            <div className="itinerary-actions">
              <button className="button" type="button" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancelar exclusão</button>
              <button className="button itinerary-danger" type="button" disabled={busy} onClick={() => {
                change(path, { method: 'DELETE' }, null, () => navigate('/roteiros', { replace: true }))
              }}>
                Confirmar exclusão
              </button>
            </div>
          </>
        ) : <button className="button itinerary-danger" type="button" disabled={busy} onClick={() => setConfirmDelete(true)}>Excluir roteiro</button>}
      </section>
    </article>
  )
}
