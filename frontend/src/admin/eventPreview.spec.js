import { describe, expect, it } from 'vitest'
import { eventPreview } from './eventPreview'

describe('event preview', () => {
  it('shows unsaved translated content and falls back to Italian rather than English', () => {
    const draft = { slug: 'festa', category: 'festa', translations: {
      it: { title: 'Titolo italiano', excerpt: 'Descrizione italiana' },
      en: { title: 'English title', excerpt: 'English description' },
      de: { title: '', excerpt: '' },
    } }
    expect(eventPreview(draft, 'de')).toMatchObject({ title: 'Titolo italiano', excerpt: 'Descrizione italiana' })
    expect(eventPreview(draft, 'en')).toMatchObject({ title: 'English title', excerpt: 'English description' })
  })
})
