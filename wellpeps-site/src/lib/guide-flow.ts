/**
 * Where each free Smart Patient Guide lives, and which guide a page offers (Derek's guide funnel,
 * the site's only guide flow since 2026-10-12, when the old email dialog was removed): the home page
 * shows a strip of covers, program pages and articles link to one landing page per guide, the form on
 * that page leads to a thank-you page, and /smart-patient-guides lists every guide.
 */
import type { ProgramSlug } from './cta';
import { EBOOKS, ebooksFor, ebooksForCategory, type Ebook } from '../data/ebooks';

export const GUIDES_INDEX_PATH = '/smart-patient-guides';

export function guidePath(slug: string): string {
  return `${GUIDES_INDEX_PATH}/${slug}`;
}

export function guideThanksPath(slug: string): string {
  return `${guidePath(slug)}/thank-you`;
}

/** A published guide's read-online page, linked only from its thank-you page. */
export function guideReadPath(slug: string): string {
  return `${guidePath(slug)}/read`;
}

/** The guide a program page promotes. Healthy Aging has two guides; its own comes first. */
export function primaryGuideFor(program: ProgramSlug): Ebook | undefined {
  return ebooksFor(program)[0];
}

interface ArticleRef {
  slug: string;
  title: string;
  category: { slug: string };
}

/** NAD+ sits inside the healthy-aging category; "nad" must be a whole word so "Canada" never matches. */
const NAD_WORD = /\bnad\b/i;

/** "What Are Peptides?" is in the same category; only an article that names peptides gets the Peptides guide. */
const PEPTIDE_WORD = /\bpeptides?\b/i;

/** The guide an article should point to: its category's guide, or the NAD+ or Peptides guide for an article about those. */
export function guideForArticle(article: ArticleRef): Ebook | undefined {
  if (article.category.slug === 'peptides-wellness') {
    const name = `${article.slug} ${article.title}`;
    if (NAD_WORD.test(name)) return EBOOKS.find((book) => book.slug === 'nad-therapy');
    if (PEPTIDE_WORD.test(name)) return EBOOKS.find((book) => book.slug === 'peptides');
  }
  return ebooksForCategory(article.category.slug)[0];
}

/**
 * Splits an article's HTML before one of its section headings, so a call to action can sit about
 * halfway through. Returns the whole article and an empty second half when it has fewer than two
 * sections (there is nowhere sensible to break). The table of contents links still work, because
 * the two halves are rendered one after the other.
 */
export function splitAtMiddleSection(html: string): [string, string] {
  const starts = [...html.matchAll(/<h2[\s>]/g)].map((m) => m.index ?? 0);
  if (starts.length < 2) return [html, ''];
  const at = starts[Math.max(1, Math.floor(starts.length / 2))];
  return [html.slice(0, at), html.slice(at)];
}

/**
 * HTML for a line of copy with "GLP-1" kept on one line (a line must not break after its hyphen).
 * The text is escaped; the characters stay the ordinary "GLP-1", so search and copy-paste still
 * match. Use with set:html. The .nb class is in src/styles/global.css.
 */
export function keepGlpTogether(text: string): string {
  const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return escaped.replace(/GLP-1/g, '<span class="nb">GLP-1</span>');
}
