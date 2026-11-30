import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import { useApiResource } from '../useApiResource.js'
import ModerationReportCard from './ModerationReportCard.jsx'

const reportsPath = '/reviews/moderation/reports'

const visibilityLabels = {
  visible: 'Visível',
  auto_hidden: 'Oculto automaticamente',
  moderator_hidden: 'Oculto pela moderação',
}

function AccessDenied() {
  return (
    <div className="message-panel">
      <p role="alert">Apenas administradores podem acessar a moderação.</p>
      <Link to="/">Voltar para explorar</Link>
    </div>
  )
}

function ModerationQueue({ authenticatedRequest }) {
  const queue = useApiResource(reportsPath, authenticatedRequest)
  const pending = useRef(null)
  const [selectedId, setSelectedId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [denied, setDenied] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => () => pending.current?.abort(), [])

  function selectReport(reportId) {
    setSelectedId(reportId)
    setMessage(null)
  }

  async function decide(reportId, fields) {
    if (pending.current || queue.loading) return
    const controller = new AbortController()
    const { signal } = controller
    pending.current = controller
    setSaving(true)
    setMessage(null)

    try {
      const result = await authenticatedRequest(`${reportsPath}/${encodeURIComponent(reportId)}`, {
        method: 'PATCH',
        json: fields,
        signal,
      })
      if (signal.aborted) return

      const decision = result.report.status === 'approved' ? 'aprovada' : 'rejeitada'
      const visibility = visibilityLabels[result.visibilityState]
      setMessage({ text: `Denúncia ${decision}.${visibility ? ` O conteúdo está ${visibility.toLowerCase()}.` : ''}` })
      setSelectedId(null)
      queue.invalidate()
    } catch (error) {
      if (signal.aborted || error.status === 401) return
      if (error.status === 403) {
        setDenied(true)
      } else if (error.status === 400 || error.status === 404) {
        setMessage({ error: true, text: 'Não foi possível registrar a decisão. Confira a fila atualizada.' })
        setSelectedId(null)
        queue.invalidate()
      } else {
        setMessage({ error: true, text: 'Não foi possível confirmar a decisão. Tente novamente.' })
      }
    } finally {
      pending.current = null
      if (!signal.aborted) setSaving(false)
    }
  }

  if (denied || queue.error?.status === 403) return <AccessDenied />

  return (
    <section className="moderation-queue" aria-labelledby="moderation-queue-heading">
      <h2 id="moderation-queue-heading">Denúncias pendentes</h2>
      {message && (
        <p className={message.error ? 'notice form-error' : 'action-confirmation'} role={message.error ? 'alert' : 'status'}>{message.text}</p>
      )}
      {queue.loading && <p className="message-panel" role="status">Carregando denúncias…</p>}
      {queue.error && queue.error.status !== 401 && (
        <div className="message-panel">
          <p role="alert">Não foi possível carregar as denúncias.</p>
          <button className="button" type="button" onClick={queue.retry}>Tentar novamente</button>
        </div>
      )}
      {!queue.loading && !queue.error && queue.data?.length === 0 && <p className="message-panel muted">Nenhuma denúncia pendente.</p>}
      {queue.data?.length > 0 && (
        <ul className="review-list">
          {queue.data.map((entry) => (
            <ModerationReportCard
              key={entry.report.id}
              entry={entry}
              visibilityLabel={visibilityLabels[entry.visibilityState] ?? 'Visibilidade indisponível'}
              selected={selectedId === entry.report.id}
              busy={saving || queue.loading || Boolean(queue.error)}
              onSelect={() => selectReport(entry.report.id)}
              onCancel={() => selectReport(null)}
              onDecide={(fields) => decide(entry.report.id, fields)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export default function ModerationPage() {
  const { session, authenticatedRequest } = useAuth()

  return (
    <>
      <div className="page-intro"><h1>Moderação</h1></div>
      {session?.user.role === 'admin' ? <ModerationQueue authenticatedRequest={authenticatedRequest} /> : <AccessDenied />}
    </>
  )
}
