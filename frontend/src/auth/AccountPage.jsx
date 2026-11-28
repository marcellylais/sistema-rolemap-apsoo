import { useApiResource } from '../useApiResource.js'
import { useAuth } from './auth-context.js'

export default function AccountPage() {
  const { session, authenticatedRequest } = useAuth()
  // The API has no session endpoint. An authenticated read validates the saved token.
  const verification = useApiResource('/favorites', authenticatedRequest)

  return (
    <section className="account-page" aria-labelledby="account-heading">
      <div className="page-intro">
        <h1 id="account-heading">Minha conta</h1>
      </div>
      {verification.loading && <p className="message-panel" role="status">Verificando sessão…</p>}
      {verification.error && verification.error.status !== 401 && (
        <div className="message-panel">
          <p role="alert">Não foi possível verificar sua sessão.</p>
          <button className="button" type="button" onClick={verification.retry}>Tentar novamente</button>
        </div>
      )}
      {verification.data && (
        <dl className="message-panel account-details">
          <div>
            <dt>Nome</dt>
            <dd>{session.user.name}</dd>
          </div>
          <div>
            <dt>E-mail</dt>
            <dd>{session.user.email}</dd>
          </div>
        </dl>
      )}
    </section>
  )
}
