import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import { useApiResource } from '../useApiResource.js'
import CommunityFeed from './CommunityFeed.jsx'
import CommunityPostForm from './CommunityPostForm.jsx'

export default function CommunityPage() {
  const { session, expired, authenticatedRequest } = useAuth()
  const feed = useApiResource('/feed?limit=20')
  const pending = useRef(null)
  const [saving, setSaving] = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const [message, setMessage] = useState(null)
  const busy = saving || feed.loading

  useEffect(() => () => pending.current?.abort(), [])

  async function change(path, options) {
    if (pending.current) return false
    const deleting = options.method === 'DELETE'
    const controller = new AbortController()
    pending.current = controller
    setSaving(true)
    setMessage(null)

    try {
      await authenticatedRequest(path, { ...options, signal: controller.signal })
      if (controller.signal.aborted) return false
      setMessage({ text: deleting ? 'Postagem excluída.' : 'Postagem publicada.' })
      return true
    } catch (error) {
      if (controller.signal.aborted || error.status === 401) return false
      if (deleting && error.status === 404) {
        setMessage({ text: 'A postagem já foi excluída.' })
        return true
      }
      const fallback = deleting
        ? 'Não foi possível confirmar a exclusão. Confira o feed antes de tentar novamente.'
        : 'Não foi possível confirmar a publicação. Confira o feed antes de tentar novamente.'
      setMessage({
        error: true,
        text: error.status === 403 ? 'Você não tem permissão para excluir esta postagem.' : fallback,
      })
      return false
    } finally {
      pending.current = null
      if (!controller.signal.aborted) {
        setConfirmId(null)
        setSaving(false)
        feed.retry()
      }
    }
  }

  return (
    <>
      <div className="page-intro">
        <h1>Comunidade</h1>
        <p>Veja as postagens e avaliações recentes.</p>
      </div>
      <div className="community-feed">
        {session ? (
          <CommunityPostForm
            busy={busy}
            onPublish={(content) => change('/posts', { method: 'POST', json: { content } })}
          />
        ) : (
          <div className="feed-sign-in">
            {expired && <p className="notice form-error" role="status">Sua sessão expirou. Entre novamente para publicar.</p>}
            <Link className="button place-button-link" to="/entrar" state={{ returnTo: '/comunidade' }}>Entrar para publicar</Link>
          </div>
        )}
        {message && (
          <p className={message.error ? 'notice form-error' : 'action-confirmation'} role={message.error ? 'alert' : 'status'}>{message.text}</p>
        )}
        <section className="feed-activity" aria-labelledby="community-activity">
          <h2 id="community-activity">Atividade recente</h2>
          {feed.loading && (
            <p className={feed.data ? 'muted' : 'message-panel'} role="status">
              {feed.data ? 'Atualizando o feed…' : 'Carregando o feed…'}
            </p>
          )}
          {feed.error && (
            <div className="message-panel">
              <p role="alert">Não foi possível carregar o feed.</p>
              <button className="button" type="button" onClick={feed.retry}>Tentar novamente</button>
            </div>
          )}
          {feed.data?.length === 0 && <p className="message-panel muted">Ainda não há postagens ou avaliações.</p>}
          {feed.data?.length > 0 && (
            <CommunityFeed
              items={feed.data}
              user={session?.user}
              confirmId={confirmId}
              busy={busy}
              onAskDelete={setConfirmId}
              onCancel={() => setConfirmId(null)}
              onDelete={(id) => change(`/posts/${encodeURIComponent(id)}`, { method: 'DELETE' })}
            />
          )}
        </section>
      </div>
    </>
  )
}
