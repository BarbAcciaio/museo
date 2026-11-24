import { describe,it,expect } from 'vitest'
import { customerContent } from './customerContent'
import { localizedCustomerContent, localizedPhotos } from './localizedCustomerContent'
describe('customer translations',()=>{
 it('preserves all supplied paragraphs in each language and original Italian',()=>{
  expect(localizedCustomerContent('it')).toEqual(customerContent)
  for (const locale of ['en','de']) {
   const data=localizedCustomerContent(locale)
   expect(Object.keys(data).sort()).toEqual(Object.keys(customerContent).sort())
   for(const key of Object.keys(customerContent)) {expect(data[key]).toHaveLength(customerContent[key].length);expect(data[key].every(text=>text.trim())).toBe(true)}
   expect(data.museumStory[0]).not.toBe(customerContent.museumStory[0])
   expect(localizedPhotos(locale)).toHaveLength(34)
   expect(localizedPhotos(locale).every(photo=>photo.altLocale===locale)).toBe(true)
  }
 })
})
