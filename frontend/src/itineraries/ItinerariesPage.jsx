import { Link } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import { useApiResource } from '../useApiResource.js'

export default function ItinerariesPage() {
  const { authenticatedRequest } = useAuth()
  const itineraries = useApiResource('/itineraries', authenticatedRequest)

  return (
    <>
      <header className="page-intro itinerary-heading">
        <div>
          <h1>Meus roteiros</h1>
          <p>Organize as paradas dos seus próximos passeios.</p>
        </div>
        <Link className="button button-primary itinerary-link" to="/roteiros/novo">Novo roteiro</Link>
      </header>
      {itineraries.loading && <p className="message-panel" role="status">Carregando roteiros…</p>}
      {itineraries.error && (
        <div className="message-panel">
          <p role="alert">Não foi possível carregar seus roteiros.</p>
          <button className="button" type="button" onClick={itineraries.retry}>Tentar novamente</button>
        </div>
      )}
      {itineraries.data?.length === 0 && <p className="message-panel">Você ainda não criou nenhum roteiro.</p>}
      {itineraries.data?.length > 0 && (
        <ul className="itinerary-list">
          {itineraries.data.map((itinerary) => (
            <li key={itinerary.id}>
              <Link className="message-panel itinerary-card" to={`/roteiros/${encodeURIComponent(itinerary.id)}`}>
                <h2>{itinerary.title}</h2>
                {itinerary.description && <p className="muted">{itinerary.description}</p>}
                {Array.isArray(itinerary.placeIds) && (
                  <p className="muted">{itinerary.placeIds.length} {itinerary.placeIds.length === 1 ? 'parada' : 'paradas'}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
