const ratingFormat = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export default function PlaceRating({ value }) {
  if (!Number.isFinite(value)) {
    return <span className="muted">Sem avaliações</span>
  }

  return (
    <span className="rating">
      <span aria-hidden="true">★</span> {ratingFormat.format(value)} de 5
    </span>
  )
}
