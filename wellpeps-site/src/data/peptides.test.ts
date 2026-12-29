import { describe, expect, test } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PEPTIDES_PAGE_UPDATED, SHARED_PROGRAM, peptidesPage, sharedCardPhoto, sharedProducts } from './peptides';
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
    // PEPTIDES PAUSED 2026-12-29: uncomment this block to bring it back.
    // expect(PRODUCT_PAGES.filter((p) => p.program === 'peptides').length).toBe(peptidesPage.products.items.length);
  });
  test('every form has a live checkout link, and NAD+ is not called a peptide', () => {
    for (const product of ['Sermorelin', 'NAD+', 'NAD+ Nasal Spray']) {
      expect(resolveCta(SHARED_PROGRAM, toProductKey(product)).isComingSoon, product).toBe(false);
    }
    const nad = sharedProducts.find((p) => p.name === 'NAD+')!;
    expect(`${nad.subtitle} ${nad.description} ${nad.features.join(' ')}`).not.toMatch(/peptide/i);
  });
  // PEPTIDES PAUSED 2026-12-29: change test.skip back to test.
  test.skip('are in the structured data and llms.txt source, as on the page', () => {
    expect(programAt('/peptides/').treatments.map((t) => t.name)).toEqual(
      [...peptidesPage.products.items.map((p) => p.name), 'Sermorelin', 'NAD+', 'NAD+ Nasal Spray']);
  });
  test('show the marble-counter photos on this page, and the nasal spray keeps its own image', () => {
    const sermorelin = sharedProducts.find((p) => p.name === 'Sermorelin')!;
    const nad = sharedProducts.find((p) => p.name === 'NAD+')!;
    expect(sharedCardPhoto(sermorelin.vial).src).toBe('/images/peptides/product-sermorelin.webp');
    expect(sharedCardPhoto(nad.vial).src).toBe('/images/peptides/product-nad.webp');
    for (const p of sharedProducts) {
      const photo = sharedCardPhoto(p.vial);
      expect(existsSync(resolve('public' + photo.src)), photo.src).toBe(true);
      expect(photo.alt).toMatch(new RegExp(p.name.replace('+', '\\+')));
    }
    const spray = nad.variants!.find((v) => v.label === 'Nasal Spray')!;
    expect(sharedCardPhoto(spray.vial).src).toBe(spray.vial);
  });
});
