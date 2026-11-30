import { Link } from 'react-router'
import PlaceRating from '../places/PlaceRating.jsx'

export default function ModerationReportCard({ entry, visibilityLabel, selected, busy, onSelect, onCancel, onDecide }) {
  const { report, review, activeReportCount } = entry
  const isComment = report.targetType === 'comment'
  const countLabel = activeReportCount === 1 ? 'denúncia ativa' : 'denúncias ativas'

  function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const decision = form.get('decision')
    const contentAction = form.get('contentAction')
    onDecide({ decision, ...(contentAction ? { contentAction } : {}) })
  }

  return (
    <li className="message-panel review-card">
      <h3>{isComment ? 'Denúncia de comentário' : 'Denúncia de nota'}</h3>
      {isComment ? <p className="review-comment">{review.comment || 'Comentário vazio.'}</p> : <PlaceRating value={review.rating} />}
      <div className="categories">
        <span className="place-tag">{visibilityLabel}</span>
        <span className="muted">{activeReportCount} {countLabel}</span>
      </div>
      <Link to={`/lugares/${encodeURIComponent(review.placeId)}`}>Ver lugar</Link>
      {selected ? (
        <form className="moderation-decision" aria-label="Decisão de moderação" onSubmit={submit}>
          <div className="moderation-fields">
            <label className="review-field">
              Decisão
              <select name="decision" defaultValue="" required disabled={busy}>
                <option value="" disabled>Selecione</option>
                <option value="approve">Aprovar denúncia</option>
                <option value="reject">Rejeitar denúncia</option>
              </select>
            </label>
            <label className="review-field">
              Visibilidade do conteúdo
              <select name="contentAction" defaultValue="" disabled={busy}>
                <option value="">Aplicar regra automática</option>
                <option value="keep_hidden">Manter oculto</option>
                <option value="restore">Restaurar</option>
              </select>
            </label>
          </div>
          <div className="review-actions">
            <button className="button" type="button" onClick={onCancel} disabled={busy}>Cancelar</button>
            <button className="button button-primary" type="submit" disabled={busy}>Registrar decisão</button>
          </div>
        </form>
      ) : (
        <button className="text-button" type="button" onClick={onSelect} disabled={busy}>Analisar denúncia</button>
      )}
    </li>
  )
}
