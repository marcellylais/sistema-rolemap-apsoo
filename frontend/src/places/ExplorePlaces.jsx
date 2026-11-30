import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useApiResource } from '../useApiResource.js'
import PlaceList from './PlaceList.jsx'
import TagOptions from './TagOptions.jsx'

const nearbyRadiusKm = 5
const categoryCollator = new Intl.Collator('pt-BR')

function searchPath(name, category, tags, nearby) {
  const query = new URLSearchParams()
  if (name) query.set('name', name)
  if (category) query.set('category', category)
  for (const tag of tags) query.append('tags', tag)
  // A lone query value is split by commas on the server. Repeat it so a literal comma stays part of the tag.
  if (tags.length === 1 && tags[0].includes(',')) query.append('tags', tags[0])

  if (nearby) {
    query.set('latitude', nearby.latitude)
    query.set('longitude', nearby.longitude)
    query.set('radiusKm', nearbyRadiusKm)
  }

  return query.size ? `/places/search?${query}` : null
}

export default function ExplorePlaces({ nearby, setNearby }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const nameField = useRef(null)
  const [locationPending, setLocationPending] = useState(false)
  const [locationError, setLocationError] = useState('')
  const name = searchParams.get('nome')?.trim() || ''
  const category = searchParams.get('categoria')?.trim() || ''
  const tags = [...new Set(searchParams.getAll('tag').map((tag) => tag.trim()).filter(Boolean))]
  const path = searchPath(name, category, tags, nearby)
  const catalog = useApiResource('/places')
  const filtered = useApiResource(path)
  const results = path ? filtered : catalog
  const places = results.data ?? []
  const categories = [...new Set([
    ...(catalog.data ?? []).map((place) => place.category),
    ...(category ? [category] : []),
  ])].sort(categoryCollator.compare)

  const availableTags = [...new Set([
    ...(catalog.data ?? []).flatMap((place) => place.tags ?? []),
    ...tags,
  ])].sort(categoryCollator.compare)

  function updateFilters(nextName, nextCategory, nextTags = tags) {
    const query = new URLSearchParams()
    if (nextName) query.set('nome', nextName)
    if (nextCategory) query.set('categoria', nextCategory)
    for (const tag of nextTags) query.append('tag', tag)
    if (query.toString() !== searchParams.toString()) setSearchParams(query)
  }

  function toggleTag(tag) {
    const nextTags = tags.includes(tag) ? tags.filter((item) => item !== tag) : [...tags, tag]
    updateFilters(name, category, nextTags)
  }

  function searchByName(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    updateFilters(formData.get('nome').trim(), category)
  }

  function toggleNearby() {
    setLocationError('')
    if (nearby) {
      setNearby(null)
      return
    }
    if (!navigator.geolocation) {
      setLocationError('Seu navegador não oferece acesso à localização. A busca por nome e categoria continua disponível.')
      return
    }

    setLocationPending(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setNearby({ latitude: coords.latitude, longitude: coords.longitude })
        setLocationPending(false)
      },
      (error) => {
        setLocationError(error.code === 1
          ? 'O acesso à localização foi negado. Você ainda pode buscar por nome ou categoria.'
          : 'Não foi possível obter sua localização. Tente novamente ou busque por nome ou categoria.')
        setLocationPending(false)
      },
      { timeout: 8000, maximumAge: 60000 },
    )
  }

  function clearFilters() {
    setNearby(null)
    setLocationError('')
    updateFilters('', '', [])
    if (nameField.current) nameField.current.value = ''
  }

  return (
    <>
      <div className="page-intro">
        <h1>Explore lugares</h1>
        <p>Descubra lugares para o seu próximo rolê.</p>
      </div>

      <section className="search-panel" aria-label="Filtrar lugares">
        <div className="search-row">
          <form className="search-form" onSubmit={searchByName} role="search" aria-label="Lugares">
            <div className="search-field">
              <label htmlFor="place-name">Nome do lugar</label>
              <input ref={nameField} id="place-name" key={name} name="nome" type="search" defaultValue={name} placeholder="Ex.: Café do Cais" />
            </div>
            <button className="button button-primary" type="submit">Buscar</button>
          </form>
          <button className="button" type="button" aria-pressed={Boolean(nearby)} disabled={locationPending} onClick={toggleNearby}>
            {locationPending ? 'Localizando…' : 'Perto de mim'}
          </button>
        </div>
        {locationError && <p className="notice" role="status">{locationError}</p>}

        <div className="filter-row">
          <div className="categories" role="group" aria-label="Categoria">
            <button className="chip" type="button" aria-pressed={!category} onClick={() => updateFilters(name, '')}>Todas</button>
            {categories.map((option) => (
              <button className="chip" type="button" key={option} aria-pressed={category === option} onClick={() => updateFilters(name, option)}>
                {option}
              </button>
            ))}
          </div>
          {path && (
            <button className="text-button" type="button" onClick={clearFilters} disabled={locationPending}>
              Limpar filtros
            </button>
          )}
        </div>
        {availableTags.length > 0 && (
          <div className="tag-filter">
            <TagOptions tags={availableTags} isSelected={(tag) => tags.includes(tag)} onToggle={toggleTag} />
            {tags.length > 1 && <p className="muted">Os resultados incluem lugares com pelo menos uma das tags selecionadas.</p>}
          </div>
        )}
        {nearby && <p className="muted nearby-status" role="status">Lugares em até {nearbyRadiusKm} km de você.</p>}
        {path && catalog.error && (
          <p className="notice">
            Não foi possível carregar todas as categorias e tags.{' '}
            <button className="text-button" type="button" onClick={catalog.retry}>Tentar novamente</button>
          </p>
        )}
      </section>

      <section aria-labelledby="results-heading">
        <div className="results-header">
          <h2 id="results-heading">Lugares</h2>
          {!results.loading && !results.error && (
            <p className="muted" role="status">{places.length} {places.length === 1 ? 'resultado' : 'resultados'}</p>
          )}
        </div>
        {results.loading && <p className="message-panel" role="status">Carregando lugares…</p>}
        {results.error && (
          <div className="message-panel">
            <p role="alert">Não foi possível carregar os lugares.</p>
            <button className="button" type="button" onClick={results.retry}>Tentar novamente</button>
          </div>
        )}
        {!results.loading && !results.error && places.length === 0 && (
          <p className="message-panel">{path ? 'Nenhum lugar encontrado com esses filtros.' : 'Ainda não há lugares cadastrados.'}</p>
        )}
        {places.length > 0 && (
          <PlaceList places={places} search={searchParams.size ? `?${searchParams}` : ''} />
        )}
      </section>
    </>
  )
}
