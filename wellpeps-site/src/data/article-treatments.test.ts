import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { PRODUCT_PAGES } from '../lib/products';
import { linkFirstMentions } from '../lib/article-links';
import { ARTICLE_TREATMENTS, mentionLinksForArticle, treatmentPagesForArticle } from './article-treatments';

const SITE = resolve(__dirname, '../..');
const seeded = JSON.parse(readFileSync(resolve(SITE, 'scripts/data/articles.json'), 'utf8')) as {
  slug: string;
  lede_html: string;
  body_html: string;
}[];
const productPaths = new Set(PRODUCT_PAGES.map((p) => p.path));

describe('article treatment links', () => {
  test('every entry is a real article linking to real, different treatment pages', () => {
    for (const [slug, treatments] of Object.entries(ARTICLE_TREATMENTS)) {
      expect(seeded.some((a) => a.slug === slug), slug).toBe(true);
      expect(treatments.length, slug).toBeGreaterThan(0);
      expect(new Set(treatments.map((t) => t.path)).size, slug).toBe(treatments.length);
      for (const t of treatments) expect(productPaths.has(t.path), `${slug}: ${t.path}`).toBe(true);
    }
  });

  test('every mention is wording the article really uses, so its link appears', () => {
    for (const slug of Object.keys(ARTICLE_TREATMENTS)) {
      const article = seeded.find((a) => a.slug === slug)!;
      const afterLede = linkFirstMentions(article.lede_html, mentionLinksForArticle(slug));
      const afterBody = linkFirstMentions(article.body_html, afterLede.remaining);
      expect(afterBody.remaining.map((l) => l.phrase), slug).toEqual([]);
    }
  });

  test('the GLP-1 articles list the four weight-loss pages and link no drug name in the text', () => {
    for (const slug of ['semaglutide-vs-tirzepatide', 'oral-vs-injectable-glp1-medications']) {
      expect(treatmentPagesForArticle(slug).map((p) => p.program)).toEqual(Array(4).fill('weight-loss'));
      expect(mentionLinksForArticle(slug)).toEqual([]);
    }
  });

  test('an article with no entry gets nothing', () => {
    expect(treatmentPagesForArticle('why-sleep-matters')).toEqual([]);
    expect(mentionLinksForArticle('why-sleep-matters')).toEqual([]);
  });
});
