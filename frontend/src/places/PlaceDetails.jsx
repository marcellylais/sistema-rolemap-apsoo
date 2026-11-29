import { Link, useLocation, useParams } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import PlaceFavorite from '../favorites/PlaceFavorite.jsx'
import { useApiResource } from '../useApiResource.js'
import PlaceRating from './PlaceRating.jsx'
import PlacePhotos from './PlacePhotos.jsx'
import PlaceTags from './PlaceTags.jsx'
import PlaceReviews from './PlaceReviews.jsx'
import { canEditPlace } from './place-permissions.js'

export default function PlaceDetails() {
  const { placeId } = useParams()
  const { session } = useAuth()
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
          {state?.placeSaved && (
            <p className="place-save-notice" role="status">
              {state.placeSaved === 'created' ? 'Lugar cadastrado.' : 'Lugar atualizado.'}
            </p>
          )}
          <div className="place-hero">
            <span className="category-label">{place.data.category}</span>
            <h1>{place.data.title}</h1>
          </div>
          <div className="detail-rating">
            <PlaceRating value={place.data.averageRating} />
            <div className="place-detail-actions">
              <PlaceFavorite key={placeId} placeId={placeId} />
              {canEditPlace(place.data, session?.user) && (
                <Link
                  className="button place-button-link"
                  to={`/lugares/${encodeURIComponent(placeId)}/editar${search}`}
                  state={fromSaved ? { fromSaved: true } : undefined}
                >
                  Editar lugar
                </Link>
              )}
            </div>
          </div>
          <section className="place-description" aria-labelledby="about-heading">
            <h2 id="about-heading">Sobre o lugar</h2>
            <p>{place.data.description || 'Este lugar ainda não tem descrição.'}</p>
            <PlaceTags tags={place.data.tags} />
          </section>
          <PlacePhotos key={`photos-${placeId}`} place={place.data} />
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
