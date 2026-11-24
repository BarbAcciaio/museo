import { customerContent } from './customerContent'
import { customerContentEn } from './customerContent.en'
import { customerContentDe } from './customerContent.de'
import { customerPhotos } from './customerPhotos'
export const normalizeLocale = language => ['it','en','de'].includes(language) ? language : 'it'
export function localizedCustomerContent(language) { return { it: customerContent, en: customerContentEn, de: customerContentDe }[normalizeLocale(language)] }
export function localizedPhotos(language) {
  const locale = normalizeLocale(language)
  return customerPhotos.map(photo => ({ ...photo, alt: photo.category === 'casa' ? {it:'Casa Museo Vaccà Berlinghieri',en:'Vaccà Berlinghieri House Museum',de:'Hausmuseum Vaccà Berlinghieri'}[locale] : {it:'Museo della Civiltà Contadina di Montefoscoli',en:'Museum of Rural Life in Montefoscoli',de:'Museum der bäuerlichen Kultur in Montefoscoli'}[locale], altLocale: locale }))
}
export const initiativeSlugs = ['concorso-letterario','montefoscolibri','e-poesia','un-museo-da-paura','museo-sotto-un-altra-luce','un-giorno-da-presepe']
export const initiativeContentKeys = ['concorso','montefoscolibri','poesia','paura',null,'presepe']
