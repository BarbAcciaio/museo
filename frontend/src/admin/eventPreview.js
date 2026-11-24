export function eventPreview(event, locale) {
  const italian = event.translations.it || {}
  const translated = event.translations[locale] || {}
  const text = (field) => translated[field]?.trim() || italian[field] || ''
  return { ...event, title: text('title'), excerpt: text('excerpt'), body: text('body'), location: text('location') }
}
