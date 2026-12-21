/**
 * Guide delivery: after a free-guide request is stored, tell the Votel automation
 * "WellPeps Guide Delivery (Supabase Webhook)" to email the guide. That workflow matches or creates
 * the contact on the email, emails the guide within about 30 seconds, and builds the download link
 * as https://go.wellpeps.com/c/<guide>-guide. This file only sends the request. The workflow itself
 * lives in Votel and is not changed from here.
 *
 * The contract is exact: POST, JSON, exactly { email, guide, opt_in, timestamp }. Nothing else goes in
 * the body. timestamp (added 2026-12-20 at the owner's request) is when the request was submitted,
 * ISO 8601 in UTC, for example "2026-12-20T18:04:05.123Z".
 *
 * The webhook URL is a server-side secret (WELLPEPS_GUIDE_WEBHOOK_URL, a Supabase function secret).
 * It is never in the site's code or bundles. The browser only ever talks to notify-signup.
 *
 * Kept free of Deno APIs so the site's test suite can run it (wellpeps-site/src/lib/notify-signup.test.ts).
 */
import type { SignupRow } from './validate.ts';

/**
 * Sign-up source → the guide's slug on the site (the `slug` in wellpeps-site/src/data/ebooks.ts, which is
 * also its /smart-patient-guides/<slug> address). The site's slugs are used unchanged, so no page is renamed.
 * A test checks that this matches ebooks.ts.
 */
export const GUIDE_SLUGS: Readonly<Record<string, string>> = {
  ebook_glp1: 'glp-1-weight-loss',
  ebook_sexual_wellness: 'sexual-wellness',
  ebook_hair_restoration: 'hair-restoration',
  ebook_healthy_aging: 'healthy-aging-vitality',
  ebook_nad: 'nad-therapy',
  ebook_modern_healthcare: 'modern-healthcare',
  ebook_mens_hormone: 'mens-hormone-therapy',
  ebook_womens_hormone: 'womens-hormone-therapy',
  ebook_peptides: 'peptides',
};

export interface GuideDeliveryBody {
  email: string;
  guide: string;
  opt_in: boolean;
  /** When the request was submitted, ISO 8601 UTC. */
  timestamp: string;
}

/**
 * The webhook body for a stored sign-up, or null when the sign-up is not a guide request.
 * opt_in is the guide form's optional "Email me health and wellness tips…" box (consent_marketing).
 * timestamp is `now`, the moment the function received the request.
 */
export function guideDeliveryBody(row: SignupRow, now: Date): GuideDeliveryBody | null {
  const guide = GUIDE_SLUGS[row.source];
  if (!guide) return null;
  return { email: row.email, guide, opt_in: row.consent_marketing === true, timestamp: now.toISOString() };
}

/** "person@example.com" → "p***@example.com", so a failure log points to the stored row without printing the address. */
export function maskEmail(email: string): string {
  const at = email.indexOf('@');
  return at <= 0 ? '***' : `${email[0]}***${email.slice(at)}`;
}

export type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

export interface DeliveryLog {
  error: (...args: unknown[]) => void;
}

/**
 * POST the body to the webhook. Never throws: a failure is logged and reported as false, and the
 * visitor's response does not depend on it (index.ts runs this after answering). A 2xx means
 * accepted; the response has no body to read.
 */
export async function sendGuideDelivery(
  url: string | undefined,
  body: GuideDeliveryBody,
  opts: { fetch: FetchLike; log: DeliveryLog; timeoutMs?: number },
): Promise<boolean> {
  const where = `guide=${body.guide} opt_in=${body.opt_in} email=${maskEmail(body.email)}`;
  if (!url) {
    opts.log.error('guide delivery skipped: WELLPEPS_GUIDE_WEBHOOK_URL is not set', where);
    return false;
  }
  try {
    const res = await opts.fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: body.email, guide: body.guide, opt_in: body.opt_in, timestamp: body.timestamp }),
      signal: AbortSignal.timeout(opts.timeoutMs ?? 10_000),
    });
    if (res.ok) return true;
    opts.log.error('guide delivery failed: webhook answered', res.status, where);
    return false;
  } catch (err) {
    opts.log.error('guide delivery failed: webhook unreachable', err instanceof Error ? err.name : String(err), where);
    return false;
  }
}
