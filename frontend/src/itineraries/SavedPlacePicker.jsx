import { useId, useState } from 'react'
import { Link } from 'react-router'
import { useSavedPlaces } from '../favorites/useSavedPlaces.js'

export default function SavedPlacePicker({ selectedIds, onAdd, disabled }) {
  const selectId = useId()
  const [placeId, setPlaceId] = useState('')
  const saved = useSavedPlaces()
  const places = saved.data?.places ?? []
  const options = places.filter((place) => !selectedIds.includes(place.id))
  const selected = options.find((place) => place.id === placeId)

  if (saved.loading) return <p className="muted" role="status">Carregando lugares salvos…</p>
  if (saved.error) {
    return (
      <div>
        <p role="alert">Não foi possível carregar os lugares salvos.</p>
        <button className="text-button" type="button" onClick={saved.retry}>Tentar novamente</button>
      </div>
    )
  }
  if (!places.length) {
    return <p className="muted">Você pode adicionar paradas a partir de <Link to="/salvos">Salvos</Link>.</p>
  }
  if (!options.length) return <p className="muted">Todos os lugares salvos já estão no roteiro.</p>

  function addSelected() {
    if (!selected || disabled) return
    setPlaceId('')
    onAdd(selected)
  }

  return (
    <div className="itinerary-field">
      <label htmlFor={selectId}>Adicionar lugar salvo</label>
      <div className="itinerary-picker">
        <select id={selectId} value={selected?.id ?? ''} disabled={disabled} onChange={(event) => setPlaceId(event.target.value)}>
          <option value="">Selecione um lugar</option>
          {options.map((place) => <option key={place.id} value={place.id}>{place.title}</option>)}
        </select>
        <button className="button" type="button" disabled={!selected || disabled} onClick={addSelected}>Adicionar</button>
      </div>
    </div>
  )
}
