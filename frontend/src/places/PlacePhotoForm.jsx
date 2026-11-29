import { useState } from 'react'

const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxBytes = 5 * 1024 * 1024

export default function PlacePhotoForm({ busy, onUpload }) {
  const [validationError, setValidationError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (busy) return

    const form = event.currentTarget
    const data = new FormData(form)
    const photo = data.get('photo')
    setValidationError('')

    if (!photo?.size) {
      setValidationError('Selecione uma foto para enviar.')
      return
    }
    if (!acceptedTypes.includes(photo.type)) {
      setValidationError('Use uma foto JPEG, PNG ou WebP.')
      return
    }
    if (photo.size > maxBytes) {
      setValidationError('A foto deve ter até 5 MB.')
      return
    }

    data.set('caption', data.get('caption').trim())
    if (await onUpload(data)) form.reset()
  }

  return (
    <form className="message-panel photo-form" onSubmit={submit}>
      <h3>Adicionar foto</h3>
      <label className="place-field">
        Foto
        <input name="photo" type="file" accept={acceptedTypes.join(',')} aria-describedby="photo-types"
          disabled={busy} onChange={() => setValidationError('')}
        />
      </label>
      <p className="muted photo-hint" id="photo-types">JPEG, PNG ou WebP de até 5 MB.</p>
      <label className="place-field">
        Legenda (opcional)
        <input name="caption" disabled={busy} />
      </label>
      {validationError && <p className="notice form-error" role="alert">{validationError}</p>}
      <button className="button button-primary" type="submit" disabled={busy}>Enviar foto</button>
    </form>
  )
}
