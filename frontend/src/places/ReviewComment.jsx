export default function ReviewComment({ review }) {
  if (review.commentHidden) {
    return <p className="muted">Comentário oculto pela moderação.</p>
  }

  return review.comment ? <p className="review-comment">{review.comment}</p> : null
}
