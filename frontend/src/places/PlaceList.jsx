import { Link } from 'react-router'
import PlaceRating from './PlaceRating.jsx'
import PlaceTags from './PlaceTags.jsx'

export default function PlaceList({ places, search = '', fromSaved = false }) {
  return (
    <ul className="place-list">
      {places.map((place) => (
        <li key={place.id}>
          <Link
            className="place-card"
            to={`/lugares/${encodeURIComponent(place.id)}${search}`}
            state={fromSaved ? { fromSaved: true } : undefined}
          >
            <div className="place-copy">
              <h3>{place.title}</h3>
              <p className="muted">{place.category}</p>
              <PlaceTags tags={place.tags} />
            </div>
            <PlaceRating value={place.averageRating} />
            <span className="place-arrow" aria-hidden="true">›</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
