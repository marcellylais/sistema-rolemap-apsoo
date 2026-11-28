import { Link, useLocation, useParams } from 'react-router'
import PlaceFavorite from '../favorites/PlaceFavorite.jsx'
import { useApiResource } from '../useApiResource.js'
import PlaceRating from './PlaceRating.jsx'
import PlaceReviews from './PlaceReviews.jsx'

export default function PlaceDetails() {
  const { placeId } = useParams()
  const { search, state } = useLocation()
  const fromSaved = state?.fromSaved === true
  const place = useApiResource(`/places/${encodeURIComponent(placeId)}`)

  return (
    <>
      <Link className="back-link" to={fromSaved ? '/salvos' : `/${search}`}>
        {fromSaved ? '← Voltar para salvos' : '← Voltar para explorar'}
      </Link>
      {place.loading && !place.data && <p className="message-panel" role="status">Carregando lugar…</p>}
      {place.error && (
        <div className="message-panel">
          <p role="alert">
            {place.error.status === 404 ? 'Lugar não encontrado.' : 'Não foi possível carregar os dados do lugar.'}
          </p>
          {place.error.status !== 404 && (
            <button className="button" type="button" onClick={place.retry}>Tentar novamente</button>
          )}
        </div>
      )}
      {place.data && place.error?.status !== 404 && (
        <article>
          <div className="place-hero">
            <span className="category-label">{place.data.category}</span>
            <h1>{place.data.title}</h1>
          </div>
          <div className="detail-rating">
            <PlaceRating value={place.data.averageRating} />
            <PlaceFavorite key={placeId} placeId={placeId} />
          </div>
          <section className="place-description" aria-labelledby="about-heading">
            <h2 id="about-heading">Sobre o lugar</h2>
            <p>{place.data.description || 'Este lugar ainda não tem descrição.'}</p>
          </section>
          <PlaceReviews
            key={placeId}
            placeId={placeId}
            placeTitle={place.data.title}
            refreshPlace={place.retry}
          />
        </article>
      )}
    </>
  )
}
