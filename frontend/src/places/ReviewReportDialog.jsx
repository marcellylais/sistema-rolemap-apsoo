import { useEffect, useRef, useState } from 'react'

const reportErrors = {
  403: 'Você não tem permissão para denunciar esta avaliação.',
  404: 'Esta avaliação não está mais disponível.',
  409: 'Você já denunciou este conteúdo.',
}

export default function ReviewReportDialog({ canReportComment, onDismiss, onReport }) {
  const dialog = useRef(null)
  const inFlight = useRef(null)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => {
      inFlight.current?.abort()
      element.close()
    }
  }, [])

  function cancel(event) {
    event.preventDefault()
    if (!inFlight.current) onDismiss()
  }

  async function submit(event) {
    event.preventDefault()
    if (inFlight.current) return

    const targetType = new FormData(event.currentTarget).get('targetType')
    if (!targetType) return
    const controller = new AbortController()
    inFlight.current = controller
    setSaving(true)
    setErrorMessage('')
    try {
      await onReport(targetType, controller.signal)
    } catch (error) {
      if (!controller.signal.aborted && error.status !== 401) {
        setErrorMessage(reportErrors[error.status] ?? 'Não foi possível enviar a denúncia. Tente novamente.')
      }
    } finally {
      inFlight.current = null
      if (!controller.signal.aborted) setSaving(false)
    }
  }

  return (
    <dialog ref={dialog} className="review-dialog" aria-labelledby="report-dialog-title" onCancel={cancel}>
      <h2 id="report-dialog-title">Denunciar avaliação</h2>
      <form className="review-form" onSubmit={submit}>
        <fieldset disabled={saving} onChange={() => setErrorMessage('')}>
          <legend>O que você quer denunciar?</legend>
          <div className="rating-options">
            <label><input type="radio" name="targetType" value="rating" required /> Nota</label>
            {canReportComment && <label><input type="radio" name="targetType" value="comment" /> Comentário</label>}
          </div>
        </fieldset>
        {errorMessage && <p className="notice form-error" role="alert">{errorMessage}</p>}
        <div className="review-actions">
          <button className="button" type="button" onClick={cancel} disabled={saving}>Cancelar</button>
          <button className="button button-primary" type="submit" disabled={saving}>
            {saving ? 'Enviando…' : 'Enviar denúncia'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
