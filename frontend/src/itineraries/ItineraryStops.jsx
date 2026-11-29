export default function ItineraryStops({ stops, disabled, onRemove }) {
  if (!stops.length) return <p className="muted">Nenhuma parada foi adicionada.</p>

  return (
    <ol className="itinerary-stops" aria-label="Paradas do roteiro">
      {stops.map(({ id, place }) => (
        <li key={id}>
          <div className="itinerary-stop">
            <div>
              <p className="itinerary-stop-title">{place?.title ?? 'Lugar indisponível'}</p>
              {place && <p className="muted">{place.category}</p>}
            </div>
            <button
              className="text-button"
              type="button"
              disabled={disabled}
              aria-label={`Remover ${place?.title ?? 'lugar indisponível'}`}
              onClick={() => onRemove(id)}
            >
              Remover
            </button>
          </div>
        </li>
      ))}
    </ol>
  )
}
