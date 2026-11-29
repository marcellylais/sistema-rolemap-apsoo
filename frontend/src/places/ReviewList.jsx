import PlaceRating from './PlaceRating.jsx'
import ReviewComment from './ReviewComment.jsx'

const formatDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' })

export default function ReviewList({ reviews, userId, onReport }) {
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
          <ReviewComment review={review} />
          <button className="text-button" type="button" onClick={() => onReport(review)}>Denunciar</button>
        </li>
      ))}
    </ul>
  )
}
