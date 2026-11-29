import { useId } from 'react'
import { groupPlaceTags } from './place-tags.js'

export default function TagOptions({ tags, isSelected, onToggle, disabled = false }) {
  const id = useId()

  return (
    <div className="tag-options">
      {groupPlaceTags(tags).map((group, index) => {
        const labelId = `${id}-${index}`

        return (
          <div className="tag-option-group" role="group" aria-labelledby={labelId} key={group.label}>
            <p className="tag-group-label" id={labelId}>{group.label}</p>
            <div className="categories">
              {group.tags.map((tag) => (
                <button
                  className="chip"
                  key={tag}
                  type="button"
                  aria-pressed={isSelected(tag)}
                  disabled={disabled}
                  onClick={() => onToggle(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
