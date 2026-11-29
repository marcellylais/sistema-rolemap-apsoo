import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import ReviewReporting from '../places/ReviewReporting.jsx'
import TagOptions from '../places/TagOptions.jsx'
import { normalizePlaceTags, suggestedPlaceTags, tagKey } from '../places/place-tags.js'
import { useApiResource } from '../useApiResource.js'
import CommunityFeed from './CommunityFeed.jsx'
import CommunityPostForm from './CommunityPostForm.jsx'

export default function CommunityPage() {
  const { session, expired, authenticatedRequest } = useAuth()
  const feed = useApiResource('/feed?limit=20')
  const [searchParams, setSearchParams] = useSearchParams()
  const { pathname, search } = useLocation()
  const selectedTags = normalizePlaceTags(searchParams.getAll('tag'))
  const selectedKeys = new Set(selectedTags.map(tagKey))
  const items = feed.data ?? []
  const catalog = useApiResource('/places')
  const tagsByPlace = new Map((catalog.data ?? []).map((place) => [place.id, place.tags ?? []]))
  const availableTags = normalizePlaceTags([
    ...suggestedPlaceTags,
    ...Array.from(tagsByPlace.values()).flat(),
    ...selectedTags,
  ]).sort((first, second) => first.localeCompare(second, 'pt-BR'))
  const visibleItems = selectedKeys.size
    ? items.filter((item) => item.type === 'review' && tagsByPlace.get(item.placeId)?.some((tag) => selectedKeys.has(tagKey(tag))))
    : items
  const pending = useRef(null)
  const [saving, setSaving] = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const [message, setMessage] = useState(null)
  const busy = saving || feed.loading

  useEffect(() => () => pending.current?.abort(), [])

  function updateTags(tags) {
    const query = new URLSearchParams(searchParams)
    query.delete('tag')
    for (const tag of tags) query.append('tag', tag)
    setSearchParams(query)
  }

  function toggleTag(tag) {
    const key = tagKey(tag)
    updateTags(selectedKeys.has(key) ? selectedTags.filter((item) => tagKey(item) !== key) : [...selectedTags, tag])
  }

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
          <div className="feed-entry">
            {expired && <p className="notice form-error" role="status">Sua sessão expirou. Entre novamente para publicar.</p>}
            <Link className="button place-button-link" to="/entrar" state={{ returnTo: pathname + search }}>Entrar para publicar</Link>
          </div>
        )}
        {message && (
          <p className={message.error ? 'notice form-error' : 'action-confirmation'} role={message.error ? 'alert' : 'status'}>{message.text}</p>
        )}
        <section className="feed-activity" aria-labelledby="community-activity">
          <h2 id="community-activity">Atividade recente</h2>
          <section className="message-panel community-tag-filters" aria-labelledby="community-tags">
            <h3 id="community-tags">Filtrar por tags do lugar</h3>
            <TagOptions tags={availableTags} isSelected={(tag) => selectedKeys.has(tagKey(tag))} onToggle={toggleTag} />
            {selectedKeys.size > 0 && (
              <>
                <p className="muted">Mostrando avaliações recentes com pelo menos uma das tags selecionadas.</p>
                <button type="button" className="text-button" onClick={() => updateTags([])}>Limpar filtros</button>
              </>
            )}
          </section>
          {catalog.error && (
            <div className="message-panel">
              <p role="alert">Não foi possível carregar as tags dos lugares.</p>
              <button className="button" type="button" onClick={catalog.retry}>Tentar novamente</button>
            </div>
          )}
          {selectedKeys.size > 0 && catalog.loading && !catalog.data && <p className="muted" role="status">Carregando as tags…</p>}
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
          {feed.data && !feed.loading && !feed.error && visibleItems.length === 0 && (
            selectedKeys.size === 0
              ? <p className="message-panel muted">Ainda não há postagens ou avaliações.</p>
              : (items.length === 0 || catalog.data) && (
                <p className="message-panel muted" role="status">Nenhuma avaliação recente corresponde às tags selecionadas.</p>
              )
          )}
          <ReviewReporting onReported={(hidden) => hidden ? feed.invalidate() : feed.retry()}>
            {(onReport) => visibleItems.length > 0 && (
              <CommunityFeed
                items={visibleItems}
                tagsByPlace={tagsByPlace}
                user={session?.user}
                confirmId={confirmId}
                busy={busy}
                onAskDelete={setConfirmId}
                onCancel={() => setConfirmId(null)}
                onDelete={(id) => change(`/posts/${encodeURIComponent(id)}`, { method: 'DELETE' })}
                onReport={onReport}
              />
            )}
          </ReviewReporting>
        </section>
      </div>
    </>
  )
}
