import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/auth-context.js'
import ReviewReportDialog from './ReviewReportDialog.jsx'

export default function ReviewReporting({ children, onReported }) {
  const { session, authenticatedRequest } = useAuth()
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const [review, setReview] = useState(null)
  const [confirmation, setConfirmation] = useState('')

  function openReport(selectedReview) {
    if (!session) {
      navigate('/entrar', { state: { returnTo: pathname + search + hash } })
      return
    }
    setConfirmation('')
    setReview(selectedReview)
  }

  async function report(targetType, signal) {
    const result = await authenticatedRequest(`/reviews/${encodeURIComponent(review.id)}/reports`, {
      method: 'POST',
      json: { targetType },
      signal,
    })
    if (signal.aborted) return

    const hidden = result.visibilityState !== 'visible'
    const hiddenMessage = targetType === 'comment' ? ' O comentário foi ocultado.' : ' A avaliação foi ocultada.'
    setConfirmation(`Denúncia registrada.${hidden ? hiddenMessage : ''}`)
    setReview(null)
    onReported(hidden)
  }

  return (
    <>
      {confirmation && <p className="action-confirmation" role="status">{confirmation}</p>}
      {children(openReport)}
      {session && review && (
        <ReviewReportDialog
          canReportComment={!review.commentHidden && Boolean(review.comment?.trim())}
          onDismiss={() => setReview(null)}
          onReport={report}
        />
      )}
    </>
  )
}
