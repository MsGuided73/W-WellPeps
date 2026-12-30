import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { ARTICLE_QUESTIONS, QUESTION_GROUPS } from './article-questions';

const SITE = resolve(__dirname, '../..');
const seeded = JSON.parse(readFileSync(resolve(SITE, 'scripts/data/articles.json'), 'utf8')) as { slug: string }[];

describe('Learning Center question groups', () => {
  test('every seeded article has a question group', () => {
    const missing = seeded.map((a) => a.slug).filter((slug) => !(slug in ARTICLE_QUESTIONS));
    expect(missing).toEqual([]);
  });

  test('every grouped slug is a real article and every group exists', () => {
    const slugs = new Set(seeded.map((a) => a.slug));
    const ids = new Set(QUESTION_GROUPS.map((g) => g.id));
    for (const [slug, group] of Object.entries(ARTICLE_QUESTIONS)) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(ids.has(group), `${slug}: ${group}`).toBe(true);
    }
  });
});
