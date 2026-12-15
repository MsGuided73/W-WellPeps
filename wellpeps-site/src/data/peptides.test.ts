import { describe, expect, test } from 'vitest';
import { PEPTIDES_PAGE_UPDATED, SHARED_PROGRAM, peptidesPage, sharedProducts } from './peptides';
import { resolveCta, toProductKey } from '../lib/cta';
import { PRODUCT_PAGES, productPath } from '../lib/products';
import { programAt } from '../lib/seo/catalog';

describe('Peptide Therapy page last-modified date', () => {
  test('is a real YYYY-MM-DD date, not in the future', () => {
    expect(PEPTIDES_PAGE_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const date = Date.parse(`${PEPTIDES_PAGE_UPDATED}T12:00:00Z`);
    expect(Number.isNaN(date)).toBe(false);
    expect(date).toBeLessThanOrEqual(Date.now() + 24 * 60 * 60 * 1000);
  });
});

describe('Sermorelin and NAD+ on the Peptide Therapy page', () => {
  test('are shown as Healthy Aging products, with no second product page under /peptides/', () => {
    expect(sharedProducts.map((p) => p.name)).toEqual(['Sermorelin', 'NAD+']);
    for (const p of sharedProducts) {
      expect(peptidesPage.products.items.map((i) => i.name)).not.toContain(p.name);
      expect(productPath(SHARED_PROGRAM, p.name)).toMatch(/^\/healthy-aging\//);
    }
    expect(PRODUCT_PAGES.filter((p) => p.program === 'peptides').length).toBe(peptidesPage.products.items.length);
  });
  test('every form has a live checkout link, and NAD+ is not called a peptide', () => {
    for (const product of ['Sermorelin', 'NAD+', 'NAD+ Nasal Spray']) {
      expect(resolveCta(SHARED_PROGRAM, toProductKey(product)).isComingSoon, product).toBe(false);
    }
    const nad = sharedProducts.find((p) => p.name === 'NAD+')!;
    expect(`${nad.subtitle} ${nad.description} ${nad.features.join(' ')}`).not.toMatch(/peptide/i);
  });
  test('are in the structured data and llms.txt source, as on the page', () => {
    expect(programAt('/peptides/').treatments.map((t) => t.name)).toEqual(
      [...peptidesPage.products.items.map((p) => p.name), 'Sermorelin', 'NAD+', 'NAD+ Nasal Spray']);
  });
});
