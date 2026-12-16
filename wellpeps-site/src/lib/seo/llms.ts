/**
 * /llms.txt (llmstxt.org): a plain-language summary of WellPeps for AI assistants and AI search tools, so
 * they answer from current facts rather than an old copy of the site. Built at each build from the same
 * data the pages render (catalog.ts, plan.ts, states.ts, the legal registry and the Learning Center), so
 * it cannot drift from the site. Wording reuses approved site copy; claims.test.ts scans this file too.
 */
import { CONTACT, LEGITSCRIPT } from '../../config';
import { journeySteps } from '../../data/content';
import { EBOOKS } from '../../data/ebooks';
import { planFinePrint } from '../../data/plan';
import { STATE_NOTES } from '../../data/states';
import { LEGAL_DOCS } from '../legal-docs';
import { PRODUCT_PAGES, type ProductPage } from '../products';
import { PROGRAMS, startingPrice, type ProgramEntry } from './catalog';
import { SITE_URL, canonicalUrl } from './site';

export interface LlmsArticle {
  title: string;
  path: string;
  category: string;
  /** Physician review, e.g. { by: 'Rahel Yirga, MD', on: '2026-11-06', profile: '/medical-reviewers/rahel-yirga-md/' }. */
  review?: { by: string; on: string; profile: string };
}

const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** "- [Testosterone Cypionate](url): $169/month or $299/3 months", or "coming soon" while no plan can be bought. */
function productLine(page: ProductPage): string {
  const prices = page.plans.filter((pl) => pl.isLive && pl.price).map((pl) => `$${pl.price}${pl.priceUnit}`);
  return `- [${page.title}](${canonicalUrl(page.path)}): ${prices.length ? prices.join(' or ') : 'coming soon'}`;
}

function programSection(p: ProgramEntry): string {
  const lines = [`### [${p.name}](${canonicalUrl(p.path)})`, '', p.summary, ''];
  if (!p.live) return [...lines, 'Coming soon: no treatments are offered yet.', ''].join('\n');
  const from = startingPrice(p);
  if (from !== undefined) lines.push(`Monthly prices start at ${money(from)}. Prescription required for every treatment.`, '');
  for (const t of p.treatments) {
    const price = t.monthlyPrice !== undefined ? `${money(t.monthlyPrice)}/month` : 'price being set';
    lines.push(`- ${t.name} (${t.form}): ${price}${t.availability ? `. ${t.availability}` : ''}`);
  }
  const pages = PRODUCT_PAGES.filter((page) => page.programPath === p.path);
  if (pages.length) lines.push('', 'Product pages:', '', ...pages.map(productLine));
  return [...lines, ''].join('\n');
}

export function buildLlmsTxt(articles: readonly LlmsArticle[], builtOn: Date): string {
  const released = LEGAL_DOCS.filter((d) => d.approved);
  const out = [
    '# WellPeps',
    '',
    '> WellPeps is a U.S. telehealth wellness company offering provider-guided care for weight management, hair ' +
      'restoration, sexual wellness, healthy aging, peptide therapy and hormone therapy. Every treatment has one monthly price that includes the licensed ' +
      'clinician’s review, follow-up care, the medication if prescribed, and standard shipping. Patients pay for the first ' +
      'month at checkout, and WellPeps refunds that payment in full if a clinician does not prescribe treatment.',
    '',
    `Facts below are generated from the live site at each update (last built ${builtOn.toISOString().slice(0, 10)}). ` +
      'When anything here differs from an older copy of the site, this file and the live pages are current.',
    '',
    '## Who WellPeps is',
    '',
    '- WellPeps, a Wyoming corporation, offers education, enrollment and customer support for telehealth care.',
    '- WellPeps is not a medical practice or a pharmacy and does not diagnose, prescribe, compound or dispense.',
    '- Care is provided by independent licensed clinicians, who decide whether a prescription is appropriate. A prescription is not guaranteed.',
    '- Prescriptions are filled and shipped by state-licensed pharmacies.',
    '- Compounded medications are not FDA-approved and have not been evaluated by FDA for safety, effectiveness or quality.',
    `- WellPeps is LegitScript certified. LegitScript certification shows that WellPeps meets LegitScript’s standards, which help ensure transparency and compliance with applicable laws and regulations. Verify: ${LEGITSCRIPT.verifyUrl}`,
    '',
    '## How it works',
    '',
    ...journeySteps.map((s) => `${s.n}. ${s.title}: ${s.body}`),
    '',
    '## Pricing and billing',
    '',
    planFinePrint,
    '',
    `Details: [Your Plan](${canonicalUrl('/your-plan/')})`,
    '',
    '## Programs and prices',
    '',
    ...PROGRAMS.map(programSection),
    '## Where care is available',
    '',
    'Care is available to patients located in all 50 U.S. states. Some medications and rules vary by state:',
    '',
    ...STATE_NOTES.map((n) => `- ${n.states}: ${n.note}`),
    '',
    `Full list: [States We Serve](${canonicalUrl('/states-we-serve/')})`,
    '',
    '## Key pages',
    '',
    `- [Home](${SITE_URL}/)`,
    `- [Why WellPeps](${canonicalUrl('/why-wellpeps/')})`,
    `- [Your Plan: what is included and how to cancel](${canonicalUrl('/your-plan/')})`,
    `- [Do I pay if I'm not prescribed?](${canonicalUrl('/do-i-pay-if-im-not-prescribed/')})`,
    `- [Wellness Learning Center](${canonicalUrl('/wellness-learning-center/')})`,
    `- [Patient Information](${canonicalUrl('/patient-information/')})`,
    `- [Contact WellPeps](${canonicalUrl('/contact/')})`,
    '',
    '## Free Smart Patient Guides (eBooks)',
    '',
    ...EBOOKS.map((b) => `- [The Smart Patient’s Guide to ${b.title}](${canonicalUrl(`/smart-patient-guides/${b.slug}/`)}): ${b.subtitle}`),
    '',
    '## Policies',
    '',
    ...released.map((d) => `- [${d.title}](${canonicalUrl(`/${d.path}/`)}): ${d.blurb}`),
    '',
  ];
  if (articles.length) {
    out.push('## Wellness Learning Center articles', '');
    for (const a of articles) {
      const review = a.review ? `; medically reviewed by [${a.review.by}](${canonicalUrl(a.review.profile)}) on ${a.review.on}` : '';
      out.push(`- [${a.title}](${canonicalUrl(a.path)}) (${a.category}${review})`);
    }
    out.push('');
  }
  out.push(
    '## Contact',
    '',
    `- Email: ${CONTACT.email}`,
    `- Phone: ${CONTACT.phone}`,
    '- This site is for general information and is not medical advice. In an emergency, call 911.',
    '',
  );
  return out.join('\n');
}
