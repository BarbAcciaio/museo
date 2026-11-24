export const foldSearch = value => String(value || '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase().trim()
export function filterEvents(events, query, category = '') {
  const terms = foldSearch(query).split(/\s+/).filter(Boolean)
  return events.filter(event => (!category || event.category === category) && terms.every(term => foldSearch([event.title,event.excerpt,event.body,event.location,event.category].join(' ')).includes(term)))
}
