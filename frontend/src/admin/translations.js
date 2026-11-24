export const hasTranslation = values => Object.values(values || {}).some(value => typeof value === 'string' && value.trim() !== '')
