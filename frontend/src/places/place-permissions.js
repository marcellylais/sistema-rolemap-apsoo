export function canEditPlace(place, user) {
  return Boolean(user && (user.id === place.authorId || user.role === 'admin'))
}
