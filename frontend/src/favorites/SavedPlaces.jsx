import { Link } from 'react-router'
import PlaceList from '../places/PlaceList.jsx'
import { useSavedPlaces } from './useSavedPlaces.js'

export default function SavedPlaces() {
  const saved = useSavedPlaces()
  const places = saved.data?.places ?? []

  return (
    <>
      <header className="page-intro itinerary-heading">
        <div>
          <h1>Lugares salvos</h1>
          <p>Reencontre os lugares que você quer visitar.</p>
        </div>
        <Link className="button button-primary itinerary-link" to="/roteiros/novo">Criar roteiro</Link>
      </header>
      <section aria-label="Seus lugares salvos">
        {saved.loading && <p className="message-panel" role="status">Carregando salvos…</p>}
        {saved.error && saved.error.status !== 401 && (
          <div className="message-panel">
            <p role="alert">Não foi possível carregar seus salvos.</p>
            <button className="button" type="button" onClick={saved.retry}>Tentar novamente</button>
          </div>
        )}
        {saved.data?.unavailable > 0 && (
          <p className="saved-notice muted" role="status">
            {saved.data.unavailable === 1
              ? 'Um lugar salvo não está mais disponível.'
              : 'Alguns lugares salvos não estão mais disponíveis.'}
          </p>
        )}
        {places.length > 0 && <PlaceList places={places} fromSaved />}
        {saved.data && places.length === 0 && (
          <div className="message-panel saved-empty">
            <p>{saved.data.unavailable ? 'Nenhum lugar salvo está disponível.' : 'Você ainda não salvou nenhum lugar.'}</p>
            <Link to="/">Explorar lugares</Link>
          </div>
        )}
      </section>
    </>
  )
}
