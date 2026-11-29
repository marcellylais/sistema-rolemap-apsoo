import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import PlaceTagEditor from './PlaceTagEditor.jsx'
import { normalizePlaceTags } from './place-tags.js'

const coordinates = [
  { name: 'latitude', label: 'Latitude', limit: 90, example: '-8,0631' },
  { name: 'longitude', label: 'Longitude', limit: 180, example: '-34,8711' },
]

function parseCoordinate(text) {
  const value = text.trim()
  return /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value)
    ? Number(value.replace(',', '.'))
    : NaN
}

function requestErrorMessage(status) {
  if (status === 400) return 'Confira os dados informados e tente novamente.'
  if (status === 403) return 'Somente o autor ou um administrador pode editar este lugar.'
  if (status === 404) return 'Este lugar não está mais disponível.'
  return 'Não foi possível salvar o lugar. Tente novamente.'
}

export default function PlaceForm({ place, cancelTo, backState, onSave }) {
  const [errors, setErrors] = useState({})
  const [requestError, setRequestError] = useState('')
  const [saving, setSaving] = useState(false)
  const [tags, setTags] = useState(place?.tags ?? [])
  const pending = useRef(null)

  useEffect(() => () => pending.current?.abort(), [])

  async function submit(event) {
    event.preventDefault()
    if (pending.current) return

    const form = event.currentTarget
    const fields = new FormData(form)
    const input = {
      title: fields.get('title').trim(),
      category: fields.get('category').trim(),
      description: fields.get('description').trim(),
      tags: normalizePlaceTags([...tags, fields.get('tag-draft')]),
    }
    const validation = {}
    if (!input.title) validation.title = 'Informe o título do lugar.'
    if (!input.category) validation.category = 'Informe a categoria do lugar.'
    if (!place) {
      for (const { name, label, limit } of coordinates) {
        const value = parseCoordinate(fields.get(name))
        if (!Number.isFinite(value) || Math.abs(value) > limit) {
          validation[name] = `${label} deve estar entre −${limit} e ${limit}.`
        } else {
          input[name] = value
        }
      }
    }

    setErrors(validation)
    setRequestError('')
    const firstInvalidField = Object.keys(validation)[0]
    if (firstInvalidField) {
      form.elements.namedItem(firstInvalidField)?.focus()
      return
    }

    const controller = new AbortController()
    pending.current = controller
    setSaving(true)
    try {
      await onSave(input, controller.signal)
    } catch (error) {
      if (!controller.signal.aborted && error.status !== 401) {
        setRequestError(requestErrorMessage(error.status))
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setSaving(false)
    }
  }

  return (
    <form className={place ? 'place-form place-form-edit' : 'place-form'} onSubmit={submit} noValidate>
      <div className={place ? 'place-form-stack' : 'place-form-grid'}>
        <section className="message-panel place-form-panel" aria-labelledby="place-form-information">
          <h2 id="place-form-information">Informações do lugar</h2>
          <div className="place-field">
            <label htmlFor="place-title">Título</label>
            <input id="place-title" name="title" defaultValue={place?.title ?? ''} required disabled={saving}
              aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'place-title-error' : undefined}
            />
            {errors.title && <p id="place-title-error" className="place-field-error" role="alert">{errors.title}</p>}
          </div>
          <div className="place-field">
            <label htmlFor="place-category">Categoria</label>
            <input id="place-category" name="category" defaultValue={place?.category ?? ''} placeholder="Ex.: Cafeteria" required disabled={saving}
              aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? 'place-category-error' : undefined}
            />
            {errors.category && <p id="place-category-error" className="place-field-error" role="alert">{errors.category}</p>}
          </div>
          <div className="place-field">
            <label htmlFor="place-description">Descrição (opcional)</label>
            <textarea id="place-description" name="description" rows={4} defaultValue={place?.description ?? ''} disabled={saving} />
          </div>
        </section>

        <div className="place-form-side">
          {!place && (
            <section className="message-panel place-form-panel" aria-labelledby="place-form-location">
              <h2 id="place-form-location">Localização</h2>
              <p className="muted" id="place-coordinate-help">Use vírgula ou ponto para separar os decimais.</p>
              <div className="place-coordinate-fields">
                {coordinates.map(({ name, label, example }) => (
                  <div className="place-field" key={name}>
                    <label htmlFor={`place-${name}`}>{label}</label>
                    <input
                      id={`place-${name}`}
                      name={name}
                      inputMode="decimal"
                      placeholder={example}
                      required
                      disabled={saving}
                      aria-invalid={Boolean(errors[name])}
                      aria-describedby={errors[name] ? `place-${name}-error` : 'place-coordinate-help'}
                    />
                    {errors[name] && <p id={`place-${name}-error`} className="place-field-error" role="alert">{errors[name]}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
          <PlaceTagEditor tags={tags} setTags={setTags} disabled={saving} />
        </div>
      </div>

      {requestError && <p className="notice form-error" role="alert">{requestError}</p>}
      <div className="place-editor-actions">
        <Link className="button place-button-link" to={cancelTo} state={backState}>Cancelar</Link>
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? 'Salvando…' : place ? 'Salvar alterações' : 'Cadastrar lugar'}
        </button>
      </div>
    </form>
  )
}
