/**
 * schema.org structured data (JSON-LD) for search engines and AI retrieval. Each builder returns a plain
 * object; BaseLayout puts them in one @graph per page.
 *
 * Compliance limits, on purpose:
 *  - WellPeps is typed as an Organization, never a MedicalBusiness, Physician or Pharmacy: it is not a
 *    medical practice or a pharmacy (site footer, Terms).
 *  - Treatments are Offers of a Service with the page's own monthly price; no rating, review or outcome
 *    claim is marked up, because none is substantiated.
 *  - Prices come from the data files through catalog.ts, so markup and page cannot disagree.
 */
import { CONTACT, CONTACT_ADDRESS, FACEBOOK, INSTAGRAM, LEGITSCRIPT, LINKEDIN, TIKTOK, YOUTUBE } from '../../config';
import { npiRegistryUrl, reviewerPath, type ArticleReview, type MedicalReviewer } from '../../data/medical-review';
import { toPrice, type Faq, type ProgramEntry } from './catalog';
import { SHARE_IMAGE, SITE_NAME, SITE_URL, absoluteUrl, canonicalUrl } from './site';

export type JsonLd = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

/** "30 N Gould St., Suite R, Sheridan, WY 82801" -> PostalAddress, or undefined if it does not parse. */
export function postalAddress(address: string): JsonLd | undefined {
  const m = address.trim().match(/^(.+),\s*([^,]+),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/);
  if (!m) return undefined;
  return { '@type': 'PostalAddress', streetAddress: m[1], addressLocality: m[2], addressRegion: m[3], postalCode: m[4], addressCountry: 'US' };
}

export function organization(): JsonLd {
  const address = postalAddress(CONTACT_ADDRESS);
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: 'WellPeps.com',
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: absoluteUrl('/images/logo-wordmark-v3.png'), width: 980, height: 228 },
    description:
      'WellPeps is a U.S. telehealth wellness company offering provider-guided care for weight management, hair restoration, ' +
      'sexual wellness, healthy aging, peptide therapy and hormone therapy. Care is provided by independent licensed clinicians, and prescriptions are filled ' +
      'by state-licensed pharmacies. WellPeps is not a medical practice or a pharmacy.',
    email: CONTACT.email,
    telephone: CONTACT.phoneHref.replace(/^tel:/, ''),
    ...(address ? { address } : {}),
    areaServed: { '@type': 'Country', name: 'United States' },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT.email,
      telephone: CONTACT.phoneHref.replace(/^tel:/, ''),
      areaServed: 'US',
      availableLanguage: 'English',
    },
    // Brand-entity profiles search engines cross-reference. Owner rule
    // (2026-10-29): do not add the /websites/wellpeps.com/ listing URL.
    // YouTube approved and linked (Dana, 2026-11-05). Instagram and TikTok
    // (both wellpepshealth), Facebook (wellpeps) and LinkedIn added at the owner's request (2026-11-29).
    // @wellpepslab is a third party, never ours. GitHub org is not a brand surface.
    sameAs: [LEGITSCRIPT.verifyUrl, YOUTUBE.url, INSTAGRAM.url, TIKTOK.url, FACEBOOK.url, LINKEDIN.url],
  };
}

export function website(): JsonLd {
  return { '@type': 'WebSite', '@id': SITE_ID, url: `${SITE_URL}/`, name: SITE_NAME, inLanguage: 'en-US', publisher: { '@id': ORG_ID } };
}

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  /** Article pages are BlogPosting; everything else is a WebPage. */
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'FAQPage' | 'ProfilePage';
  /** A physician's medical review of the page's content: adds reviewedBy and lastReviewed. */
  review?: ArticleReview;
  /** The @id of the page's main subject (a ProfilePage's Person). */
  mainEntity?: string;
  /** Last change to the page, YYYY-MM-DD; the page shows the same date. */
  dateModified?: string;
}

export function webPage({ path, title, description, type = 'WebPage', review, mainEntity, dateModified }: PageMeta): JsonLd {
  const url = canonicalUrl(path);
  return {
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: 'en-US',
    isPartOf: { '@id': SITE_ID },
    publisher: { '@id': ORG_ID },
    primaryImageOfPage: { '@type': 'ImageObject', url: absoluteUrl(SHARE_IMAGE.path) },
    // reviewedBy / lastReviewed are WebPage properties: the page shows the same reviewer and date.
    ...(review ? { reviewedBy: { '@id': reviewerId(review.reviewer) }, lastReviewed: review.reviewedOn } : {}),
    ...(mainEntity ? { mainEntity: { '@id': mainEntity } } : {}),
    ...(dateModified ? { dateModified } : {}),
  };
}

export const reviewerId = (r: MedicalReviewer): string => `${canonicalUrl(reviewerPath(r))}#person`;

/**
 * A medical reviewer as a Person. Only facts the profile page shows; sameAs points at the public CMS NPI
 * Registry record so search and AI tools can confirm the credential from an outside source.
 */
export function reviewerPerson(r: MedicalReviewer): JsonLd {
  return {
    '@type': 'Person',
    '@id': reviewerId(r),
    name: `${r.givenName} ${r.familyName}`,
    givenName: r.givenName,
    familyName: r.familyName,
    honorificSuffix: r.credential,
    url: canonicalUrl(reviewerPath(r)),
    jobTitle: 'Physician',
    knowsAbout: r.specialty,
    hasCredential: { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: r.credentialName },
    identifier: { '@type': 'PropertyValue', propertyID: 'NPI', value: r.npi },
    sameAs: [npiRegistryUrl(r)],
  };
}

export interface Crumb {
  name: string;
  path: string;
}

/** Home is always the first step; pass the steps after it. */
export function breadcrumbs(steps: readonly Crumb[]): JsonLd {
  const all = [{ name: 'Home', path: '/' }, ...steps];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: canonicalUrl(c.path) })),
  };
}

export function faqPage(faqs: readonly Faq[], path: string): JsonLd | undefined {
  if (!faqs.length) return undefined;
  return {
    '@type': 'FAQPage',
    '@id': `${canonicalUrl(path)}#faq`,
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

/**
 * A program as a Service with one Offer per treatment at its monthly price. A program that is still
 * "coming soon" is described without offers.
 */
export function programService(program: ProgramEntry): JsonLd {
  const url = canonicalUrl(program.path);
  const offers = program.live
    ? program.treatments
        .filter((t) => t.monthlyPrice !== undefined)
        .map((t) => ({
          '@type': 'Offer',
          name: `${t.name} (${t.form})`,
          url,
          price: t.monthlyPrice!.toFixed(2),
          priceCurrency: 'USD',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: t.monthlyPrice!.toFixed(2),
            priceCurrency: 'USD',
            unitText: 'month',
            billingDuration: 'P1M',
          },
          eligibleRegion: { '@type': 'Country', name: 'US' },
          ...(t.availability ? { description: `Prescription required. ${t.availability}` } : { description: 'Prescription required.' }),
          itemOffered: { '@type': 'Service', name: t.name },
        }))
    : [];
  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: `${program.name} by WellPeps`,
    serviceType: program.name,
    description: program.summary,
    url,
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: 'United States' },
    ...(offers.length ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: `${program.name} treatments`, itemListElement: offers } } : {}),
  };
}

/** What productService needs from a product page (src/lib/products.ts ProductPage). */
export interface ProductOfferSource {
  path: string;
  title: string;
  form: string;
  description: string;
  programName: string;
  programPath: string;
  availability?: string;
  plans: readonly { label: string; price?: string; priceUnit: string; isLive: boolean }[];
}

/** "/month" -> P1M, "/3 months" -> P3M (ISO 8601), or undefined for a unit that is not a number of months. */
export function billingDuration(priceUnit: string): string | undefined {
  const m = priceUnit.trim().match(/^\/(?:(\d+)\s+)?months?$/);
  return m ? `P${m[1] ?? 1}M` : undefined;
}

/**
 * One product page as a Service with an Offer per plan that can be bought today, at the price the page
 * shows. A "Coming soon" product is described without offers.
 */
export function productService(page: ProductOfferSource): JsonLd {
  const url = canonicalUrl(page.path);
  const offers = page.plans
    .filter((p) => p.isLive && toPrice(p.price) !== undefined)
    .map((p) => {
      const price = toPrice(p.price)!.toFixed(2);
      const duration = billingDuration(p.priceUnit);
      return {
        '@type': 'Offer',
        name: page.plans.length > 1 ? `${page.title} (${p.label})` : `${page.title} (${page.form})`,
        url,
        price,
        priceCurrency: 'USD',
        ...(duration
          ? { priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'USD', unitText: p.priceUnit.replace(/^\//, ''), billingDuration: duration } }
          : {}),
        eligibleRegion: { '@type': 'Country', name: 'US' },
        description: page.availability ? `Prescription required. ${page.availability}` : 'Prescription required.',
      };
    });
  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: page.title,
    serviceType: page.programName,
    description: page.description,
    url,
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: 'United States' },
    isRelatedTo: { '@id': `${canonicalUrl(page.programPath)}#service` },
    ...(offers.length ? { offers } : {}),
  };
}

export interface ArticleMeta {
  path: string;
  headline: string;
  description: string;
  section?: string;
  published?: string | null;
  /** Last change; dateModified falls back to `published`. */
  updated?: string | null;
  readingMinutes?: number;
  /** The article's cover photo (a path under public/); the site-wide share image when absent. */
  image?: string;
}

export function article({ path, headline, description, section, published, updated, readingMinutes, image }: ArticleMeta): JsonLd {
  const url = canonicalUrl(path);
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    url,
    headline: headline.slice(0, 110),
    description,
    inLanguage: 'en-US',
    image: absoluteUrl(image ?? SHARE_IMAGE.path),
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    ...(section ? { articleSection: section } : {}),
    // The page shows this date as "Updated"; dateModified matches it so search and AI tools read the same date.
    ...(published ? { datePublished: published, dateModified: updated && updated > published ? updated : published } : {}),
    ...(readingMinutes ? { timeRequired: `PT${readingMinutes}M` } : {}),
  };
}

/** A Smart Patient Guide (the free eBook) on its landing page. No dates: the page's visible stamp is the sitemap's source. */
export function guideBook({ slug, title, subtitle, cover, pages }: { slug: string; title: string; subtitle: string; cover: string; pages: number }): JsonLd {
  const url = canonicalUrl(`/smart-patient-guides/${slug}/`);
  return {
    '@type': 'Book',
    '@id': `${url}#guide`,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    url,
    name: `The Smart Patient’s Guide to ${title}`,
    alternativeHeadline: subtitle,
    bookFormat: 'https://schema.org/EBook',
    inLanguage: 'en-US',
    image: absoluteUrl(cover),
    numberOfPages: pages,
    isAccessibleForFree: true,
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
  };
}

/** One JSON-LD document for a page. `<` is escaped so no string inside can close the script element. */
export function serializeGraph(nodes: readonly (JsonLd | undefined)[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) }).replace(/</g, '\\u003c');
}
