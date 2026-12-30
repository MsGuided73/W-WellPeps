import { describe, expect, test } from 'vitest';
import { PRODUCT_PAGES } from '../lib/products';
import { PRODUCT_GUIDES, guideHtml, guidePlain, withPrice, type ProductGuide } from './product-guides';

const strings = (g: ProductGuide): string[] => [
  g.seoTitle, g.metaDescription, g.lead,
  ...g.glance.flatMap((x) => [x.label, x.value]),
  ...g.sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.list ?? []), ...(s.after ?? []), ...(s.table ? [...s.table.head, ...s.table.rows.flat()] : [])]),
  ...g.faqs.flatMap((f) => [f.q, f.a]),
];

describe.each(Object.entries(PRODUCT_GUIDES))('full product content for %s', (path, guide) => {
  const page = PRODUCT_PAGES.find((p) => p.path === path)!;
  const text = strings(guide).join('\n');

  test('belongs to a real, compounded product page with a price', () => {
    expect(page, path).toBeDefined();
    expect(page.price).toMatch(/^\d+$/);
    expect(page.disclosure.regulatory).toBe('compounded');
    expect(text).toMatch(/not FDA-approved/i);
  });

  test('has no unconfirmed note and no price typed by hand', () => {
    expect(text.match(/\{\{(?!price\}\}).*?\}\}/g) ?? []).toEqual([]);
    expect(text).not.toMatch(/verify:|to confirm/i);
    expect(text).not.toMatch(/\$\d/);
  });

  test('every citation has a reference and every reference is cited', () => {
    const cited = new Set([...text.matchAll(/\[\[([\w-]+)\]\]/g)].map((m) => m[1]));
    expect([...cited].sort()).toEqual(guide.references.map((r) => r.id).sort());
    for (const s of strings(guide)) expect(() => guideHtml(s, guide, page)).not.toThrow();
  });

  test('section ids are unique and do not collide with the page’s own', () => {
    const ids = [...guide.sections.map((s) => s.id), 'glance', 'cost', 'faq', 'references'];
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('title and description fit a search result', () => {
    expect(withPrice(guide.seoTitle, page).length).toBeLessThanOrEqual(60);
    const d = withPrice(guide.metaDescription, page).length;
    expect(d).toBeGreaterThanOrEqual(110);
    expect(d).toBeLessThanOrEqual(160);
  });

  test('structured-data answers are plain text', () => {
    for (const f of guide.faqs) expect(guidePlain(f.a, page)).not.toMatch(/[<>]|\[\[|\{\{/);
  });

  test('never says WellPeps prescribes, compounds or ships', () => {
    expect(text).not.toMatch(/WellPeps (prescribes|compounds|dispenses|ships|manufactures)|\bour (doctors|physicians|pharmacy)/i);
  });
});
