export default function PlaceTags({ tags }) {
  if (!tags?.length) return null

  return (
    <ul className="place-tags" aria-label="Tags do lugar">
      {tags.map((tag) => <li className="place-tag" key={tag}>{tag}</li>)}
    </ul>
  )
}
