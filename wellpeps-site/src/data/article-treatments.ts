/**
 * Which treatment pages each Learning Center article links to (SEO audit 2026-11-29: no article linked to a
 * treatment page, and Google had indexed none of the 31).
 *
 * Each article lists its treatment pages in a "Treatments discussed" line after the text. Where the article
 * names a treatment in its own words, `mention` is that wording, and its first use becomes a link too
 * (src/lib/article-links.ts). The link is added when the page is built, not stored in the article text.
 *
 * Dr. Yirga approved these links on 2026-11-30, including the drug names in the two GLP-1 articles, and
 * sentences naming the treatments were added that day to What Are Peptides, Oral vs. Injectable GLP-1 and
 * Daily vs. On-Demand ED Medication (scripts/data/articles.json and Supabase).
 *
 * article-treatments.test.ts checks every slug, page and mention, so a typo fails the tests.
 */
import { PRODUCT_PAGES, type ProductPage } from '../lib/products';
import type { MentionLink } from '../lib/article-links';

export interface ArticleTreatment {
  /** A product page path: /healthy-aging/sermorelin/ */
  path: string;
  /** The article's own wording for this treatment, linked at its first use. */
  mention?: string;
}

export const ARTICLE_TREATMENTS: Readonly<Record<string, readonly ArticleTreatment[]>> = {
  // PEPTIDES PAUSED 2026-12-29: uncomment this block to bring it back.
  // 'what-are-peptides': [
  //   { path: '/peptides/bpc-157/', mention: 'BPC-157' },
  //   { path: '/peptides/tb-500/', mention: 'TB-500' },
  //   { path: '/peptides/kpv/', mention: 'KPV' },
  //   { path: '/peptides/mots-c/', mention: 'MOTS-c' },
  //   { path: '/peptides/semax/', mention: 'Semax' },
  //   { path: '/peptides/epitalon/', mention: 'Epitalon' },
  // ],
  'semaglutide-vs-tirzepatide': [
    { path: '/weight-loss/compounded-semaglutide/', mention: 'semaglutide' },
    { path: '/weight-loss/compounded-tirzepatide/', mention: 'tirzepatide' },
    { path: '/weight-loss/oral-semaglutide/' },
    { path: '/weight-loss/oral-tirzepatide/' },
  ],
  'oral-vs-injectable-glp1-medications': [
    { path: '/weight-loss/compounded-semaglutide/', mention: 'Compounded semaglutide' },
    { path: '/weight-loss/compounded-tirzepatide/', mention: 'compounded tirzepatide' },
    { path: '/weight-loss/oral-semaglutide/', mention: 'Oral semaglutide' },
    { path: '/weight-loss/oral-tirzepatide/', mention: 'oral tirzepatide' },
  ],
  'sermorelin-explained': [{ path: '/healthy-aging/sermorelin/', mention: 'Sermorelin' }],
  'nad-explained': [
    { path: '/healthy-aging/nad-injection/', mention: 'NAD+' },
    { path: '/healthy-aging/nad-nasal-spray/' },
  ],
  'glutathione-explained': [{ path: '/healthy-aging/glutathione/', mention: 'Glutathione' }],
  'mic-b12-explained': [
    { path: '/healthy-aging/mic-b12/', mention: 'MIC + B12' },
    { path: '/healthy-aging/lipo-c/' },
  ],
  'sildenafil-vs-tadalafil': [
    { path: '/sexual-wellness/sildenafil-as-needed/', mention: 'sildenafil' },
    { path: '/sexual-wellness/tadalafil-as-needed/', mention: 'tadalafil' },
    { path: '/sexual-wellness/tadalafil-daily/' },
  ],
  'daily-vs-on-demand-ed-medication': [
    { path: '/sexual-wellness/tadalafil-daily/', mention: 'Daily tadalafil' },
    { path: '/sexual-wellness/tadalafil-as-needed/', mention: 'tadalafil' },
    { path: '/sexual-wellness/sildenafil-as-needed/', mention: 'Sildenafil' },
  ],
  'finasteride-explained': [
    { path: '/hair-restoration/oral-finasteride/', mention: 'finasteride' },
    { path: '/hair-restoration/topical-minoxidil-finasteride/' },
    { path: '/hair-restoration/topical-finasteride-minoxidil-tretinoin/' },
    { path: '/hair-restoration/oral-minoxidil/' },
    { path: '/hair-restoration/topical-minoxidil/' },
  ],
  'oral-vs-topical-minoxidil': [
    { path: '/hair-restoration/oral-minoxidil/', mention: 'oral minoxidil' },
    { path: '/hair-restoration/topical-minoxidil/', mention: 'topical minoxidil' },
    { path: '/hair-restoration/topical-minoxidil-finasteride/' },
    { path: '/hair-restoration/topical-finasteride-minoxidil-tretinoin/' },
    { path: '/hair-restoration/oral-finasteride/' },
  ],
};

const pageAt = (path: string): ProductPage | undefined => PRODUCT_PAGES.find((p) => p.path === path);

/** An article's treatments that are open for orders. A page that still reads "Coming soon" is left out. */
function openTreatments(slug: string): { treatment: ArticleTreatment; page: ProductPage }[] {
  return (ARTICLE_TREATMENTS[slug] ?? [])
    .map((treatment) => ({ treatment, page: pageAt(treatment.path) }))
    .filter((t): t is { treatment: ArticleTreatment; page: ProductPage } => t.page !== undefined && !t.page.isComingSoon);
}

/** The treatment pages listed after an article's text, in the order given above. */
export function treatmentPagesForArticle(slug: string): ProductPage[] {
  return openTreatments(slug).map((t) => t.page);
}

/** The wordings in an article's text to link, each to its treatment page. */
export function mentionLinksForArticle(slug: string): MentionLink[] {
  return openTreatments(slug).flatMap(({ treatment, page }) => (treatment.mention ? [{ phrase: treatment.mention, href: page.path }] : []));
}
