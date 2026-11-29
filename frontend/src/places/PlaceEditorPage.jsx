import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import { useApiResource } from '../useApiResource.js'
import PlaceForm from './PlaceForm.jsx'
import { canEditPlace } from './place-permissions.js'

export default function PlaceEditorPage() {
  const { placeId } = useParams()
  const { search, state } = useLocation()
  const navigate = useNavigate()
  const { session, authenticatedRequest } = useAuth()
  const encodedId = placeId && encodeURIComponent(placeId)
  const path = encodedId ? `/places/${encodedId}` : '/places'
  const place = useApiResource(encodedId ? path : null)
  const backTo = encodedId ? `/lugares/${encodedId}${search}` : '/'
  const backState = state?.fromSaved ? { fromSaved: true } : undefined
  const permitted = place.data && canEditPlace(place.data, session?.user)

  async function save(values, signal) {
    const result = await authenticatedRequest(path, {
      method: encodedId ? 'PUT' : 'POST',
      json: values,
      signal,
    })

    if (signal.aborted) return

    const savedId = encodedId ?? encodeURIComponent(result.id)
    navigate(`/lugares/${savedId}${search}`, {
      replace: true,
      state: { ...backState, placeSaved: encodedId ? 'updated' : 'created' },
    })
  }

  return (
    <>
      <Link className="back-link" to={backTo} state={backState}>
        {encodedId ? '← Voltar ao lugar' : '← Voltar para explorar'}
      </Link>
      <div className="page-intro">
        <h1>{encodedId ? 'Editar lugar' : 'Adicionar lugar'}</h1>
      </div>
      {place.loading && <p className="message-panel" role="status">Carregando lugar…</p>}
      {place.error && (
        <div className="message-panel">
          <p role="alert">{place.error.status === 404 ? 'Lugar não encontrado.' : 'Não foi possível carregar o lugar.'}</p>
          {place.error.status !== 404 && (
            <button className="button" type="button" onClick={place.retry}>Tentar novamente</button>
          )}
        </div>
      )}
      {place.data && !permitted && (
        <p className="message-panel" role="alert">Somente o autor ou um administrador pode editar este lugar.</p>
      )}
      {(!encodedId || permitted) && !place.error && (
        <PlaceForm key={encodedId ?? 'new'} place={place.data} cancelTo={backTo} backState={backState} onSave={save} />
      )}
    </>
  )
}
