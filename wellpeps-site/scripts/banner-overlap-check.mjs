/**
 * The first-visit privacy choice: a bar fixed to the bottom of the window on every page, on phones and
 * on desktop (owner, 2026-12-26; it was a centered pop-up over a dimmed page before).
 *
 * Opens pages in a fresh browser at several window sizes (the dev server shows the choice because it
 * loads demo tools) and checks, on the home page and on the Cookie Notice:
 *   1. it is a bar fixed to the bottom edge, not a dialog, and it does not dim the page,
 *   2. both buttons are fully on screen and the same size (neither is easier to press),
 *   3. the page behind still scrolls and keyboard focus is not taken,
 *   4. it adds no sideways scrolling and takes at most 45% of the window height,
 *   5. scrolled to the end, the footer's "Your Privacy Choices" link is not hidden under it,
 *   6. after Reject it is gone and the room it reserved at the end of the page is given back.
 *
 * Run: node scripts/banner-overlap-check.mjs [baseUrl]   (default http://localhost:4321)
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'http://localhost:4321';
const SIZES = [
  { w: 1920, h: 1080 },
  { w: 1440, h: 900 },
  { w: 1280, h: 720 },
  { w: 1024, h: 768 },
  { w: 768, h: 1024 },
  { w: 390, h: 844 },
];
const PAGES = [
  { path: '/', name: 'home page' },
  { path: '/cookie-notice/', name: 'Cookie Notice' },
];

let fails = 0;
const check = (name, ok, detail = '') => {
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -> ' + detail : ''}`);
  if (!ok) fails += 1;
};

const browser = await chromium.launch();

for (const { w, h } of SIZES) {
  for (const { path, name } of PAGES) {
    console.log(`\n${w}x${h}  ${name}`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
    const banner = page.locator('[data-privacy-banner]');
    await banner.waitFor({ state: 'visible', timeout: 5000 });

    const m = await page.evaluate(() => {
      const el = document.querySelector('[data-privacy-banner]');
      const r = el.getBoundingClientRect();
      const buttons = [...el.querySelectorAll('.pc-btn')].map((b) => b.getBoundingClientRect());
      const vw = document.documentElement.clientWidth;
      return {
        mode: el.dataset.privacyBannerMode,
        role: el.getAttribute('role'),
        modal: el.getAttribute('aria-modal'),
        position: getComputedStyle(el).position,
        atBottom: Math.abs(r.bottom - innerHeight) <= 1 && r.left <= 0 && r.right >= vw - 1,
        heightShare: r.height / innerHeight,
        buttonCount: buttons.length,
        buttonsOnScreen: buttons.every((b) => b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth),
        buttonSizes: [...new Set(buttons.map((b) => `${Math.round(b.width)}x${Math.round(b.height)}`))],
        locked: getComputedStyle(document.documentElement).overflow === 'hidden',
        focusInside: el.contains(document.activeElement),
        sideways: document.documentElement.scrollWidth > window.innerWidth,
        text: el.innerText,
      };
    });

    check('it is a bar fixed to the bottom edge, not a dialog', m.mode === 'dock' && m.role === 'region' && m.modal === null && m.position === 'fixed' && m.atBottom, `${m.mode} ${m.role} ${m.position}`);
    check('two buttons, both fully on screen', m.buttonCount === 2 && m.buttonsOnScreen, `${m.buttonCount} buttons`);
    check('the two buttons are the same size', m.buttonSizes.length === 1, m.buttonSizes.join(' / '));
    check('the page behind still scrolls', !m.locked);
    check('keyboard focus is not taken', !m.focusInside);
    check('it adds no sideways scrolling', !m.sideways);
    check('it takes at most 45% of the window height', m.heightShare <= 0.45, `${Math.round(m.heightShare * 100)}%`);

    await page.screenshot({ path: `scripts/.banner-${w}x${h}${path === '/' ? '' : '-notice'}.png` });

    // Scrolled to the very end, the footer's privacy link must sit above the bar.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(250);
    const end = await page.evaluate(() => {
      const bar = document.querySelector('[data-privacy-banner]').getBoundingClientRect();
      const link = document.querySelector('footer [data-privacy-open]');
      const footer = document.querySelector('footer').getBoundingClientRect();
      return { linkBottom: link ? Math.round(link.getBoundingClientRect().bottom) : null, footerBottom: Math.round(footer.bottom), barTop: Math.round(bar.top) };
    });
    check('at the end of the page the footer is not hidden under it', end.linkBottom !== null && end.linkBottom <= end.barTop && end.footerBottom <= end.barTop + 1, `link ${end.linkBottom}, footer ${end.footerBottom}, bar ${end.barTop}`);

    await page.locator('[data-privacy-banner] [data-pc-action="rejectAll"]').click();
    await page.waitForTimeout(150);
    const after = await page.evaluate(() => ({
      hidden: document.querySelector('[data-privacy-banner]').hidden,
      room: getComputedStyle(document.body).paddingBottom,
    }));
    check('after Reject it is gone and the reserved room is given back', after.hidden === true && after.room === '0px', `padding ${after.room}`);
    await ctx.close();
  }
}

await browser.close();
console.log(fails === 0 ? '\nPASS: the privacy choice behaves at every size.' : `\n${fails} check(s) failed.`);
process.exit(fails === 0 ? 0 : 1);
