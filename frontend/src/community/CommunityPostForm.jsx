import { useEffect, useRef, useState } from 'react'

export default function CommunityPostForm({ busy, onPublish }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const toggle = useRef(null)
  const messageField = useRef(null)

  useEffect(() => {
    if (open) messageField.current?.focus()
  }, [open])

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
    if (await onPublish(content)) {
      form.reset()
      setOpen(false)
      toggle.current?.focus()
    }
  }

  return (
    <div className="feed-entry">
      <button
        ref={toggle}
        className={open ? 'button' : 'button button-primary'}
        type="button"
        aria-expanded={open}
        aria-controls="community-composer"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Fechar formulário' : '+ Adicionar'}
      </button>
      <div id="community-composer" hidden={!open}>
        <form className="message-panel feed-composer" onSubmit={submit} aria-labelledby="composer-heading">
          <h2 id="composer-heading">Nova postagem</h2>
          <label className="place-field">
            Mensagem
            <textarea ref={messageField} name="content" rows={3} disabled={busy} onChange={() => setError('')} />
          </label>
          {error && <p className="notice form-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={busy}>Publicar</button>
        </form>
      </div>
    </div>
  )
}
