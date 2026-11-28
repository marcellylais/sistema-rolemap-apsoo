import { useEffect, useRef, useState } from 'react'

const ratings = [1, 2, 3, 4, 5]

export default function ReviewDialog({ placeTitle, review, onDismiss, onSave }) {
  const dialog = useRef(null)
  const inFlight = useRef(null)
  const [rating, setRating] = useState(review?.rating ?? 0)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const title = review ? 'Editar avaliação' : 'Avaliar lugar'

  useEffect(() => {
    const element = dialog.current
    element.showModal()

    return () => {
      inFlight.current?.abort()
      element.close()
    }
  }, [])

  function cancel(event) {
    event?.preventDefault()
    if (!inFlight.current) onDismiss()
  }

  async function submit(event) {
    event.preventDefault()
    if (inFlight.current || !ratings.includes(rating)) return

    const fields = new FormData(event.currentTarget)
    const comment = fields.get('comment')
    const controller = new AbortController()
    const { signal } = controller
    inFlight.current = controller
    setFormError('')
    setSaving(true)

    try {
      const reviewFields = { rating }
      const text = typeof comment === 'string' ? comment.trim() : null
      // Omit hidden comments and leave an unseen existing comment intact if the new field is blank.
      if (text !== null && (review || text)) reviewFields.comment = text
      await onSave(reviewFields, signal)
    } catch (error) {
      if (!signal.aborted && error.status !== 401) {
        setFormError(error.status === 400
          ? 'Não foi possível salvar esta avaliação. Confira a nota e tente novamente.'
          : 'Não foi possível salvar a avaliação. Tente novamente.')
      }
    } finally {
      inFlight.current = null
      if (!signal.aborted) setSaving(false)
    }
  }

  return (
    <dialog ref={dialog} className="review-dialog" aria-labelledby="review-dialog-title" onCancel={cancel}>
      <h2 id="review-dialog-title">{title}</h2>
      <p className="muted">{placeTitle}</p>

      <form className="review-form" onSubmit={submit}>
        <fieldset disabled={saving}>
          <legend>Sua nota</legend>
          <div className="rating-options">
            {ratings.map((value) => (
              <label className="rating-option" key={value}>
                <input
                  type="radio"
                  name="rating"
                  value={value}
                  checked={value === rating}
                  onChange={() => setRating(value)}
                  aria-label={value === 1 ? '1 estrela' : `${value} estrelas`}
                  required
                />
                <span className={value <= rating ? 'selected' : ''} aria-hidden="true">★</span>
              </label>
            ))}
          </div>
          <p className="muted">{rating ? `${rating} de 5` : 'Escolha de 1 a 5 estrelas.'}</p>
        </fieldset>

        {review?.commentHidden
          ? <p className="muted">O comentário está oculto pela moderação. Você pode atualizar a nota.</p>
          : (
            <label className="review-field">
              Comentário (opcional)
              <textarea name="comment" rows={4} defaultValue={review?.comment ?? ''} disabled={saving} />
            </label>
          )}
        {formError && <p className="notice form-error" role="alert">{formError}</p>}

        <div className="review-actions">
          <button className="button" type="button" onClick={cancel} disabled={saving}>Cancelar</button>
          <button className="button button-primary" type="submit" disabled={saving}>
            {saving ? 'Salvando…' : review ? 'Salvar alterações' : 'Publicar avaliação'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
