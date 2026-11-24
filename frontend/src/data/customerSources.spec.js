import { describe, it, expect } from 'vitest'
import { customerContent } from './customerContent'
import { customerContentEn } from './customerContent.en'
import { customerContentDe } from './customerContent.de'
import { customerPhotos } from './customerPhotos'
describe('customer provenance', () => {
  it('keeps each description in its own section in all languages', () => {
    for (const content of [customerContent, customerContentEn, customerContentDe]) {
      expect(content.museumStory).toHaveLength(1)
      expect(content.casaMuseo).toHaveLength(1)
      expect(content.poesia).toHaveLength(1)
      expect(content.concorso).toEqual([])
      expect(content.montefoscolibri).toHaveLength(14)
      expect(content.museumStory).not.toContain(content.poesia[0])
    }
  })
  it('includes all 34 source photographs with the source categories', () => {
    expect(new Set(customerPhotos.map(p => p.url)).size).toBe(34)
    expect(customerPhotos.filter(p => p.category === 'museum')).toHaveLength(27)
    expect(customerPhotos.filter(p => p.category === 'casa')).toHaveLength(7)
  })
})
