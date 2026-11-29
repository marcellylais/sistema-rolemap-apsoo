import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import ItineraryFields from './ItineraryFields.jsx'
import { readItineraryFields } from './itinerary-fields.js'
import ItineraryStops from './ItineraryStops.jsx'
import SavedPlacePicker from './SavedPlacePicker.jsx'

export default function NewItineraryPage() {
  const { authenticatedRequest } = useAuth()
  const navigate = useNavigate()
  const pending = useRef(null)
  const [stops, setStops] = useState([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => () => pending.current?.abort(), [])

  function add(place) {
    setStops((current) => current.some((stop) => stop.id === place.id)
      ? current
      : [...current, { id: place.id, place }])
  }

  async function submit(event) {
    event.preventDefault()
    if (pending.current) return

    const fields = readItineraryFields(event.currentTarget)
    if (!fields.title) {
      setError('Informe o título do roteiro.')
      return
    }

    const controller = new AbortController()
    pending.current = controller
    setSaving(true)
    setError('')
    try {
      const created = await authenticatedRequest('/itineraries', {
        method: 'POST',
        json: { ...fields, placeIds: stops.map((stop) => stop.id) },
        signal: controller.signal,
      })
      if (!controller.signal.aborted) {
        navigate(`/roteiros/${encodeURIComponent(created.id)}`, { replace: true, state: { created: true } })
      }
    } catch (requestError) {
      if (!controller.signal.aborted && requestError.status !== 401) {
        setError(requestError.status === 400
          ? 'Não foi possível criar o roteiro. Confira se as paradas ainda estão disponíveis.'
          : 'Não foi possível salvar o roteiro. Tente novamente.')
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setSaving(false)
    }
  }

  return (
    <>
      <Link className="back-link" to="/roteiros">← Voltar para roteiros</Link>
      <div className="page-intro"><h1>Novo roteiro</h1></div>
      <form className="itinerary-form" onSubmit={submit}>
        <div className="itinerary-grid">
          <section className="message-panel itinerary-panel" aria-labelledby="itinerary-information">
            <h2 id="itinerary-information">Informações do roteiro</h2>
            <ItineraryFields disabled={saving} />
          </section>
          <section className="message-panel itinerary-panel" aria-labelledby="new-stops">
            <h2 id="new-stops">Paradas do roteiro</h2>
            <ItineraryStops stops={stops} disabled={saving} onRemove={(id) => setStops((current) => current.filter((stop) => stop.id !== id))} />
            <SavedPlacePicker selectedIds={stops.map((stop) => stop.id)} onAdd={add} disabled={saving} />
          </section>
        </div>
        {error && <p className="notice" role="alert">{error}</p>}
        <div className="itinerary-actions">
          <Link className="button itinerary-link" to="/roteiros">Cancelar</Link>
          <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar roteiro'}</button>
        </div>
      </form>
    </>
  )
}
