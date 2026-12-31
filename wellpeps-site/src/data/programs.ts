/** Wellness program cards (Section 4). Order matches the MASTER Guide; Peptide Therapy added last (2026-12-15).
 *  Each card shows a lifestyle photo with the program's own products, cut out, at its bottom right, placed as on
 *  the Healthy Aging product cards (owner and Derek, 2026-12-15), and its starting price. */
import { HAIR_COMING_SOON } from '../config';
import { PROGRAM_TREATMENTS_HREF } from '../lib/cta';

/** The product cut-out over the photo. Sizes are px at full card width and scale down with the card. */
export interface ProgramProduct {
  image: string;
  alt: string;
  width: number;
  height: number;
  /** How far the image hangs below the photo. A wide group hangs less, so it never covers the card title. */
  hang: number;
  /** Room the title and tagline leave on the right for a product that hangs beside them. */
  clear: number;
}

export interface Program {
  slug: string;
  title: string;
  tagline: string;      // italic serif accent line
  blurb: string;
  photo: string;
  photoAlt: string;
  product: ProgramProduct;
  status: 'live' | 'coming-soon';
  href: string;         // the treatment cards on the program's page (its notify form when coming soon)
  /** Program pages whose lowest product price is the card's "From $N/mo" (see lib/seo/catalog). */
  pricePaths: string[];
  /** Link wording, when it is not "Explore Program". */
  cta?: string;
  /** Extra links inside the card, for a program with more than one page. */
  links?: { label: string; href: string }[];
}

/** Every treatment by name, grouped by program: the Treatments section of the Learning Center page. */
export const ALL_PRODUCTS_HREF = '/wellness-learning-center/#lc-treatments-h';

export const programs: Program[] = [
  {
    slug: 'weight-management',
    title: 'Weight Management',
    tagline: 'Feel Your Best',
    blurb: 'Personalized medical weight management designed to help you achieve sustainable, lasting results.',
    photo: '/images/program-weight.webp',
    photoAlt: 'Woman running along the beach at sunrise',
    product: { image: '/images/weight/product-semaglutide-compounded-cutout.webp', alt: 'An amber vial labeled Semaglutide, Compounded, Rx Only', width: 91, height: 186, hang: 99, clear: 88 },
    status: 'live',
    href: PROGRAM_TREATMENTS_HREF['weight-loss'],
    pricePaths: ['/weight-loss/'],
  },
  {
    slug: 'hair-restoration',
    title: 'Hair Restoration',
    tagline: 'Rediscover Your Confidence',
    blurb: 'Provider-guided treatments to help regrow hair and restore natural confidence.',
    photo: '/images/program-hair.webp',
    photoAlt: 'A smiling man in a white T-shirt outdoors on a sunny day',
    product: { image: '/images/hair/product-combo-cutout.webp', alt: 'Hair restoration treatments: finasteride and minoxidil', width: 182, height: 150, hang: 25, clear: 0 },
    // Derived from the one launch switch so this card, the program page band,
    // and the product-card ribbons all flip together. Renders exactly like the
    // Hormone Optimization card while true.
    status: HAIR_COMING_SOON ? 'coming-soon' : 'live',
    // Points at the notify band rather than the top of the page, so the card's
    // "Notify Me" CTA lands on the form it promises.
    href: HAIR_COMING_SOON ? '/hair-restoration#hair-notify' : PROGRAM_TREATMENTS_HREF['hair-restoration'],
    pricePaths: ['/hair-restoration/'],
  },
  {
    slug: 'sexual-wellness',
    title: 'Sexual Wellness',
    tagline: 'Reconnect',
    blurb: 'Personalized solutions to improve performance, confidence, and intimacy.',
    photo: '/images/sexual/program-couple.webp',
    photoAlt: 'A couple embracing tenderly at home in the evening',
    product: { image: '/images/sexual/product-tadalafil-daily-cutout.webp', alt: 'A bottle of compounded daily tadalafil', width: 132, height: 154, hang: 86, clear: 130 },
    status: 'live',
    href: PROGRAM_TREATMENTS_HREF['sexual-wellness'],
    pricePaths: ['/sexual-wellness/'],
  },
  {
    slug: 'wellness-longevity',
    title: 'Healthy Aging & Vitality',
    tagline: 'Thrive',
    blurb: 'Optimize your health, boost energy, and support long-term vitality.',
    // Glutathione, NAD+ and Sermorelin vials; every label says "Compounded" (owner, 2026-12-15).
    photo: '/images/program-longevity.webp',
    photoAlt: 'Woman hiking near a mountain lake',
    product: { image: '/images/peptide/program-healthy-aging-trio-v2.webp', alt: 'Three amber vials labeled Glutathione, NAD+ and Sermorelin, each marked Compounded, Rx Only', width: 213, height: 160, hang: 26, clear: 0 },
    status: 'live',
    href: PROGRAM_TREATMENTS_HREF['healthy-aging'],
    pricePaths: ['/healthy-aging/'],
  },
  {
    slug: 'hormone-optimization',
    title: 'Hormone Optimization',
    tagline: 'Provider-Guided Care',
    blurb: 'Provider-guided testosterone therapy for men and menopause hormone therapy for women.',
    photo: '/images/hormone/program-couple.webp',
    photoAlt: 'A smiling man and woman side by side on a coastal path',
    product: { image: '/images/hormone/program-testosterone-progesterone.webp', alt: 'A vial labeled Testosterone Cypionate and a bottle labeled Progesterone, both marked Compounded, Rx Only', width: 125, height: 132, hang: 18, clear: 0 },
    // Available since 2026-11-10; the hub page links to the men's and women's program pages.
    status: 'live',
    href: '/hormone-optimization/',
    pricePaths: ['/mens-hormone-therapy/', '/womens-hormone-therapy/'],
    links: [
      { label: 'Men’s Hormone Therapy', href: PROGRAM_TREATMENTS_HREF['mens-hormone-therapy'] },
      { label: 'Women’s Hormone Therapy', href: PROGRAM_TREATMENTS_HREF['womens-hormone-therapy'] },
    ],
  },
  // PEPTIDES PAUSED 2026-12-29: All Products fills the sixth place. Remove it and uncomment the next block to bring Peptide Therapy back.
  {
    slug: 'all-products',
    title: 'All Products',
    tagline: 'See Every Treatment',
    blurb: 'Browse every treatment by program. Each is prescribed only if a licensed clinician finds it appropriate for you.',
    photo: '/images/hero-couple-coast.webp',
    photoAlt: 'A smiling couple walking arm in arm on a coastal path',
    product: { image: '/images/program-all-products-v2.webp', alt: 'A bottle of compounded daily tadalafil, a vial of compounded semaglutide, and minoxidil and finasteride hair treatments', width: 190, height: 106, hang: 25, clear: 0 },
    status: 'live',
    href: ALL_PRODUCTS_HREF,
    pricePaths: [],
    cta: 'View All Products',
  },
  // {
  //   slug: 'peptide-therapy',
  //   title: 'Peptide Therapy',
  //   tagline: 'Provider-Guided Care',
  //   // The Peptide Therapy page's own hero lead (softened for compliance, 2026-11-19), not new copy.
  //   blurb: 'Learn about the science of peptides and the areas researchers are studying, from weight management and metabolic health to recovery, cognitive function, and healthy aging.',
  //   photo: '/images/peptide/photo-sermorelin.webp',
  //   photoAlt: 'A man pausing during a mountain hike at sunrise',
  //   product: { image: '/images/peptide/vial-sermorelin-compounded.webp', alt: 'An amber vial labeled Sermorelin, Compounded, Rx Only', width: 92, height: 186, hang: 99, clear: 88 },
  //   status: 'live',
  //   href: '/peptides/',
  //   pricePaths: ['/peptides/'],
  // },
];
