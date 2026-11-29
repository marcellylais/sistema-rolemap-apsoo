import { useState } from 'react'
import { normalizePlaceTags, suggestedPlaceTags, tagKey } from './place-tags.js'
import TagOptions from './TagOptions.jsx'

export default function PlaceTagEditor({ tags, setTags, disabled }) {
  const [draft, setDraft] = useState('')
  const selected = new Set(tags.map(tagKey))
  const customTags = tags.filter((tag) => !suggestedPlaceTags.some((suggestion) => tagKey(suggestion) === tagKey(tag)))

  function toggleTag(tag) {
    const key = tagKey(tag)
    setTags((current) => current.some((item) => tagKey(item) === key)
      ? current.filter((item) => tagKey(item) !== key)
      : [...current, tag])
  }

  function addDraft() {
    if (!draft.trim()) return
    setTags((current) => normalizePlaceTags([...current, draft]))
    setDraft('')
  }

  return (
    <section className="message-panel place-form-panel" aria-labelledby="place-tag-heading">
      <h2 id="place-tag-heading">Tags do lugar</h2>
      <TagOptions
        tags={[...suggestedPlaceTags, ...customTags]}
        isSelected={(tag) => selected.has(tagKey(tag))}
        onToggle={toggleTag}
        disabled={disabled}
      />
      <div className="place-field">
        <label htmlFor="place-tag-draft">Outra tag</label>
        <div className="place-tag-entry">
          <input
            id="place-tag-draft"
            name="tag-draft"
            value={draft}
            placeholder="Ex.: Música ao vivo"
            disabled={disabled}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                event.preventDefault()
                addDraft()
              }
            }}
          />
          <button className="button" type="button" onClick={addDraft} disabled={disabled || !draft.trim()}>Adicionar tag</button>
        </div>
      </div>
    </section>
  )
}
