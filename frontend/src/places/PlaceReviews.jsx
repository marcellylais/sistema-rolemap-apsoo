import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import { useApiResource } from '../useApiResource.js'
import ReviewDialog from './ReviewDialog.jsx'
import ReviewList from './ReviewList.jsx'
import ReviewReporting from './ReviewReporting.jsx'

export default function PlaceReviews({ placeId, placeTitle, refreshPlace }) {
  const { session, expired, authenticatedRequest } = useAuth()
  const { pathname, search } = useLocation()
  const [showForm, setShowForm] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const path = `/reviews/places/${encodeURIComponent(placeId)}`
  const reviews = useApiResource(path)
  const userId = session?.user.id
  const ownReview = reviews.data?.find((review) => review.userId === userId)

  function openForm() {
    setConfirmation('')
    setShowForm(true)
  }

  async function saveReview(fields, signal) {
    try {
      await authenticatedRequest(path, { method: 'POST', json: fields, signal })
    } catch (error) {
      if (error.status === 401 && !signal.aborted) setShowForm(false)
      throw error
    }
    if (signal.aborted) return

    setShowForm(false)
    setConfirmation('Avaliação salva.')
    reviews.retry()
    refreshPlace()
  }

  function refreshReviewsAfterReport(hidden) {
    if (hidden) reviews.invalidate()
    else reviews.retry()
    refreshPlace()
  }

  return (
    <section className="place-reviews" aria-labelledby="reviews-heading">
      <header className="review-header">
        <h2 id="reviews-heading">Avaliações da comunidade</h2>
        {session ? (
          <button
            className="button button-primary"
            type="button"
            onClick={openForm}
            disabled={reviews.loading || Boolean(reviews.error)}
          >
            {ownReview ? 'Editar avaliação' : 'Avaliar lugar'}
          </button>
        ) : (
          <Link className="button review-login" to="/entrar" state={{ returnTo: pathname + search }}>Entrar para avaliar</Link>
        )}
      </header>

      {!session && expired && <p className="notice" role="status">Sua sessão expirou. Entre novamente para avaliar.</p>}
      {confirmation && <p className="action-confirmation" role="status">{confirmation}</p>}
      {reviews.loading && (
        <p className={reviews.data ? 'muted' : 'message-panel'} role="status">
          {reviews.data ? 'Atualizando avaliações…' : 'Carregando avaliações…'}
        </p>
      )}
      {reviews.error && (
        <div className="message-panel">
          <p role="alert">Não foi possível carregar as avaliações.</p>
          <button className="button" type="button" onClick={reviews.retry}>Tentar novamente</button>
        </div>
      )}
      <ReviewReporting onReported={refreshReviewsAfterReport}>
        {(onReport) => reviews.data && <ReviewList reviews={reviews.data} userId={userId} onReport={onReport} />}
      </ReviewReporting>
      {session && showForm && (
        <ReviewDialog
          placeTitle={placeTitle}
          review={ownReview}
          onDismiss={() => setShowForm(false)}
          onSave={saveReview}
        />
      )}
    </section>
  )
}
