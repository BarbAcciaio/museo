import { createContext, useContext } from 'react'

export const adminAreas = ['events', 'pages', 'media', 'collections', 'content', 'settings']
export const collectionSlots = ['home-carousel', 'public-gallery', 'museum-background', 'house-background', 'gallery-background', 'contact-background']
export const contentTypes = ['pages', 'faqs', 'settings', 'collections', 'rooms', 'education', 'legal', 'videos']
export function readAdminRoute(search = window.location.search) {
  const query = new URLSearchParams(search)
  return {
    area: adminAreas.includes(query.get('area')) ? query.get('area') : 'events',
    view: ['new', 'detail', 'edit'].includes(query.get('view')) ? query.get('view') : 'list',
    id: query.get('id') || '',
    type: contentTypes.includes(query.get('type')) ? query.get('type') : 'pages',
    slot: collectionSlots.includes(query.get('slot')) ? query.get('slot') : '',
  }
}
export const AdminNavigation = createContext(null)
export const useAdminNavigation = () => useContext(AdminNavigation)
