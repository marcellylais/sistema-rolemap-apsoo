import PlaceRating from './PlaceRating.jsx'

const formatDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' })

export default function ReviewList({ reviews, userId }) {
  if (reviews.length === 0) {
    return <p className="message-panel muted">Este lugar ainda não tem avaliações.</p>
  }

  return (
    <ul className="review-list" aria-label="Avaliações publicadas">
      {reviews.map((review) => (
        <li className="message-panel review-card" key={review.id}>
          <div className="review-header">
            <div>
              <h3>{review.userId === userId ? 'Minha avaliação' : 'Pessoa da comunidade'}</h3>
              <time className="muted" dateTime={review.updatedAt}>{formatDate.format(new Date(review.updatedAt))}</time>
            </div>
            <PlaceRating value={review.rating} />
          </div>
          {review.commentHidden
            ? <p className="muted">Comentário oculto pela moderação.</p>
            : review.comment && <p className="review-comment">{review.comment}</p>}
        </li>
      ))}
    </ul>
  )
}
