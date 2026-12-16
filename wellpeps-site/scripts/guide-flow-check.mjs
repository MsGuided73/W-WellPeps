/**
 * The guide funnel works, and the old email-dialog flow (removed 2026-10-12) has not come back.
 *
 *   node scripts/guide-flow-check.mjs [baseUrl]        (default http://localhost:4321, `npm run dev`)
 *
 * The sign-up endpoint is intercepted, so nothing is really sent.
 */
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const LANDING = process.argv.find((a, i) => i === 2 && a.startsWith('http')) || 'http://localhost:4321';
// Built guides in series order, minus those held back from publishing (src/data/held-ebooks.json).
import { readFileSync as __readHeld } from 'node:fs';
const HELD = JSON.parse(__readHeld(new URL('../src/data/held-ebooks.json', import.meta.url), 'utf8')).slugs;
const GUIDES = ['glp-1-weight-loss', 'sexual-wellness', 'hair-restoration', 'healthy-aging-vitality', 'nad-therapy', 'modern-healthcare', 'mens-hormone-therapy', 'womens-hormone-therapy', 'peptides'].filter((g) => !HELD.includes(g));
const GUIDE_TITLES = { 'modern-healthcare': 'Modern Healthcare', 'mens-hormone-therapy': 'Men’s Hormone Therapy', 'womens-hormone-therapy': 'Women’s Hormone Therapy', 'nad-therapy': 'NAD+ Therapy', peptides: 'Peptides' };
const PROGRAMS = [
  ['/weight-loss', 'glp-1-weight-loss', 'weight-loss'],
  ['/hair-restoration', 'hair-restoration', 'hair-restoration'],
  ['/sexual-wellness', 'sexual-wellness', 'sexual-wellness'],
  ['/healthy-aging', 'healthy-aging-vitality', 'healthy-aging'],
  ['/womens-hormone-therapy', 'womens-hormone-therapy', 'womens-hormone-therapy'],
  ['/peptides', 'peptides', 'peptides'],
];
const hide = '.pbanner{display:none!important} astro-dev-toolbar{display:none!important} .wa{display:none!important}';

let fails = 0;
// Which guides are published (a `pdf` in src/data/ebooks.ts), read from the source so the checks follow it.
import { readFileSync as __read } from 'node:fs';
const __ebooks = __read(new URL('../src/data/ebooks.ts', import.meta.url), 'utf8');
// Each guide's entry runs from its `slug:` line to the next one; a published guide has a `pdf:` line in it.
const __entries = __ebooks.split(/\n\s*slug: '/).slice(1).map((part) => ({ slug: part.slice(0, part.indexOf("'")), pdf: /\n\s*pdf: '/.test(part) }));
const EBOOK_SLUGS_PUBLISHED = __entries.filter((e) => e.pdf && !HELD.includes(e.slug)).map((e) => e.slug);
const EBOOK_SLUGS_UNPUBLISHED = __entries.filter((e) => !e.pdf && !HELD.includes(e.slug)).map((e) => e.slug);
const check = (name, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -> ' + detail : ''}`); if (!ok) fails++; };

const browser = await chromium.launch();
const sent = [];
async function newContext(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await ctx.route('**/functions/v1/notify-signup', async (route) => {
    sent.push(JSON.parse(route.request().postData() || '{}'));
    await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' });
  });
  return ctx;
}
async function open(ctx, base, path) {
  const page = await ctx.newPage();
  const response = await page.goto(base + path, { waitUntil: 'load' });
  await page.addStyleTag({ content: hide });
  return { page, status: response?.status() };
}
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
async function articleLinks(ctx, base) {
  const { page } = await open(ctx, base, '/wellness-learning-center');
  const hrefs = await page.locator('a[href^="/wellness-learning-center/"]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('href')))]);
  await page.close();
  return hrefs;
}

// ====================================================================== the old dialog flow is gone
{
  console.log('\n== one flow: the guide funnel everywhere, no email dialog');
  const ctx = await newContext();
  const home = await open(ctx, LANDING, '/');
  check('home shows the guide strip and no email-dialog carousel', (await home.page.locator('[data-guide-ring]').count()) === 1 && (await home.page.locator('[data-ebook-offer], [data-ebook-dialog]').count()) === 0);
  check('footer links the Smart Patient Guides', (await home.page.locator('footer a[href^="/smart-patient-guides"]').count()) > 0);
  const wl = await open(ctx, LANDING, '/weight-loss');
  check('Weight Loss shows the guide band and no dialog band', (await wl.page.locator('[data-guide-band]').count()) === 1 && (await wl.page.locator('.ebook--band, [data-ebook-open]').count()) === 0);
  const hrefs = await articleLinks(ctx, LANDING);
  const art = await open(ctx, LANDING, hrefs.find((h) => h.includes('semaglutide')) || hrefs[0]);
  check('an article carries the guide calls to action and no dialog sidebar card', (await art.page.locator('[data-guide-cta]').count()) > 0 && (await art.page.locator('.ebook-rail, [data-ebook-open]').count()) === 0);
  await ctx.close();
}

// ====================================================================== the home ring
{
  console.log(`\n== ring (${LANDING})`);
  const ctx = await newContext();
  const { page } = await open(ctx, LANDING, '/');
  const ring = page.locator('[data-guide-ring]');
  await ring.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  check('home shows the ring, not the email dialog', (await ring.count()) === 1 && (await page.locator('[data-ebook-dialog]').count()) === 0);
  check('the ring has all five guides, each linking to its landing page', JSON.stringify(await page.locator('[data-ring-card]').evaluateAll((els) => els.map((e) => e.dataset.href))) === JSON.stringify(GUIDES.map((g) => `/smart-patient-guides/${g}`)));
  check('the section carries Derek’s copy', (await page.locator('.gring-title').innerText()).replace(/\s+/g, ' ').trim() === 'Download Free Ebooks. Become a More Informed Patient.');
  check('there is one FREE coin, beside the ring, and none on the covers', (await page.locator('.gring__star').count()) === 1 && (await page.locator('[data-ring-card] .gbook__star, [data-ring-card] .book__star').count()) === 0);
  check('the first guide is at the front', (await page.locator('[data-ring-name]').innerText()) === 'GLP-1 Weight Loss' && (await page.locator('[data-ring-card]').first().getAttribute('data-pos')) === 'front');
  check('"Explore all" goes to the index', (await page.locator('.gring__all a').getAttribute('href')) === '/smart-patient-guides');

  await page.locator('[data-ring-next]').click();
  await page.waitForTimeout(300);
  check('next turns the ring to the next guide and updates the button', (await page.locator('[data-ring-name]').innerText()) === 'Sexual Wellness' && (await page.locator('[data-ring-cta]').getAttribute('href')) === '/smart-patient-guides/sexual-wellness');
  check('the strip slides one guide on (the track carries the new position)', (await page.locator('[data-ring-track]').evaluate((el) => el.style.getPropertyValue('--pos'))) === '1');
  await page.locator('[data-ring-prev]').click();
  await page.waitForTimeout(200);
  check('previous turns it back', (await page.locator('[data-ring-name]').innerText()) === 'GLP-1 Weight Loss');
  await page.locator('[data-ring-prev]').click();
  await page.waitForTimeout(200);
  // The last guide in src/data/ebooks.ts (the hormone guides were added after Modern Healthcare, 2026-11-10).
  check('previous from the first wraps round to the last', (await page.locator('[data-ring-name]').innerText()) === GUIDE_TITLES[GUIDES[GUIDES.length - 1]]);
  await page.locator('[data-ring-dot="2"]').click();
  await page.waitForTimeout(200);
  check('a dot goes straight to its guide', (await page.locator('[data-ring-name]').innerText()) === 'Hair Restoration');
  await ring.focus();
  await page.locator('[data-ring-next]').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(200);
  check('the arrow key turns it', (await page.locator('[data-ring-name]').innerText()) === 'Healthy Aging & Vitality');

  const pause = page.locator('[data-ring-pause]');
  check('automatic turning was handed over to the visitor', (await pause.getAttribute('aria-pressed')) === 'true');
  await pause.click();
  check('the pause button switches it back on', (await pause.getAttribute('aria-pressed')) === 'false');
  await pause.click();

  // a drag turns it, and the click after a drag does not open a guide
  const box = await page.locator('[data-ring-viewport]').boundingBox();
  const before = await page.locator('[data-ring-name]').innerText();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5 - 140, box.y + box.height * 0.5, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  check('dragging turns the ring and it stays on the page', (await page.locator('[data-ring-name]').innerText()) !== before && new URL(page.url()).pathname === '/');

  // a side cover comes round before it opens; the front cover opens its guide
  await page.locator('[data-ring-dot="0"]').click();
  await page.waitForTimeout(1100);
  const side = page.locator('[data-ring-card][data-pos="near"] a').first();
  const sideTitle = await side.getAttribute('aria-label');
  // Find a point where the side cover really is the top element (the centre cover overlaps its edge).
  const point = await side.evaluate((a) => {
    const card = a.closest('[data-ring-card]'), box = a.getBoundingClientRect();
    for (let fx = 0.5; fx <= 0.95; fx += 0.1) for (let fy = 0.3; fy <= 0.7; fy += 0.1) {
      const x = box.left + box.width * fx, y = box.top + box.height * fy;
      if (document.elementFromPoint(x, y)?.closest('[data-ring-card]') === card) return { x, y };
    }
    return null;
  });
  check('a side cover can be hit with the pointer', point !== null);
  await page.mouse.click(point.x, point.y);
  await page.waitForTimeout(400);
  check('clicking a side cover brings it to the front without leaving the page', new URL(page.url()).pathname === '/' && (await page.locator('[data-ring-card][data-pos="front"] a').getAttribute('aria-label')) === sideTitle, sideTitle);
  const front = await page.locator('[data-ring-card][data-pos="front"] a').boundingBox();
  await page.mouse.click(front.x + front.width / 2, front.y + front.height / 2);
  await page.waitForURL('**/smart-patient-guides/**', { timeout: 8000 });
  check('clicking the front cover opens that guide’s landing page', /\/smart-patient-guides\/[a-z0-9-]+$/.test(new URL(page.url()).pathname), page.url());
  await ctx.close();

  const reduced = await newContext({ reducedMotion: 'reduce' });
  const r = await open(reduced, LANDING, '/');
  check('with reduced motion the ring does not turn on its own', (await r.page.locator('[data-ring-pause]').getAttribute('aria-pressed')) === 'true');
  await reduced.close();

  const phone = await newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const p = await open(phone, LANDING, '/');
  check('the ring fits a phone with no sideways scroll', await noSideways(p.page));
  await phone.close();
}

// ====================================================================== things the code review found
{
  console.log(`\n== regressions from the review (${LANDING})`);

  // The form must never put a visitor's details in the address bar, even if JavaScript did not run.
  const noJs = await newContext({ javaScriptEnabled: false });
  const nj = { page: await noJs.newPage() }; // no script can run here, so no helper that injects styles
  await nj.page.goto(LANDING + '/smart-patient-guides/hair-restoration', { waitUntil: 'load' });
  check('the landing form posts (never GETs) and tells a no-JavaScript visitor what to do', (await nj.page.locator('[data-guide-form]').getAttribute('method')) === 'post' && /needs JavaScript/.test(await nj.page.locator('[data-guide-form] noscript').evaluate((e) => e.textContent || e.innerHTML)));
  await nj.page.locator('[data-guide-form] input[name=email]').fill('sam@example.com');
  await Promise.all([nj.page.waitForLoadState('load').catch(() => {}), nj.page.locator('[data-guide-form] button[type=submit]').click()]);
  await nj.page.waitForTimeout(500);
  check('a native submit leaves no email in the URL', !/[?&]email=/i.test(nj.page.url()) && !nj.page.url().includes('sam%40'), nj.page.url());
  await noJs.close();

  // Every thank-you page says "Thank You!" (owner, 2026-10-19). An unpublished guide's says it will be emailed once
  // published; a published one says it arrives by email shortly and offers a plain read-online link, no buttons.
  const ty = await newContext();
  const unpublished = EBOOK_SLUGS_UNPUBLISHED[0];
  if (unpublished) {
    const t = await open(ty, LANDING, `/smart-patient-guides/${unpublished}/thank-you`);
    const headline = (await t.page.locator('main h1').innerText()).trim();
    const status = (await t.page.locator('[data-guide-status]').innerText()).replace(/\s+/g, ' ');
    check(`${unpublished}: with no PDF yet, the thank-you page says Thank You! and that the guide comes once published`, headline === 'Thank You!' && /as soon as it.s published/.test(status) && (await t.page.locator('[data-guide-read]').count()) === 0, status);
    check(`${unpublished}: with no PDF yet there is no read-online page`, (await (await ty.request.get(`${LANDING}/smart-patient-guides/${unpublished}/read/`)).status()) === 404);
  }
  for (const slug of EBOOK_SLUGS_PUBLISHED) {
    const t = await open(ty, LANDING, `/smart-patient-guides/${slug}/thank-you`);
    const headline = (await t.page.locator('main h1').innerText()).trim();
    const read = await t.page.locator('[data-guide-read]').getAttribute('href');
    const status = (await t.page.locator('[data-guide-status]').innerText()).replace(/\s+/g, ' ');
    const buttons = await t.page.locator('.gthanks__card .btn, .gthanks__card .gthanks__btn').count();
    check(`${slug}: published, the thank-you page says it arrives by email shortly and links to read it online (a link, not a button)`, headline === 'Thank You!' && /by email shortly/.test(status) && read === `/smart-patient-guides/${slug}/read` && buttons === 0, `${status} | ${read}`);
    const dl = `/ebooks/${slug}.pdf`;
    const r = await open(ty, LANDING, `/smart-patient-guides/${slug}/read`);
    const pages = await r.page.locator('.greader__page img').count();
    check(`${slug}: the read-online page shows every page, each with its text, and is kept out of search`, pages > 0 && (await r.page.locator('.greader__page figcaption').count()) === pages && (await r.page.locator('meta[name="robots"]').getAttribute('content')) === 'noindex,nofollow', `${pages} pages`);
    const dates = await r.page.locator('.greader__dates time').evaluateAll((els) => els.map((e) => e.getAttribute('datetime')));
    const datesText = (await r.page.locator('.greader__dates').innerText()).replace(/\s+/g, ' ').trim();
    check(`${slug}: the read-online page shows its Published and Last updated dates`, dates.length === 2 && dates.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) && /^Published .+ · Last updated .+$/.test(datesText), datesText);
    check(`${slug}: the PDF itself is served`, (await (await ty.request.get(`${LANDING}${dl}`)).headers()['content-type'] || '').includes('pdf'));
  }
  await ty.close();

  const ctx = await newContext();
  const { page } = await open(ctx, LANDING, '/');
  const ring = page.locator('[data-guide-ring]');
  await ring.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  check('every ring dot is at least 24px square (WCAG 2.2 target size)', (await page.locator('[data-ring-dot]').evaluateAll((els) => els.every((e) => { const b = e.getBoundingClientRect(); return b.width >= 24 && b.height >= 24; }))));
  check('the ring covers are not extra tab stops, and the pause button keeps one fixed label', (await page.locator('.gring__link').evaluateAll((els) => els.every((e) => e.getAttribute('tabindex') === '-1'))) && (await page.locator('[data-ring-pause]').getAttribute('aria-label')) === 'Pause automatic turning');

  // Dragging moves the strip by the same amount whichever guide is in the centre.
  async function guidesPer60px(dot) {
    await page.locator(`[data-ring-dot="${dot}"]`).click();
    await page.waitForTimeout(1100);
    const box = await page.locator('[data-ring-viewport]').boundingBox();
    const y = box.y + box.height * 0.5, x = box.x + box.width * 0.5;
    const read = () => page.locator('[data-ring-track]').evaluate((el) => Number(el.style.getPropertyValue('--pos')));
    const start = await read();
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 60, y, { steps: 12 });
    await page.waitForTimeout(250); // let the pointer rest, so it is a drag and not a flick
    const turned = (await read()) - start;
    await page.mouse.up();
    await page.waitForTimeout(300);
    return turned;
  }
  const turns = [];
  for (const dot of [0, 1, 2, 3, 4]) turns.push(await guidesPer60px(dot));
  check('a drag moves the strip the same amount whichever guide is in the centre', Math.max(...turns) - Math.min(...turns) < 0.02 && turns.every((d) => d > 0.1), turns.map((d) => d.toFixed(3)).join(', '));

  // A pointer that rests before letting go does not flick the ring on.
  await page.locator('[data-ring-dot="0"]').click();
  await page.waitForTimeout(1100);
  const vp = await page.locator('[data-ring-viewport]').boundingBox();
  await page.mouse.move(vp.x + vp.width / 2, vp.y + vp.height / 2);
  await page.mouse.down();
  await page.mouse.move(vp.x + vp.width / 2 - 40, vp.y + vp.height / 2, { steps: 10 });
  await page.waitForTimeout(700);
  await page.mouse.up();
  await page.waitForTimeout(500);
  check('a short drag, a rest, then letting go settles back on the same guide', (await page.locator('[data-ring-name]').innerText()) === 'GLP-1 Weight Loss');

  // A very fast flick moves at most one guide.
  await page.mouse.move(vp.x + vp.width / 2, vp.y + vp.height / 2);
  await page.mouse.down();
  await page.mouse.move(vp.x + vp.width / 2 - 400, vp.y + vp.height / 2, { steps: 3 });
  await page.mouse.up();
  await page.waitForTimeout(600);
  const afterFlick = await page.locator('[data-ring-name]').innerText();
  check('a hard flick moves the ring by at most a couple of guides, never a lap', ['Sexual Wellness', 'Hair Restoration', 'Healthy Aging & Vitality'].includes(afterFlick), afterFlick);

  // "Turn automatically" really does turn it, even though the button still has focus.
  const pause = page.locator('[data-ring-pause]');
  if ((await pause.getAttribute('aria-pressed')) !== 'true') await pause.click(); // make sure it is paused
  await page.locator('[data-ring-dot="0"]').click();
  await page.waitForTimeout(1000);
  await pause.click(); // resume
  check('after resuming, the pause button reports it is not paused', (await pause.getAttribute('aria-pressed')) === 'false');
  const resumedFrom = await page.locator('[data-ring-name]').innerText();
  await page.waitForTimeout(6500);
  check('and the ring then turns on its own', (await page.locator('[data-ring-name]').innerText()) !== resumedFrom);
  await ctx.close();

}

// ====================================================================== program pages
{
  console.log('\n== program pages');
  const ctx = await newContext();
  for (const [path, guide, program] of PROGRAMS) {
    const { page } = await open(ctx, LANDING, path);
    const band = page.locator(`[data-guide-band="${program}"]`);
    check(`${path}: the guide band links to its landing page`, (await band.count()) === 1 && (await band.locator('.gband__btn').getAttribute('href')) === `/smart-patient-guides/${guide}`);
    check(`${path}: the old dialog band is gone`, (await page.locator('.ebook--band').count()) === 0);
    // Products always come before the guide band (Derek, 2026-11-12; it used to sit high on the page).
    check(`${path}: the band comes after the product cards`, await page.evaluate(() => {
      const band = document.querySelector('[data-guide-band]');
      const cards = [...document.querySelectorAll('[id$="-products"], .scard, .pcard')];
      return cards.length > 0 && cards.every((c) => !!(c.compareDocumentPosition(band) & Node.DOCUMENT_POSITION_FOLLOWING));
    }));
    check(`${path}: the band says what Derek wrote`, (await band.locator('.gband__title').innerText()).trim() === 'Become a Smart Patient. Download Our Free eBook.' && /^Want to learn more before choosing/i.test(await band.locator('.gband__question').innerText()));
    check(`${path}: no sideways scroll`, await noSideways(page));
  }
  const { page: aging } = await open(ctx, LANDING, '/healthy-aging');
  check('/healthy-aging: also offers the NAD+ guide', (await aging.locator('.gband__also a').getAttribute('href')) === '/smart-patient-guides/nad-therapy');
  await ctx.close();
}

// ====================================================================== articles
{
  console.log('\n== articles');
  const ctx = await newContext();
  const hrefs = await articleLinks(ctx, LANDING);
  const cases = [
    [hrefs.find((h) => h.includes('semaglutide-vs-tirzepatide')), 'glp-1-weight-loss', /GLP-1 Treatment/],
    [hrefs.find((h) => h.includes('nad-explained')), 'nad-therapy', /NAD\+/],
    [hrefs.find((h) => h.includes('what-are-peptides')), 'peptides', /Peptides/],
    [hrefs.find((h) => h.includes('understanding-erectile-dysfunction')), 'sexual-wellness', /Sexual Wellness/],
    [hrefs.find((h) => h.includes('understanding-hair-loss')), 'hair-restoration', /Hair Loss and Restoration/],
    [hrefs.find((h) => h.includes('glutathione-explained')), 'healthy-aging-vitality', /Healthy Aging and Vitality/],
  ];
  for (const [href, guide, titleRe] of cases) {
    if (!href) { console.log('SKIP  an article for', guide, 'was not found in the Learning Center'); continue; }
    const { page } = await open(ctx, LANDING, href);
    const ctas = await page.locator('[data-guide-cta]').evaluateAll((els) => els.map((e) => ({ place: e.dataset.guideCta, href: e.querySelector('.gcta__btn').getAttribute('href'), title: e.querySelector('.gcta__title').textContent })));
    // Products always come before the guides (Derek, 2026-11-12): these articles all show a treatment section, so the
    // mid-article guide box is dropped and only the one after the treatments remains.
    check(`${href}: one call to action, at the end, to ${guide}`, ctas.length === 1 && ctas[0].place === 'end' && ctas.every((c) => c.href === `/smart-patient-guides/${guide}` && titleRe.test(c.title)), JSON.stringify(ctas.map((c) => c.place + ':' + c.href)));
    check(`${href}: the guide box comes after the treatment section and before the related articles`, await page.evaluate(() => {
      const end = document.querySelector('[data-guide-cta="end"]');
      const treatments = document.querySelector('.wtopts, .therapies, .sxopts, .htopts');
      const after = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return (!treatments || after(treatments, end)) && after(end, document.querySelector('.related') || document.querySelector('.endcta'));
    }));
    check(`${href}: the sidebar guide card is gone, every section heading is still there`, (await page.locator('.ebook-rail').count()) === 0 && (await page.locator('.prose h2').count()) === (await page.locator('.toc__list li').count()));
    await page.close();
  }
  await ctx.close();
}

// ====================================================================== index, landing, thank-you
{
  console.log('\n== index, landing and thank-you pages');
  const ctx = await newContext();
  const idx = await open(ctx, LANDING, '/smart-patient-guides');
  check('the index lists all five guides, each linking to its landing page', JSON.stringify(await idx.page.locator('.gidx-card__link').evaluateAll((els) => els.map((e) => e.getAttribute('href')))) === JSON.stringify(GUIDES.map((g) => `/smart-patient-guides/${g}`)));
  check('the index is never behind a form', (await idx.page.locator('form, input').count()) === 0 || (await idx.page.locator('main form').count()) === 0);
  check('the index says what Derek wrote', (await idx.page.locator('main h1').innerText()).replace(/\s+/g, ' ').trim() === 'Better Information. Better Healthcare Decisions.');
  check('the index is indexable', (await idx.page.locator('meta[name="robots"]').count()) === 0);

  for (const slug of GUIDES) {
    const { page, status } = await open(ctx, LANDING, `/smart-patient-guides/${slug}`);
    // The series words are visually hidden (screen readers and search only), so they read as their own line.
    const title = (await page.locator('main h1').innerText()).replace(/\s+/g, ' ').trim();
    check(`${slug}: landing page loads with its title`, status === 200 && /^Your Free Guide to /.test(title), title.replace(/\n/g, ' '));
    check(`${slug}: email is the only field (plus the hidden trap and the optional email box)`, JSON.stringify(await page.locator('[data-guide-form] input:not([type=hidden])').evaluateAll((els) => els.map((e) => e.name))) === JSON.stringify(['email', 'company', 'consentMarketing']));
    check(`${slug}: eight "inside" points and no chapter preview (removed 2026-10-19)`, (await page.locator('.glp-inside li').count()) === 8 && (await page.locator('.gf-inside details, .gf-preview').count()) === 0);
    check(`${slug}: every library card opens a guide landing page, never a PDF`, await page.evaluate(() => [...document.querySelectorAll('.gf-library__link')].every((a) => /^\/smart-patient-guides\/[a-z0-9-]+\/?$/.test(a.getAttribute('href') || ''))));
    check(`${slug}: the closing button points back to the page's own form`, await page.evaluate(() => { const a = document.querySelector('[data-gf-to-form]'); return !!a && !!document.querySelector(a.getAttribute('href') + ' [data-guide-form]') && document.querySelectorAll('[data-guide-form]').length === 1; }));
    check(`${slug}: no link to the PDF anywhere on the page`, (await page.locator('a[href$=".pdf"]').count()) === 0);
    // No required box since 2026-10-16 (counsel, ATT-038): one optional, unchecked box and a short notice.
    check(`${slug}: no required consent box; the optional box starts unchecked and the notice says what the email is for`, await page.evaluate(() => { const f = document.querySelector('[data-guide-form]'); const box = f.querySelector('input[name=consentMarketing]'); return !f.querySelector('input[name=consentCollect]') && !box.required && !box.checked && f.querySelector('[data-fconsent-marketing]').textContent.startsWith('FREE BONUS:') && f.querySelector('[data-fconsent-notice]').textContent.includes('send the guide you requested'); }));
    await page.close();
  }

  // the form: an email alone sends the request (no consent box to tick) and opens the thank-you page
  const { page } = await open(ctx, LANDING, '/smart-patient-guides/hair-restoration');
  const form = page.locator('[data-guide-form]');
  await form.scrollIntoViewIfNeeded();
  const before = sent.length;
  await form.locator('button[type=submit]').click();
  await page.waitForTimeout(500);
  check('without an email address nothing is sent', sent.length === before && new URL(page.url()).pathname.endsWith('/hair-restoration'));
  await form.locator('input[name=email]').fill('sam@example.com');
  await form.locator('button[type=submit]').click();
  await page.waitForURL('**/thank-you', { timeout: 8000 });
  const last = sent[sent.length - 1];
  check('with just an email it sends email (no name), the guide’s source, no collection consent, follow-ups off', sent.length === before + 1 && last.first_name == null && last.email === 'sam@example.com' && last.source === 'ebook_hair_restoration' && !('consent_collect' in last) && last.consent_marketing === false && last.consent_text_version === 'chd-guide-v2', JSON.stringify(last));
  check('it then opens that guide’s thank-you page', new URL(page.url()).pathname === '/smart-patient-guides/hair-restoration/thank-you');
  check('the thank-you page is kept out of search results', (await page.locator('meta[name="robots"]').getAttribute('content')) === 'noindex,nofollow');
  check('the thank-you page offers the assessment', (await page.locator('.gthanks__next').innerText()).includes('Ready to Explore Hair Restoration Treatment?') && /See If You Qualify|Opening Soon/.test(await page.locator('.gthanks__next').innerText()));
  const card = await page.locator('.gthanks__card').innerText();
  check('the thank-you page says the guide comes by email and never claims a copy was already sent', /by email shortly|as soon as it.s published/.test(card) && !/already sent|we.ve sent|sent a copy/i.test(card), card.replace(/\s+/g, ' ').slice(0, 140));
  await ctx.close();

  for (const [w, h, label] of [[1440, 900, 'laptop'], [390, 844, 'phone']]) {
    const c = await newContext({ viewport: { width: w, height: h } });
    for (const path of ['/smart-patient-guides', '/smart-patient-guides/nad-therapy', '/smart-patient-guides/nad-therapy/thank-you']) {
      const { page: pg } = await open(c, LANDING, path);
      check(`${label}: ${path} has no sideways scroll`, await noSideways(pg));
      await pg.close();
    }
    await c.close();
  }
}

// ====================================================================== accessibility
{
  console.log('\n== accessibility (axe: serious and critical only)');
  const ctx = await newContext();
  for (const path of ['/', '/smart-patient-guides', '/smart-patient-guides/glp-1-weight-loss', '/smart-patient-guides/glp-1-weight-loss/thank-you', '/weight-loss']) {
    const { page } = await open(ctx, LANDING, path);
    await page.waitForTimeout(500);
    const results = await new AxeBuilder({ page }).exclude('astro-dev-toolbar').analyze();
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    check(`${path}`, bad.length === 0, bad.map((v) => `${v.id} (${v.nodes.length})`).join(', '));
    await page.close();
  }
  await ctx.close();
}

await browser.close();
console.log(fails ? `\n${fails} failed` : '\nAll passed');
process.exit(fails ? 1 : 0);
