/** Wellness program cards (Section 4). Order matches the MASTER Guide; Peptide Therapy added last (2026-12-15).
 *  Desktop revision 2026-12-15: each card shows one of the program's own product images (not a lifestyle photo)
 *  and its starting price. */
import { HAIR_COMING_SOON } from '../config';

export interface Program {
  slug: string;
  title: string;
  tagline: string;      // italic serif accent line
  blurb: string;
  image: string;
  imageAlt: string;
  status: 'live' | 'coming-soon';
  href: string;         // sub-page for the program (waitlist page when coming soon)
  /** Program pages whose lowest product price is the card's "From $N/mo" (see lib/seo/catalog). */
  pricePaths: string[];
  /** 'contain' for a cut-out product shot that must show whole; photos fill the frame (default). */
  imageFit?: 'cover' | 'contain';
}

export const programs: Program[] = [
  {
    slug: 'weight-management',
    title: 'Weight Management',
    tagline: 'Feel Your Best',
    blurb: 'Personalized medical weight management designed to help you achieve sustainable, lasting results.',
    image: '/images/weight/product-tirzepatide-compounded.webp',
    imageAlt: 'An amber vial labeled Tirzepatide, Compounded, Rx Only',
    status: 'live',
    href: '/weight-loss',
    pricePaths: ['/weight-loss/'],
  },
  {
    slug: 'hair-restoration',
    title: 'Hair Restoration',
    tagline: 'Rediscover Your Confidence',
    blurb: 'Provider-guided treatments to help regrow hair and restore natural confidence.',
    image: '/images/hair/product-combo.webp',
    imageAlt: 'Hair restoration treatments: finasteride and minoxidil',
    // Derived from the one launch switch so this card, the program page band,
    // and the product-card ribbons all flip together. Renders exactly like the
    // Hormone Optimization card while true.
    status: HAIR_COMING_SOON ? 'coming-soon' : 'live',
    // Points at the notify band rather than the top of the page, so the card's
    // "Notify Me" CTA lands on the form it promises.
    href: HAIR_COMING_SOON ? '/hair-restoration#hair-notify' : '/hair-restoration',
    pricePaths: ['/hair-restoration/'],
  },
  {
    slug: 'sexual-wellness',
    title: 'Sexual Wellness',
    tagline: 'Reconnect',
    blurb: 'Personalized solutions to improve performance, confidence, and intimacy.',
    image: '/images/sexual/product-tadalafil-daily.webp',
    imageAlt: 'A bottle of compounded daily tadalafil',
    status: 'live',
    href: '/sexual-wellness',
    pricePaths: ['/sexual-wellness/'],
  },
  {
    slug: 'wellness-longevity',
    title: 'Healthy Aging & Vitality',
    tagline: 'Thrive',
    blurb: 'Optimize your health, boost energy, and support long-term vitality.',
    image: '/images/peptide/vial-glutathione-v2.webp',
    imageAlt: 'An amber vial labeled Glutathione, Compounded, Rx Only',
    imageFit: 'contain',
    status: 'live',
    href: '/healthy-aging',
    pricePaths: ['/healthy-aging/'],
  },
  {
    slug: 'hormone-optimization',
    title: 'Hormone Optimization',
    tagline: 'Provider-Guided Care',
    blurb: 'Provider-guided testosterone therapy for men and menopause hormone therapy for women.',
    image: '/images/hormone/men-product-testosterone-cypionate.webp',
    imageAlt: 'A vial of Testosterone Cypionate',
    // Available since 2026-11-10; the hub page links to the men's and women's program pages.
    status: 'live',
    href: '/hormone-optimization/',
    pricePaths: ['/mens-hormone-therapy/', '/womens-hormone-therapy/'],
  },
  {
    slug: 'peptide-therapy',
    title: 'Peptide Therapy',
    tagline: 'Provider-Guided Care',
    // The Peptide Therapy page's own hero lead (softened for compliance, 2026-11-19), not new copy.
    blurb: 'Learn about the science of peptides and the areas researchers are studying, from weight management and metabolic health to recovery, cognitive function, and healthy aging.',
    image: '/images/peptide/vial-sermorelin.webp',
    imageAlt: 'An amber vial labeled Sermorelin, Rx Only',
    imageFit: 'contain',
    status: 'live',
    href: '/peptides/',
    pricePaths: ['/peptides/'],
  },
];
