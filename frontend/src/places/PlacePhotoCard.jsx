import { useState } from 'react'
import { apiAssetUrl } from '../api.js'

export default function PlacePhotoCard({ photo, placeTitle, canDelete, confirming, busy, onConfirm, onCancel, onRemove }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <li className="message-panel photo-card">
      <figure>
        {imageFailed ? (
          <p className="photo-placeholder muted">Esta foto não pôde ser exibida.</p>
        ) : (
          <img src={apiAssetUrl(photo.url)} alt={photo.caption || `Foto de ${placeTitle}`}
            loading="lazy" onError={() => setImageFailed(true)}
          />
        )}
        {photo.caption && <figcaption>{photo.caption}</figcaption>}
      </figure>
      {canDelete && (confirming ? (
        <div className="photo-confirmation" role="group" aria-label="Confirmar remoção da foto">
          <p>Remover esta foto da galeria?</p>
          <div className="confirmation-actions">
            <button className="button" type="button" onClick={onCancel} disabled={busy}>Cancelar</button>
            <button className="button button-danger" type="button" onClick={onRemove} disabled={busy}>Confirmar remoção</button>
          </div>
        </div>
      ) : (
        <button className="text-button photo-remove" type="button" onClick={onConfirm} disabled={busy}>Remover foto</button>
      ))}
    </li>
  )
}
