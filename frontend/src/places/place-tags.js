const tagGroups = [
  { label: 'Tipo de rolê', tags: ['Ao ar livre', 'Cultural', 'Gastronômico'] },
  { label: 'Clima do lugar', tags: ['Tranquilo', 'Bom para grupos', 'Para trabalhar', 'Para um encontro'] },
]

export const suggestedPlaceTags = tagGroups.flatMap((group) => group.tags)

export function tagKey(tag) {
  return tag.trim().toLocaleLowerCase('pt-BR')
}

export function normalizePlaceTags(tags) {
  const unique = new Map()

  for (const tag of tags) {
    const key = tagKey(tag)
    if (key && !unique.has(key)) unique.set(key, tag.trim())
  }

  return [...unique.values()]
}

export function groupPlaceTags(tags) {
  const groups = tagGroups.map((group) => ({
    label: group.label,
    tags: tags.filter((tag) => group.tags.some((suggestion) => tagKey(suggestion) === tagKey(tag))),
  }))
  const otherTags = tags.filter((tag) => !suggestedPlaceTags.some((suggestion) => tagKey(suggestion) === tagKey(tag)))
  return [...groups, { label: 'Outras tags', tags: otherTags }].filter((group) => group.tags.length)
}
