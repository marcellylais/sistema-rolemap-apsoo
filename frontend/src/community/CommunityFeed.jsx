import { Link } from 'react-router'
import PlaceRating from '../places/PlaceRating.jsx'
import PlaceTags from '../places/PlaceTags.jsx'
import ReviewComment from '../places/ReviewComment.jsx'

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' })

function FeedDate({ value }) {
  // SQLite's CURRENT_TIMESTAMP is UTC. Reviews already arrive as ISO timestamps.
  const date = new Date(/^\d{4}-\d{2}-\d{2} /.test(value) ? `${value.replace(' ', 'T')}Z` : value)
  if (!Number.isFinite(date.getTime())) return null
  return <time className="muted" dateTime={date.toISOString()}>{dateFormat.format(date)}</time>
}

function PostCard({ post, canDelete, confirming, busy, onAskDelete, onCancel, onDelete }) {
  return (
    <article className="message-panel feed-card">
      <header className="review-header">
        <h3>{post.authorName ?? 'Pessoa da comunidade'}</h3>
        <FeedDate value={post.createdAt} />
      </header>
      <p className="review-comment">{post.content}</p>
      {canDelete && (confirming ? (
        <div className="feed-confirmation" role="group" aria-label="Confirmação de exclusão">
          <p>Excluir esta postagem?</p>
          <div className="confirmation-actions">
            <button className="button" type="button" disabled={busy} onClick={onCancel}>Cancelar</button>
            <button className="button button-danger" type="button" disabled={busy} onClick={onDelete}>Confirmar exclusão</button>
          </div>
        </div>
      ) : (
        <button className="text-button" type="button" disabled={busy} onClick={onAskDelete}>Excluir postagem</button>
      ))}
    </article>
  )
}

function ReviewCard({ review, user, tags, onReport }) {
  return (
    <article className="message-panel feed-card">
      <header className="review-header">
        <div>
          <h3>{review.userId === user?.id ? 'Minha avaliação' : 'Avaliação da comunidade'}</h3>
          <FeedDate value={review.createdAt} />
        </div>
        <PlaceRating value={review.rating} />
      </header>
      <ReviewComment review={review} />
      <PlaceTags tags={tags} />
      <div className="feed-review-actions">
        <Link to={`/lugares/${encodeURIComponent(review.placeId)}`}>Ver lugar</Link>
        <button className="text-button" type="button" onClick={() => onReport(review)}>Denunciar</button>
      </div>
    </article>
  )
}

export default function CommunityFeed({ items, tagsByPlace, user, confirmId, busy, onAskDelete, onCancel, onDelete, onReport }) {
  return (
    <ul className="review-list">
      {items.map((item) => (
        <li key={`${item.type}-${item.id}`}>
          {item.type === 'post' ? (
            <PostCard
              post={item}
              canDelete={Boolean(user && (user.id === item.userId || user.role === 'admin'))}
              confirming={confirmId === item.id}
              busy={busy}
              onAskDelete={() => onAskDelete(item.id)}
              onCancel={onCancel}
              onDelete={() => onDelete(item.id)}
            />
          ) : <ReviewCard review={item} user={user} tags={tagsByPlace.get(item.placeId)} onReport={onReport} />}
        </li>
      ))}
    </ul>
  )
}
