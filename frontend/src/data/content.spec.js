import { describe, it, expect } from 'vitest';
import { EVENTS, GALLERY_IMAGES } from './content';

describe('Data Integrity - content.js', () => {
  it('should have unique IDs for all events', () => {
    const ids = EVENTS.map((event) => event.id);
    const uniqueIds = new Set(ids);
    expect(ids.length).toBe(uniqueIds.size);
  });

  it('should have required translation and mapping fields for all events', () => {
    EVENTS.forEach((event) => {
      expect(event.id).toBeDefined();
      expect(event.titleIt).toBeDefined();
      expect(event.titleEn).toBeDefined();
      expect(event.descIt).toBeDefined();
      expect(event.descEn).toBeDefined();
      expect(event.icon).toBeDefined();
      expect(event.category).toBeDefined();
    });
  });

  it('should have unique IDs for all gallery images', () => {
    const ids = GALLERY_IMAGES.map((img) => img.id);
    const uniqueIds = new Set(ids);
    expect(ids.length).toBe(uniqueIds.size);
  });

  it('should have valid image sources and alt text strings for gallery images', () => {
    GALLERY_IMAGES.forEach((img) => {
      expect(typeof img.src).toBe('string');
      expect(img.src.startsWith('http')).toBe(true);
      expect(typeof img.altIt).toBe('string');
      expect(typeof img.altEn).toBe('string');
      expect(typeof img.category).toBe('string');
    });
  });
});
