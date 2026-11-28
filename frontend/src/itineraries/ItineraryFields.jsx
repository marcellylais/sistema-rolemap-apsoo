export default function ItineraryFields({ itinerary, disabled }) {
  return (
    <>
      <label className="itinerary-field">
        Título
        <input name="title" defaultValue={itinerary?.title ?? ''} required disabled={disabled} />
      </label>
      <label className="itinerary-field">
        Descrição
        <textarea name="description" rows={4} defaultValue={itinerary?.description ?? ''} disabled={disabled} />
      </label>
    </>
  )
}
