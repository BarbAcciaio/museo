async function request(path, options = {}) {
  const response = await fetch(`/api/v1${path}`, {
    ...options,
    credentials: 'same-origin',
    headers: { Accept: 'application/json', ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
  })
  const payload = await response.json()
  if (!response.ok || payload.error) {
    const error = new Error(payload.error?.message || 'Richiesta non riuscita.')
    error.code = payload.error?.code || 'request_failed'
    error.status = response.status
    error.fields = payload.error?.fields || null
    throw error
  }
  return payload.data
}

export const authApi = {
  session: () => request('/auth/session'),
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: (csrfToken) => request('/auth/logout', { method: 'POST', headers: { 'X-CSRF-Token': csrfToken }, body: '{}' }),
}

export const contentApi = {
  publicEvent: (slug, locale = 'it') => request(`/events/${encodeURIComponent(slug)}?locale=${encodeURIComponent(locale)}`),
  publicEvents: (locale = 'it', category = '') => request(`/events?locale=${encodeURIComponent(locale)}${category ? `&category=${encodeURIComponent(category)}` : ''}`),
  events: (filters = {}) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value))
    return request(`/admin/events${query.size ? `?${query}` : ''}`)
  },
  event: (id) => request(`/admin/events/${id}`),
  createEvent: (event, csrfToken) => request('/admin/events', { method: 'POST', headers: { 'X-CSRF-Token': csrfToken }, body: JSON.stringify(event) }),
  updateEvent: (id, event, csrfToken) => request(`/admin/events/${id}`, { method: 'PATCH', headers: { 'X-CSRF-Token': csrfToken }, body: JSON.stringify(event) }),
  archiveEvent: (id, csrfToken) => request(`/admin/events/${id}`, { method: 'DELETE', headers: { 'X-CSRF-Token': csrfToken }, body: '{}' }),
}

export const formsApi = {
  contact: (submission) => request('/contact', { method: 'POST', body: JSON.stringify(submission) }),
  visit: (submission) => request('/visit-requests', { method: 'POST', body: JSON.stringify(submission) }),
}

export const editorialApi = {
  catalog: () => request('/admin/page-catalog'),
  section: (id, locale) => request(`/page-sections/${encodeURIComponent(id)}?locale=${encodeURIComponent(locale)}`),
  list: (type) => request(`/admin/${type}`),
  save: (type, id, item, csrfToken) => request(`/admin/${type}${id ? `/${id}` : ''}`, {
    method: id ? 'PATCH' : 'POST', headers: { 'X-CSRF-Token': csrfToken }, body: JSON.stringify(item),
  }),
  archive: (type, id, csrfToken) => request(`/admin/${type}/${id}`, { method: 'DELETE', headers: { 'X-CSRF-Token': csrfToken }, body: '{}' }),
  publicList: (type, locale) => request(`/${type}?locale=${encodeURIComponent(locale)}`),
  publicItem: (type, slug, locale) => request(`/${type}/${encodeURIComponent(slug)}?locale=${encodeURIComponent(locale)}`),
}

export const mediaApi = {
  list: () => request('/admin/media'),
  publicList: (locale) => request(`/media?locale=${encodeURIComponent(locale)}`),
  upload: (body, csrfToken) => request('/admin/media', { method: 'POST', headers: { 'X-CSRF-Token': csrfToken }, body }),
  update: (id, metadata, csrfToken) => request(`/admin/media/${id}`, { method: 'PATCH', headers: { 'X-CSRF-Token': csrfToken }, body: JSON.stringify(metadata) }),
  approve: (id, approved, csrfToken) => request(`/admin/media/${id}`, { method: 'PATCH', headers: { 'X-CSRF-Token': csrfToken }, body: JSON.stringify({ approved }) }),
  remove: (id, csrfToken) => request(`/admin/media/${id}`, { method: 'DELETE', headers: { 'X-CSRF-Token': csrfToken }, body: '{}' }),
}

export const assignmentsApi = {
  collection: (slot, locale = 'it') => request(`/media-collections/${slot}?locale=${encodeURIComponent(locale)}`),
  adminCollection: (slot) => request(`/admin/media-collections/${slot}`),
  saveCollection: (slot, payload, token) => request(`/admin/media-collections/${slot}`, {method:'PUT',headers:{'X-CSRF-Token':token},body:JSON.stringify(payload)}),
  gallery: (id, locale = 'it') => request(`/events/${id}/gallery?locale=${encodeURIComponent(locale)}`),
  adminGallery: (id) => request(`/admin/events/${id}/gallery`),
  saveGallery: (id, mediaIds, token) => request(`/admin/events/${id}/gallery`, {method:'PUT',headers:{'X-CSRF-Token':token},body:JSON.stringify({mediaIds})}),
}
export const settingsApi = {
  public: (locale) => request(`/site-settings?locale=${encodeURIComponent(locale)}`),
  admin: () => request('/admin/site-settings'),
  save: (payload, token) => request('/admin/site-settings', {method:'PUT',headers:{'X-CSRF-Token':token},body:JSON.stringify(payload)}),
}
