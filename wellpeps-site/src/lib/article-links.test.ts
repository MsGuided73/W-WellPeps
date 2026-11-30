import { describe, expect, test } from 'vitest';
import { linkFirstMentions } from './article-links';

const sermorelin = { phrase: 'Sermorelin', href: '/healthy-aging/sermorelin/' };

describe('linkFirstMentions', () => {
  test('links the first mention only, keeping the article’s own letter case', () => {
    const { html, remaining } = linkFirstMentions('<p>About sermorelin.</p><p>Sermorelin again.</p>', [sermorelin]);
    expect(html).toBe('<p>About <a href="/healthy-aging/sermorelin/">sermorelin</a>.</p><p>Sermorelin again.</p>');
    expect(remaining).toEqual([]);
  });

  test('leaves headings and existing links alone', () => {
    const html = '<h2 id="s">What Is Sermorelin?</h2><p><a href="/x/">Sermorelin guide</a> and then Sermorelin.</p>';
    expect(linkFirstMentions(html, [sermorelin]).html).toBe(
      '<h2 id="s">What Is Sermorelin?</h2><p><a href="/x/">Sermorelin guide</a> and then <a href="/healthy-aging/sermorelin/">Sermorelin</a>.</p>',
    );
  });

  test('matches whole terms only', () => {
    const oral = { phrase: 'minoxidil', href: '/m/' };
    expect(linkFirstMentions('<p>Minoxidil-based and preminoxidil.</p>', [oral]).remaining).toEqual([oral]);
  });

  test('handles a name with symbols, and two phrases in one sentence', () => {
    const nad = { phrase: 'NAD+', href: '/nad/' };
    expect(linkFirstMentions('<p>NAD+ has become popular.</p>', [nad]).html).toBe('<p><a href="/nad/">NAD+</a> has become popular.</p>');

    const topical = { phrase: 'topical minoxidil', href: '/t/' };
    const oral = { phrase: 'oral minoxidil', href: '/o/' };
    expect(linkFirstMentions('<p>Comparing topical minoxidil and oral minoxidil.</p>', [oral, topical]).html).toBe(
      '<p>Comparing <a href="/t/">topical minoxidil</a> and <a href="/o/">oral minoxidil</a>.</p>',
    );
  });

  test('returns a phrase it did not find, so the next block of text can be tried', () => {
    const first = linkFirstMentions('<p>An opening line.</p>', [sermorelin]);
    expect(first.html).toBe('<p>An opening line.</p>');
    expect(linkFirstMentions('<p>Sermorelin is a peptide.</p>', first.remaining).remaining).toEqual([]);
  });
});
