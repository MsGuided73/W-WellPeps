/**
 * Which treatment pages each Learning Center article links to (SEO audit 2026-11-29: no article linked to a
 * treatment page, and Google had indexed none of the 31).
 *
 * Each article lists its treatment pages in a "Treatments discussed" line after the text. Where the article
 * names a treatment in its own words, `mention` is that wording, and its first use becomes a link too
 * (src/lib/article-links.ts). The article text is never edited.
 *
 * The two GLP-1 articles have no `mention`: they discuss semaglutide and tirzepatide in general, and the
 * pages here are the compounded products, so the drug names in the text are left unlinked.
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

const GLP1_PAGES: readonly ArticleTreatment[] = [
  { path: '/weight-loss/compounded-semaglutide/' },
  { path: '/weight-loss/compounded-tirzepatide/' },
  { path: '/weight-loss/oral-semaglutide/' },
  { path: '/weight-loss/oral-tirzepatide/' },
];

export const ARTICLE_TREATMENTS: Readonly<Record<string, readonly ArticleTreatment[]>> = {
  'what-are-peptides': [
    { path: '/peptides/bpc-157/' },
    { path: '/peptides/tb-500/' },
    { path: '/peptides/kpv/' },
    { path: '/peptides/mots-c/' },
    { path: '/peptides/semax/' },
    { path: '/peptides/epitalon/' },
  ],
  'semaglutide-vs-tirzepatide': GLP1_PAGES,
  'oral-vs-injectable-glp1-medications': GLP1_PAGES,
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
    { path: '/sexual-wellness/tadalafil-daily/' },
    { path: '/sexual-wellness/tadalafil-as-needed/' },
    { path: '/sexual-wellness/sildenafil-as-needed/' },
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
