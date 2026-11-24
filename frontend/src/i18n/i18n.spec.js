import { describe, it, expect } from 'vitest';
import itLocale from './locales/it.json';
import enLocale from './locales/en.json';
import deLocale from './locales/de.json';

// Helper function to extract all nested keys of an object as standard flattened strings
const getNestedKeys = (obj, prefix = '') => {
  return Object.keys(obj).reduce((acc, key) => {
    const prefixedKey = prefix ? `${prefix}.${key}` : key;
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      acc.push(...getNestedKeys(obj[key], prefixedKey));
    } else {
      acc.push(prefixedKey);
    }
    return acc;
  }, []);
};

describe('i18n Locales', () => {
  it('has nonempty German translations for every Italian key', () => {
    expect(getNestedKeys(deLocale).sort()).toEqual(getNestedKeys(itLocale).sort())
    for (const key of getNestedKeys(deLocale)) {
      const value = key.split('.').reduce((object, part) => object[part], deLocale)
      expect(value.trim()).not.toBe('')
    }
  })
  it('should have exactly the same keys in both English and Italian dictionaries', () => {
    const itKeys = getNestedKeys(itLocale).sort();
    const enKeys = getNestedKeys(enLocale).sort();

    // Verify lengths match first entirely
    expect(itKeys.length).toBe(enKeys.length);

    // Deep compare all keys precisely
    expect(itKeys).toEqual(enKeys);
  });
  
  it('should not contain empty string translations in Italian', () => {
    const itKeys = getNestedKeys(itLocale);
    itKeys.forEach((key) => {
      const keys = key.split('.');
      let value = itLocale;
      keys.forEach((k) => { value = value[k]; });
      expect(value.trim()).not.toBe('');
    });
  });
  
  it('should not contain empty string translations in English', () => {
    const enKeys = getNestedKeys(enLocale);
    enKeys.forEach((key) => {
      const keys = key.split('.');
      let value = enLocale;
      keys.forEach((k) => { value = value[k]; });
      expect(value.trim()).not.toBe('');
    });
  });
});
