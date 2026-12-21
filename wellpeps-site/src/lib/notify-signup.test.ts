import { describe, expect, test, vi } from 'vitest';
import { NO_TOPIC_SOURCES, REQUESTED_SOURCES, SOURCES, parseSignup } from '../../../supabase/functions/notify-signup/validate';
import { GUIDE_SLUGS, guideDeliveryBody, maskEmail, sendGuideDelivery } from '../../../supabase/functions/notify-signup/guide-delivery';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const now = new Date('2026-10-01T12:00:00Z');
const strict = { requireConsent: true, now };

describe('parseSignup (the updated notify-signup function)', () => {
  test('a health-topic signup with consent is accepted and records what was ticked', () => {
    const r = parseSignup({ email: ' Person@Example.com ', source: 'ebook_glp1', consent_collect: true, consent_marketing: true, consent_text_version: 'chd-form-v0.1-draft' }, strict);
    expect(r).toEqual({
      ok: true,
      row: { email: 'person@example.com', source: 'ebook_glp1', consent_collect: true, consent_marketing: true, consent_text_version: 'chd-form-v0.1-draft', consented_at: now.toISOString() },
    });
  });

  test('the optional consent is false unless it was given, and meaningless without the required one', () => {
    const only = parseSignup({ email: 'a@b.co', source: 'waitlist', consent_collect: true }, strict);
    expect(only.ok && only.row.consent_marketing).toBe(false);
    const wrong = parseSignup({ email: 'a@b.co', source: 'waitlist', consent_marketing: true }, { requireConsent: false, now });
    expect(wrong.ok && wrong.row.consent_marketing).toBeUndefined();
  });

  test('a free-guide request needs no collection consent and records only the optional choice (ATT-038)', () => {
    expect(REQUESTED_SOURCES).toEqual(['ebook_glp1', 'ebook_sexual_wellness', 'ebook_hair_restoration', 'ebook_healthy_aging', 'ebook_nad', 'ebook_modern_healthcare', 'ebook_mens_hormone', 'ebook_womens_hormone', 'ebook_peptides']);
    expect(parseSignup({ email: 'a@b.co', source: 'ebook_glp1', consent_marketing: true, consent_text_version: 'chd-guide-v1' }, strict)).toEqual({
      ok: true,
      row: { email: 'a@b.co', source: 'ebook_glp1', consent_marketing: true, consent_text_version: 'chd-guide-v1', consented_at: now.toISOString() },
    });
    const no = parseSignup({ email: 'a@b.co', source: 'ebook_nad', consent_marketing: false, consent_text_version: 'chd-guide-v1' }, strict);
    expect(no.ok && no.row.consent_marketing).toBe(false);
    expect(no.ok && 'consent_collect' in no.row).toBe(false);
    // Nothing about consent at all (an old cached page): still sent the guide, nothing recorded.
    expect(parseSignup({ email: 'a@b.co', source: 'ebook_glp1' }, strict)).toEqual({ ok: true, row: { email: 'a@b.co', source: 'ebook_glp1' } });
  });

  test('a waitlist or notice signup without the required consent is refused', () => {
    for (const source of SOURCES.filter((s) => !NO_TOPIC_SOURCES.includes(s) && !REQUESTED_SOURCES.includes(s))) {
      expect(parseSignup({ email: 'a@b.co', source }, strict)).toEqual({ ok: false, error: 'consent_required' });
      expect(parseSignup({ email: 'a@b.co', source, consent_collect: false }, strict)).toEqual({ ok: false, error: 'consent_required' });
      expect(parseSignup({ email: 'a@b.co', source, consent_collect: 'yes' }, strict)).toEqual({ ok: false, error: 'consent_required' });
    }
  });

  test('the footer newsletter names no topic, so it needs no consent box', () => {
    expect(parseSignup({ email: 'a@b.co', source: 'footer_newsletter' }, strict)).toEqual({ ok: true, row: { email: 'a@b.co', source: 'footer_newsletter' } });
  });

  test('during a rollout the requirement can be switched off', () => {
    expect(parseSignup({ email: 'a@b.co', source: 'waitlist' }, { requireConsent: false, now }).ok).toBe(true);
  });

  test('bad input is rejected with the same errors the live function gives', () => {
    expect(parseSignup({ email: 'nope', source: 'waitlist', consent_collect: true }, strict)).toEqual({ ok: false, error: 'invalid_email' });
    expect(parseSignup({ email: 'a@b.co', source: 'made_up', consent_collect: true }, strict)).toEqual({ ok: false, error: 'invalid_source' });
    expect(parseSignup(null, strict)).toEqual({ ok: false, error: 'invalid_email' });
    expect(parseSignup({ email: `${'x'.repeat(250)}@b.co`, source: 'waitlist', consent_collect: true }, strict)).toEqual({ ok: false, error: 'invalid_email' });
  });

  test('a first name is kept (trimmed, capped) only when given', () => {
    const named = parseSignup({ email: 'a@b.co', source: 'waitlist', first_name: `  ${'N'.repeat(300)} `, consent_collect: true }, strict);
    expect(named.ok && named.row.first_name).toHaveLength(100);
    const none = parseSignup({ email: 'a@b.co', source: 'waitlist', first_name: '  ', consent_collect: true }, strict);
    expect(none.ok && 'first_name' in none.row).toBe(false);
  });

  test('an over-long wording version is capped, and a missing one is recorded as unknown', () => {
    const long = parseSignup({ email: 'a@b.co', source: 'waitlist', consent_collect: true, consent_text_version: 'v'.repeat(200) }, strict);
    expect(long.ok && long.row.consent_text_version).toHaveLength(60);
    const missing = parseSignup({ email: 'a@b.co', source: 'waitlist', consent_collect: true }, strict);
    expect(missing.ok && missing.row.consent_text_version).toBe('unknown');
  });
});

describe('the function and the site agree', () => {
  const root = resolve(__dirname, '../../..');

  test('the function accepts exactly the sources the site can send', () => {
    const site = readFileSync(resolve(root, 'wellpeps-site/src/lib/notify.ts'), 'utf8');
    const union = [...site.slice(site.indexOf('export type SignupSource'), site.indexOf('export const NOTIFY_ENDPOINT')).matchAll(/'([a-z_0-9]+)'/g)].map((m) => m[1]);
    expect([...union].sort()).toEqual([...SOURCES].sort());
  });

  test('the migration adds the four columns the function writes', () => {
    const sql = readFileSync(resolve(root, 'supabase/migrations/20261001000000_notify_signups_consent.sql'), 'utf8');
    const added = [...sql.matchAll(/add column if not exists\s+(\w+)/gi)].map((m) => m[1]);
    // Exactly these four: consent evidence only, nothing that identifies a browser (no IP, no user agent).
    expect(added.sort()).toEqual(['consent_collect', 'consent_marketing', 'consent_text_version', 'consented_at']);
  });
});

describe('guide delivery webhook (Votel "WellPeps Guide Delivery (Supabase Webhook)")', () => {
  const root = resolve(__dirname, '../../..');

  test('every guide source maps to the slug the site already uses, and only guide sources do', () => {
    const ebooks = readFileSync(resolve(root, 'wellpeps-site/src/data/ebooks.ts'), 'utf8');
    const pairs = Object.fromEntries(
      [...ebooks.matchAll(/slug: '([a-z0-9-]+)',[\s\S]*?source: '([a-z_0-9]+)'/g)].map((m) => [m[2], m[1]]),
    );
    expect(GUIDE_SLUGS).toEqual(pairs);
    expect(Object.keys(GUIDE_SLUGS).sort()).toEqual([...REQUESTED_SOURCES].sort());
    expect(GUIDE_SLUGS.ebook_peptides).toBe('peptides');
  });

  const ts = now.toISOString();

  test('the body has exactly email, guide, opt_in and timestamp', () => {
    expect(guideDeliveryBody({ email: 'a@b.co', source: 'ebook_peptides', consent_marketing: true }, now)).toEqual({ email: 'a@b.co', guide: 'peptides', opt_in: true, timestamp: ts });
    expect(guideDeliveryBody({ email: 'a@b.co', source: 'ebook_peptides', consent_marketing: false }, now)).toEqual({ email: 'a@b.co', guide: 'peptides', opt_in: false, timestamp: ts });
    expect(guideDeliveryBody({ email: 'a@b.co', source: 'ebook_glp1' }, now)).toEqual({ email: 'a@b.co', guide: 'glp-1-weight-loss', opt_in: false, timestamp: ts });
    expect(ts).toBe('2026-10-01T12:00:00.000Z');
  });

  test('non-guide sign-ups send nothing', () => {
    for (const source of ['footer_newsletter', 'waitlist', 'hair_notify']) {
      expect(guideDeliveryBody({ email: 'a@b.co', source, consent_collect: true, consent_marketing: true }, now)).toBeNull();
    }
  });

  const body = { email: 'person@example.com', guide: 'peptides', opt_in: true, timestamp: '2026-12-20T18:04:05.123Z' };

  test('POSTs JSON with the Accept header and reports a 2xx as accepted', async () => {
    const fetch = vi.fn(async () => new Response(null, { status: 202 }));
    const log = { error: vi.fn() };
    expect(await sendGuideDelivery('https://hook.test/x', body, { fetch, log })).toBe(true);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://hook.test/x');
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json', Accept: 'application/json' });
    expect(Object.keys(JSON.parse(init.body as string))).toEqual(['email', 'guide', 'opt_in', 'timestamp']);
    expect(JSON.parse(init.body as string)).toEqual(body);
    expect(log.error).not.toHaveBeenCalled();
  });

  test('a non-2xx, a network error or a missing URL is logged, never thrown, and never logs the full email', async () => {
    const log = { error: vi.fn() };
    expect(await sendGuideDelivery('https://hook.test/x', body, { fetch: async () => new Response('no', { status: 500 }), log })).toBe(false);
    expect(await sendGuideDelivery('https://hook.test/x', body, { fetch: async () => { throw new TypeError('network'); }, log })).toBe(false);
    expect(await sendGuideDelivery(undefined, body, { fetch: vi.fn(), log })).toBe(false);
    expect(log.error).toHaveBeenCalledTimes(3);
    expect(JSON.stringify(log.error.mock.calls)).not.toContain('person@example.com');
    expect(maskEmail('person@example.com')).toBe('p***@example.com');
  });
});
