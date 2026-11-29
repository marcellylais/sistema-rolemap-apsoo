export function readItineraryFields(form) {
  const fields = new FormData(form)
  return {
    title: fields.get('title').trim(),
    description: fields.get('description').trim(),
  }
}
