import { useState } from 'react'

export default function CommunityPostForm({ busy, onPublish }) {
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (busy) return

    const form = event.currentTarget
    const content = new FormData(form).get('content').trim()
    if (!content) {
      setError('Escreva uma mensagem para publicar.')
      return
    }

    setError('')
    if (await onPublish(content)) form.reset()
  }

  return (
    <form className="message-panel feed-composer" onSubmit={submit} aria-labelledby="composer-heading">
      <h2 id="composer-heading">Nova postagem</h2>
      <label className="place-field">
        Mensagem
        <textarea name="content" rows={3} disabled={busy} onChange={() => setError('')} />
      </label>
      {error && <p className="notice form-error" role="alert">{error}</p>}
      <button className="button button-primary" type="submit" disabled={busy}>Publicar</button>
    </form>
  )
}
