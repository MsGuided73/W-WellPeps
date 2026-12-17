/**
 * The Smart Patient Guides (free eBooks) offered on the site.
 *
 * Covers are page 1 of the current builds in eBooks/ (GLP-1 v14, Sexual
 * Wellness v6, Hair Restoration v5, Healthy Aging v5, NAD+ v1), exported to
 * public/images/ebooks/. The client confirmed the cover images are final. Modern Healthcare's cover
 * (added 2026-10-19) is page 1 of v3, Derek's new photo.
 *
 * `pdf` stays unset until Derek approves the final version of that book (his
 * standing rule: no eBook PDF ships before approval). Without it the email
 * form still records the request and tells the visitor the guide will be
 * emailed when it is published. To publish a book: run
 *   uv run --with pymupdf --with pillow python scripts/publish-ebook.py <slug> <approved.pdf>
 * (it copies the PDF to public/ebooks/<slug>.pdf and makes the read-online pages), then set
 * `pdf: '/ebooks/<slug>.pdf'` below. The thank-you page then says the guide arrives by email shortly
 * and links to read it online (/smart-patient-guides/<slug>/read, which also has Download the PDF).
 */
import heldEbooks from './held-ebooks.json';
import type { ProgramSlug } from '../lib/cta';
import type { SignupSource } from '../lib/notify';

export interface Ebook {
  slug: string;
  /** Title as printed on the cover, after "The Smart Patient's Guide to". */
  title: string;
  /** The cover's subtitle line. */
  subtitle: string;
  cover: string;
  /** The program page that promotes this guide. Modern Healthcare is about care in general, so it has none. */
  program?: ProgramSlug;
  /** Recorded with the signup so the team knows which guide to send. */
  source: SignupSource;
  /** Four "inside the guide" highlights, from the chapter titles in
   *  eBooks/_build/outlines/<slug>.json (sentence case; Healthy Aging item 3
   *  sums up chapters 06-09, GLP-1 item 3 sums up chapters 05-07). */
  inside: readonly string[];
  pages: number;
  pdf?: string;
  /** The guide's own 1200x630 share card (public/images/og/). Keep the cover inside the middle 630px: Facebook
   *  comments crop the card to a square. Without one, the guide's pages use the site-wide card. */
  shareImage?: { path: string; width: number; height: number; alt: string };
}

/**
 * Guides built but not yet released. Owner, 2026-11-17: the hormone pages launch now; the hormone guides
 * wait for Derek's sign-off (both were released 2026-12-16: the women's with its final PDF, the men's as v3 after Dr. Yirga's 2026-12-14 approval). Remove a slug here to publish that guide (landing page, reader, and the
 * "Become a Smart Patient" band on its program page all follow EBOOKS; the build also leaves out its files
 * under /ebooks/ — scripts/lib/held-ebooks.mjs). The list lives in src/data/held-ebooks.json.
 */
export const HELD_EBOOKS: ReadonlySet<string> = new Set(heldEbooks.slugs);

export const ALL_EBOOKS: readonly Ebook[] = [
  {
    slug: 'glp-1-weight-loss',
    title: 'GLP-1 Weight Loss',
    subtitle: 'What you should know before choosing a GLP-1 weight loss program.',
    cover: '/images/ebooks/glp-1-weight-loss-cover.webp',
    program: 'weight-loss',
    source: 'ebook_glp1',
    pages: 18,
    // v22 (2026-11-12: back-page "Medically reviewed by" line), published with scripts/publish-ebook.py.
    pdf: '/ebooks/glp-1-weight-loss.pdf',
    inside: [
      'What are GLP-1 medications?',
      'Semaglutide, tirzepatide and your treatment options',
      'Injections, oral tablets and additives',
      'What’s actually included in the price',
    ],
  },
  {
    slug: 'sexual-wellness',
    title: 'Sexual Wellness',
    subtitle: 'Understanding today’s treatment options and finding the right care.',
    cover: '/images/ebooks/sexual-wellness-cover.webp',
    program: 'sexual-wellness',
    source: 'ebook_sexual_wellness',
    pages: 18,
    // v10 (2026-11-12: back-page "Medically reviewed by" line), published with scripts/publish-ebook.py.
    pdf: '/ebooks/sexual-wellness.pdf',
    inside: [
      'How ED medications work',
      'Sildenafil, tadalafil and daily tadalafil',
      'Daily or as needed?',
      'One interaction every patient should know about',
    ],
  },
  {
    slug: 'hair-restoration',
    title: 'Hair Restoration',
    subtitle: 'Understanding hair loss, today’s treatment options, and what to realistically expect.',
    cover: '/images/ebooks/hair-restoration-cover.webp',
    program: 'hair-restoration',
    source: 'ebook_hair_restoration',
    pages: 18,
    // v9 (2026-11-12: back-page "Medically reviewed by" line), published with scripts/publish-ebook.py.
    pdf: '/ebooks/hair-restoration.pdf',
    inside: [
      'Why does hair loss happen?',
      'Finasteride and the role of DHT',
      'Oral vs. topical: what actually changes?',
      'What does a good result actually look like?',
    ],
  },
  {
    slug: 'healthy-aging-vitality',
    title: 'Healthy Aging & Vitality',
    subtitle: 'What to know about supporting energy, strength, sleep, recovery and cognitive wellness as you age.',
    cover: '/images/ebooks/healthy-aging-vitality-cover.webp',
    program: 'healthy-aging',
    source: 'ebook_healthy_aging',
    pages: 18,
    // v12 (2026-11-12: back-page "Medically reviewed by" line), published with scripts/publish-ebook.py.
    pdf: '/ebooks/healthy-aging-vitality.pdf',
    inside: [
      'What does “healthy aging” actually mean?',
      'Where do wellness therapies fit?',
      'Sermorelin, NAD+ and methylene blue explained',
      'Beware of the anti-aging promise',
    ],
  },
  {
    slug: 'nad-therapy',
    title: 'NAD+ Therapy',
    subtitle: 'What it is, what we know, and questions to ask before treatment.',
    cover: '/images/ebooks/nad-therapy-cover.webp',
    program: 'healthy-aging',
    source: 'ebook_nad',
    pages: 17,
    // v5 (2026-11-12: back-page "Medically reviewed by" line), published with scripts/publish-ebook.py. Derek removed the compounded vs FDA-approved chapter.
    pdf: '/ebooks/nad-therapy.pdf',
    inside: [
      'What exactly is NAD+?',
      'NAD+ vs. NR vs. NMN',
      'How is NAD+ therapy used?',
      'What should you expect from NAD+ therapy?',
    ],
  },
  {
    slug: 'modern-healthcare',
    title: 'Modern Healthcare',
    subtitle: 'How telehealth, at-home testing and connected care are changing the patient experience.',
    cover: '/images/ebooks/modern-healthcare-cover.webp',
    source: 'ebook_modern_healthcare',
    pages: 19,
    // v5 (2026-11-12: back-page "Medically reviewed by" line), published with scripts/publish-ebook.py.
    pdf: '/ebooks/modern-healthcare.pdf',
    inside: [
      'What is telehealth, really?',
      'When you still need in-person care',
      'What does “connected care” actually mean?',
      'Not every online healthcare company is the same',
    ],
  },
  // Men's and Women's Hormone Therapy (2026-11-10): v1, built from the V1 manuscripts. Dr. Yirga's medical review:
  // APPROVED again on 2026-12-14 for the final versions (src/data/medical-review.ts GUIDE_REVIEWS). Both released by
  // the owner 2026-12-16: the women's final PDF, and the men's as v3.
  {
    slug: 'mens-hormone-therapy',
    title: 'Men’s Hormone Therapy',
    subtitle: 'Understanding low testosterone, treatment options, and what quality care should include.',
    cover: '/images/ebooks/mens-hormone-therapy-cover.webp',
    program: 'mens-hormone-therapy',
    source: 'ebook_mens_hormone',
    pages: 22,
    // v3 (2026-12-16: v2 with the back-page review date December 14, 2026, Dr. Yirga's approval), published with
    // scripts/publish-ebook.py and released the same day (owner).
    pdf: '/ebooks/mens-hormone-therapy.pdf',
    inside: [
      'Low testosterone: more than a number',
      'Your lab results tell an important part of the story',
      'Testosterone cypionate, testosterone cream and hCG',
      'Planning to have children? This conversation matters',
    ],
  },
  {
    slug: 'womens-hormone-therapy',
    title: 'Women’s Hormone Therapy',
    subtitle: 'Understanding perimenopause, menopause, and today’s treatment options.',
    cover: '/images/ebooks/womens-hormone-therapy-cover.webp',
    program: 'womens-hormone-therapy',
    source: 'ebook_womens_hormone',
    pages: 21,
    // Final (owner, 2026-12-16), published with scripts/publish-ebook.py. Same words as the reviewed v3; its buttons are
    // made clickable by scripts/data/ebook-overlays/womens-hormone-therapy.json.
    pdf: '/ebooks/womens-hormone-therapy.pdf',
    inside: [
      'Perimenopause, menopause and postmenopause',
      'Do you need hormone testing to diagnose menopause?',
      'Estradiol patches, progesterone and vaginal estradiol',
      'Is menopausal hormone therapy safe?',
    ],
  },
  {
    slug: 'peptides',
    title: 'Peptides',
    subtitle: 'Understanding the science, potential benefits and importance of quality care.',
    cover: '/images/ebooks/peptides-cover.webp',
    program: 'peptides',
    source: 'ebook_peptides',
    pages: 24,
    // Final (owner, 2026-12-16), published with scripts/publish-ebook.py. Its pages are pictures, so their words come
    // from scripts/data/ebook-overlays/peptides.json. Dr. Yirga approved it 2026-12-14.
    pdf: '/ebooks/peptides.pdf',
    shareImage: {
      path: '/images/og/peptides-guide-share.jpg',
      width: 1200,
      height: 630,
      alt: 'Cover of the free eBook The Smart Patient’s Guide to Peptides: a smiling couple hiking in the mountains.',
    },
    inside: [
      'What exactly are peptides?',
      'Understanding the different types of peptides',
      'FDA approval, compounding and research',
      'Safety, side effects and monitoring',
    ],
  },
];

/** Published guides: every built guide except those held back above. */
export const EBOOKS: readonly Ebook[] = ALL_EBOOKS.filter((book) => !HELD_EBOOKS.has(book.slug));

/** The guides for one program (Healthy Aging has two). */
export function ebooksFor(program: ProgramSlug): Ebook[] {
  return EBOOKS.filter((book) => book.program === program);
}

/** Learning Center category slug → program, for the article rail. */
const CATEGORY_PROGRAM: Readonly<Record<string, ProgramSlug>> = {
  'weight-management': 'weight-loss',
  'sexual-wellness': 'sexual-wellness',
  'hair-restoration': 'hair-restoration',
  'peptides-wellness': 'healthy-aging',
};

export function ebooksForCategory(categorySlug: string): Ebook[] {
  const program = CATEGORY_PROGRAM[categorySlug];
  return program ? ebooksFor(program) : [];
}
