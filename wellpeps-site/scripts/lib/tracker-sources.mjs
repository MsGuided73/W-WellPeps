/**
 * The third-party sources the Content-Security-Policy admits for the consent-gated advertising tool,
 * Curve Compliance (src/lib/privacy/trackers/curve.ts). Shared by the nginx policy checks
 * (csp-audit.mjs), the unit tests (src/lib/security-headers.test.ts) and the browser check
 * (security-headers-check.mjs).
 *
 * OWNER DECISION, 2026-11-17: Curve's tag runs IN FULL. Curve is engaged under a signed BAA to
 * de-identify and aggregate what it collects, so the site no longer narrows the tag to three exact
 * URLs (the 2026-11-13 policy). Whatever Curve's dashboard switches on now works in the browser:
 * conversion events, session recording, heatmap screenshots, the cross-site bridge, Curve's own
 * consent manager, the Amazon Ads destination (a sandboxed iframe Curve serves) and Curve's
 * fallback backend host.
 *
 * What did NOT change: the tag still loads only after the visitor says yes to advertising, and on
 * health-topic pages only after the separate second consent (the gate in src/lib/privacy/).
 *
 * One thing stays closed on purpose. Curve's start-up settings can also name an extra script on ANY
 * host (`scriptUrl`) or inline code (`inlineCode`). Admitting those in general would mean
 * `script-src *` or `'unsafe-inline'`, which switches off the policy's protection against injected
 * script on every page, not just for Curve. If Curve needs an extra host, add that exact host here
 * and in nginx.conf.template.
 *
 * OWNER DECISION, 2026-12-04: ONE inline script from Curve's settings is admitted, by its exact
 * SHA-256 (CURVE_LINK_SCRIPT_HASH below). It is the "WellPeps sidecar": on a click it adds a short
 * code (`source=cv...`) to links that go to a product page on portal.wellpeps.com, so a GEN Health
 * order can be matched to the advert that led to it, and at opt-out it withdraws the codes this
 * browser was given. A hash admits that exact text and nothing else: if Curve changes one character
 * the browser blocks it again until the new hash is put here. The script was captured from the live
 * site on 2026-12-04, hashed and read before this value was added. Curve posts the new source and
 * hash before publishing a change; read the new script before swapping the value.
 */
export const CURVE_ORIGIN = 'https://t.curvecompliance.com';
/** Curve's fallback backend (used if t.js is served from there). */
export const CURVE_FALLBACK_ORIGIN = 'https://complytrack-be-production.up.railway.app';
/** Amazon Ads loader, which Curve's Amazon Ads destination can load. */
export const AMAZON_ADS_ORIGIN = 'https://c.amazon-adsystem.com';

export const TRACKER_SCRIPT_SOURCES = [CURVE_ORIGIN, CURVE_FALLBACK_ORIGIN, AMAZON_ADS_ORIGIN];

/** Curve's link script ("WellPeps sidecar", revision of 2026-12-03), admitted by exact hash. See the header. */
export const CURVE_LINK_SCRIPT_HASH = "'sha256-6nnx85ounk1RFXm2cYvj9SarIYbglbUhLLUphwGnzow='";

/** Inline scripts the policy admits, each by exact hash. Never 'unsafe-inline'. */
export const TRACKER_SCRIPT_HASHES = [CURVE_LINK_SCRIPT_HASH];

export const TRACKER_CONNECT_SOURCES = [CURVE_ORIGIN, CURVE_FALLBACK_ORIGIN];

/** Curve's Amazon Ads destination runs in a sandboxed iframe that Curve serves. */
export const TRACKER_FRAME_SOURCES = [CURVE_ORIGIN];

/** Curve's page screenshots draw video frames as data: images while capturing. */
export const TRACKER_IMG_SOURCES = ['data:'];

/**
 * Requests Curve's tag is able to make. Every one must be ADMITTED by the policy (the browser check
 * and the unit tests prove it). Until 2026-11-17 most of these were refused.
 */
export const TRACKER_ADMITTED = {
  script: [
    `${CURVE_ORIGIN}/t.js`,
    `${CURVE_ORIGIN}/lib/m1.00000000.js`,
    `${CURVE_ORIGIN}/lib/m2.00000000.js`,
    `${CURVE_ORIGIN}/session-recordings/config?callback=x`,
    `${CURVE_FALLBACK_ORIGIN}/lib/m1.00000000.js`,
    `${AMAZON_ADS_ORIGIN}/aat/amzn.js`,
  ],
  connect: [
    `${CURVE_ORIGIN}/tracking/custom-bootstrap`,
    `${CURVE_ORIGIN}/events/track`,
    `${CURVE_ORIGIN}/session-recordings/config`,
    `${CURVE_ORIGIN}/session-recordings/events`,
    `${CURVE_ORIGIN}/api/heatmaps/screenshot`,
    `${CURVE_ORIGIN}/api/bridge-tokens`,
    `${CURVE_ORIGIN}/api/cross-domain-links`,
    `${CURVE_ORIGIN}/api/consent/config`,
    `${CURVE_ORIGIN}/api/consent/record`,
    `${CURVE_ORIGIN}/events/track/amazon-ads/sandbox-dispatch`,
    `${CURVE_FALLBACK_ORIGIN}/events/track`,
  ],
};

/** Hosts the policy admits for the tool, without the scheme (what the Cookie notice and the registry list). */
export const TRACKER_HOSTS = [...new Set([...TRACKER_SCRIPT_SOURCES, ...TRACKER_CONNECT_SOURCES, ...TRACKER_FRAME_SOURCES].map((u) => new URL(u).host))];
