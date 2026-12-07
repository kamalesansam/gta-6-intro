#!/usr/bin/env node
/*
  check-intro.mjs: plays an intro in a real browser and checks every way it can go.

    node check-intro.mjs <url>                a page that is already being served
    node check-intro.mjs --serve <folder>     serve a folder of plain files and check it
                                              (the folder is a path from where you run this)

  Options
    --path /index.html    the page to open, with --serve (default /)
    --out <folder>        where the frames and the report go (default ./intro-check, which
                          ignores itself so the frames never reach a commit)
    --max <seconds>       the longest the intro may last (default 8; a flight through pictures needs more)
    --only phone|laptop   check one screen instead of both
    --browser <name>      chrome, msedge or chromium (default: the first one found)
    --json                print the report as JSON as well
    --placeholder         accept the starter's own "Your name" (for checking the starter itself)

  It needs the playwright-core package and a Chromium browser. It installs neither. It drives
  the Chrome or Edge already on the machine, so "npm i --no-save playwright-core" is enough, and
  leaves package.json alone. Installed as a Claude Code plugin, the package is already beside
  this script and nothing is needed.

  What it proves: that the intro starts covered, can be left, ends by itself, plays once, stays
  away from readers who ask for less motion, gives the page back whole, and moves nothing when
  it hands over. What it does not prove: that it is smooth on a real phone. It prints frame
  timings and says which graphics chip drew them. Look at the frames it saves, and play the
  intro yourself, before calling it done.

  Exit code: 0 when nothing failed, 1 when something did, 2 when it could not run.
*/

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { execSync } from 'node:child_process';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/* ---- arguments ---------------------------------------------------------------------------- */

const args = process.argv.slice(2);
const option = (name, fallback = null) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const value = args[i + 1];
  args.splice(i, 2);
  return value;
};
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return false;
  args.splice(i, 1);
  return true;
};
const serve = option('serve');
const pagePath = option('path', '/');
const outGiven = option('out');
const out = resolve(outGiven ?? 'intro-check');
const longest = Number(option('max', 8));
const only = option('only');
const wanted = option('browser');
const asJson = flag('json');
const placeholderOk = flag('placeholder');
let url = args[0];

if (!url && !serve) {
  console.error('Usage: node check-intro.mjs <url>   or   node check-intro.mjs --serve <folder>');
  process.exit(2);
}

/* ---- the browser ---------------------------------------------------------------------------- */

function findPlaywright() {
  const here = dirname(fileURLToPath(import.meta.url));
  const bases = [process.cwd(), here, process.env.INTRO_CHECK_MODULES].filter(Boolean);
  try {
    bases.push(execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim());
  } catch {
    // No global folder to look in.
  }
  for (const base of bases) {
    for (const name of ['playwright-core', 'playwright']) {
      try {
        return createRequire(join(base, 'noop.js'))(name);
      } catch {
        try {
          return createRequire(join(base, 'node_modules', 'noop.js'))(name);
        } catch {
          // Try the next place.
        }
      }
    }
  }
  console.error('check-intro needs the playwright-core package. In the project, run:  npm i --no-save playwright-core');
  console.error('That leaves package.json and the lock file alone. To keep the check as part of the project, use -D instead.');
  console.error('With no node_modules to borrow, install it in any folder and set INTRO_CHECK_MODULES to that folder.');
  console.error('It downloads no browser: the check drives the Chrome or Edge already installed.');
  process.exit(2);
}

async function launch(playwright) {
  const names = wanted ? [wanted] : ['chrome', 'msedge', 'chromium'];
  let last;
  for (const name of names) {
    try {
      // Headless Chrome can draw on the real graphics chip, which is what makes its timings worth reading.
      const gpu = process.platform === 'darwin' ? ['--enable-gpu', '--use-angle=metal'] : ['--enable-gpu'];
      const browser = await playwright.chromium.launch(name === 'chromium' ? { headless: true } : { channel: name, headless: true, args: gpu });
      return [browser, name];
    } catch (error) {
      last = error;
    }
  }
  console.error('check-intro found no browser to drive (tried: ' + names.join(', ') + ').');
  console.error(String(last && last.message).split('\n')[0]);
  process.exit(2);
}

/* ---- a small server for plain files --------------------------------------------------------- */

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };

function serveFolder(folder) {
  const base = resolve(folder);
  const server = createServer(async (request, reply) => {
    try {
      let file = join(base, decodeURIComponent(new URL(request.url, 'http://x').pathname));
      if (!file.startsWith(base)) throw new Error('outside');
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      const body = await readFile(file);
      reply.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
      reply.end(body);
    } catch {
      reply.writeHead(404, { 'content-type': 'text/plain' });
      reply.end('Not found');
    }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

/* ---- what is watched inside the page -------------------------------------------------------- */

/* Runs before any of the page's own scripts. */
const WATCH = () => {
  const ic = (window.__ic = { marks: [], shift: 0, end: null, endAt: 0 });
  new MutationObserver(() => {
    ic.marks.push([Math.round(performance.now()), document.documentElement.getAttribute('data-intro')]);
  }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-intro'] });
  document.addEventListener('intro:end', (event) => {
    ic.end = event.detail;
    ic.endAt = Math.round(performance.now());
  });
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) ic.shift += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {
    // A browser that does not report layout shifts.
  }
};

const LOOK = () => {
  const de = document.documentElement;
  const sheet = document.querySelector('.intro-sheet');
  const skip = document.querySelector('.intro-skip');
  const canvas = sheet && sheet.querySelector('canvas');
  const cover = getComputedStyle(de, '::before');
  const box = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  };
  const name = (el) => (el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].join('.') : '') : null);
  const others = [...document.body.children].filter((el) => el !== sheet && !/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(el.tagName));
  const paint = performance.getEntriesByType('paint').find((entry) => entry.name === 'first-paint');
  const main = document.querySelector('main, [role="main"]');
  // What the middle of the screen stands on. The name is drawn there, and with no pictures its
  // letters open onto whatever the page has behind them.
  const screenArea = window.innerWidth * window.innerHeight;
  const groundAt = (x, y) => {
    for (const el of document.elementsFromPoint(x, y)) {
      if (sheet && (el === sheet || sheet.contains(el))) continue;
      // A ground is large. A button, a field or a small picture is something standing on one.
      const r = el.getBoundingClientRect();
      const inView = Math.max(0, Math.min(r.right, window.innerWidth) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0));
      if (inView < screenArea * 0.1) continue;
      const style = getComputedStyle(el);
      if (/^(IMG|VIDEO|CANVAS|PICTURE|SVG)$/i.test(el.tagName) || style.backgroundImage !== 'none') return 'a picture';
      const colour = style.backgroundColor;
      if (colour && colour !== 'transparent' && !/,\s*0\)$/.test(colour)) return colour;
    }
    // No element there has a ground of its own. A body's background covers the whole screen
    // unless the root has one, and with neither the screen is white.
    const clear = (colour) => !colour || colour === 'transparent' || /,\s*0\)$/.test(colour);
    const root = getComputedStyle(de).backgroundColor;
    const body = document.body ? getComputedStyle(document.body).backgroundColor : '';
    return !clear(root) ? root : !clear(body) ? body : 'rgb(255, 255, 255)';
  };
  const grounds = [];
  for (const share of [0.36, 0.43, 0.5, 0.57, 0.64]) {
    for (const across of [0.3, 0.5, 0.7]) {
      const ground = groundAt(window.innerWidth * across, window.innerHeight * share);
      if (!grounds.some((seen) => seen.ground === ground)) grounds.push({ ground, share, across });
    }
  }
  return {
    intro: de.dataset.intro || null,
    sheet: !!sheet,
    role: sheet ? sheet.getAttribute('role') : null,
    label: sheet ? sheet.getAttribute('aria-label') : null,
    skip: box(skip),
    skipName: skip ? skip.getAttribute('aria-label') || skip.textContent.trim() : null,
    skipHasFocus: !!skip && document.activeElement === skip,
    canvas: box(canvas),
    cover: cover.content !== 'none' && cover.display !== 'none' && cover.visibility !== 'hidden' && Number(cover.opacity) > 0.5,
    othersInert: others.length > 0 && others.every((el) => el.inert),
    anyInert: !!document.querySelector('[inert]'),
    active: name(document.activeElement),
    focusInPage: !!main && (main === document.activeElement || main.contains(document.activeElement)),
    hasMain: !!main,
    scrollY: Math.round(window.scrollY),
    canScroll: de.scrollHeight > window.innerHeight + 40,
    spill: de.scrollWidth - window.innerWidth,
    view: [window.innerWidth, window.innerHeight],
    firstPaint: paint ? Math.round(paint.startTime) : null,
    grounds,
    ic: window.__ic || null,
  };
};

const BEAT = () =>
  new Promise((done) => {
    let frames = 0;
    const from = performance.now();
    const next = () => {
      frames += 1;
      if (performance.now() - from < 1000) requestAnimationFrame(next);
      else done(frames);
    };
    requestAnimationFrame(next);
  });

const CHIP = () => {
  const gl = document.createElement('canvas').getContext('webgl');
  const info = gl && gl.getExtension('WEBGL_debug_renderer_info');
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown';
};

/* ---- the checks ----------------------------------------------------------------------------- */

const SCREENS = [
  { name: 'phone', width: 390, height: 844, density: 3 },
  { name: 'laptop', width: 1280, height: 800, density: 2 },
];
const SHAPES = [
  { name: 'small-phone', width: 360, height: 740 },
  { name: 'phone-on-its-side', width: 844, height: 390 },
  { name: 'square', width: 800, height: 800 },
  { name: 'short-laptop', width: 1512, height: 771 },
  { name: 'wide-monitor', width: 2560, height: 1080 },
];

const report = { date: new Date().toISOString(), url: '', browser: '', chip: '', rate: 0, screens: {}, shapes: [], failed: 0, warned: 0 };
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const fresh = (address) => address.replace(/#.*$/, '');

function note(list, verdict, what, detail = '') {
  list.push({ verdict, what, detail: String(detail) });
  if (verdict === 'FAIL') report.failed += 1;
  if (verdict === 'WARN') report.warned += 1;
}

async function open(browser, screen, extra = {}) {
  const context = await browser.newContext({
    viewport: { width: screen.width, height: screen.height },
    deviceScaleFactor: screen.density || 1,
    reducedMotion: 'no-preference',
    ...extra,
  });
  await context.addInitScript(WATCH);
  const page = await context.newPage();
  const errors = [];
  const scripts = new Set();
  page.on('pageerror', (error) => errors.push(String(error).slice(0, 200)));
  // A file that is not there is reported by its address. A missing favicon is not the intro's business.
  page.on('console', (message) => message.type() === 'error' && !/^Failed to load resource/.test(message.text()) && errors.push(message.text().slice(0, 200)));
  page.on('response', (response) => response.status() >= 400 && !/favicon/.test(response.url()) && errors.push(`${response.status()} ${response.url()}`));
  page.on('request', (request) => request.resourceType() === 'script' && scripts.add(request.url()));
  return { context, page, errors, scripts };
}

async function waitFor(page, test, ms, every = 50) {
  const until = Date.now() + ms;
  for (;;) {
    const state = await page.evaluate(LOOK).catch(() => null);
    if (state && test(state)) return state;
    if (Date.now() > until) return null;
    await sleep(every);
  }
}

async function checkScreen(browser, screen) {
  const list = [];
  report.screens[screen.name] = { size: `${screen.width} x ${screen.height}`, checks: list, stats: null };
  let seconds = longest;
  let playScripts = new Set();

  /* 1. A first visit, left alone. Nothing is recorded here, so the timings are its own. */
  {
    const { context, page, errors, scripts } = await open(browser, screen);
    await page.goto(url, { waitUntil: 'commit' });
    const up = await waitFor(page, (s) => s.sheet && s.skip, 6000);
    if (!up) {
      const now = await page.evaluate(LOOK).catch(() => ({}));
      note(list, 'FAIL', 'the intro starts', `no sheet after 6 s (data-intro is ${JSON.stringify(now.intro)}, cover ${now.cover ? 'up' : 'not up'})`);
      await context.close();
      return;
    }
    const marks = up.ic.marks;
    const gated = marks.find((m) => m[1] === 'play');
    const paint = up.firstPaint ?? (await waitFor(page, (s) => s.firstPaint !== null, 2000))?.firstPaint;
    note(list, gated && (paint == null || gated[0] <= paint) ? 'PASS' : 'FAIL', 'the page is covered before it is first painted', gated ? `gate at ${gated[0]} ms, first paint at ${paint ?? '?'} ms` : 'data-intro="play" was never set: the gate is missing or runs too late');
    note(list, up.role === 'dialog' && up.label ? 'PASS' : 'FAIL', 'the sheet is a named dialog', up.label ? `"${up.label}"` : 'no role or no aria-label');
    // The starter's own name, left in the plan, is the commonest thing to forget.
    if (!placeholderOk && /your name/i.test(up.label || '')) note(list, 'FAIL', 'the plan names the site', 'it still says "Your name". Put the real name in start.js');
    note(list, up.skip.w >= 44 && up.skip.h >= 44 && up.skipName ? 'PASS' : 'FAIL', 'Skip is there and large enough to tap', `"${up.skipName}" ${up.skip.w} x ${up.skip.h} px`);
    note(list, up.canvas && up.canvas.w >= screen.width && up.canvas.h >= screen.height ? 'PASS' : 'FAIL', 'the sheet covers the screen', up.canvas ? `${up.canvas.w} x ${up.canvas.h}` : 'no canvas');
    note(list, up.othersInert ? 'PASS' : 'FAIL', 'the page behind cannot be reached while it plays', up.othersInert ? 'everything behind is inert' : 'something behind the sheet is not inert');
    await page.keyboard.press('Tab');
    const tabbed = await page.evaluate(LOOK);
    note(list, tabbed.skipHasFocus ? 'PASS' : 'FAIL', 'Tab reaches Skip', `focus on ${tabbed.active}`);
    await page.mouse.move(screen.width / 2, screen.height / 2);
    await page.mouse.wheel(0, 500);
    await sleep(150);
    const held = await page.evaluate(LOOK);
    note(list, held.scrollY === up.scrollY ? 'PASS' : 'FAIL', 'the page does not scroll behind it', `scrolled ${held.scrollY - up.scrollY} px`);

    const done = await waitFor(page, (s) => s.ic && s.ic.end, (longest * 2 + 10) * 1000, 100);
    if (!done) {
      note(list, 'FAIL', 'it ends by itself', `still playing after ${longest * 2 + 10} s`);
      await context.close();
      return;
    }
    await sleep(200);
    const after = await page.evaluate(LOOK);
    const end = after.ic.end;
    seconds = end.seconds;
    report.screens[screen.name].stats = end;
    note(list, end.how === 'played' ? 'PASS' : 'FAIL', 'it plays to its end', `ended "${end.how}" after ${end.seconds} s`);
    note(list, end.seconds <= longest ? 'PASS' : 'FAIL', `it lasts no longer than ${longest} s`, `${end.seconds} s`);
    if (end.piece !== undefined) note(list, 'NOTE', 'it flies through', end.through ? `the "${end.through}", piece ${end.piece} of the name counting from 0` : `piece ${end.piece} of the logo, counting from 0`);
    note(list, !after.sheet && !after.cover && after.intro === 'done' ? 'PASS' : 'FAIL', 'the sheet is gone afterwards', `data-intro="${after.intro}"`);
    note(list, !after.anyInert ? 'PASS' : 'FAIL', 'nothing is left inert', after.anyInert ? 'an element still has inert' : 'none');
    note(list, after.hasMain ? (after.focusInPage ? 'PASS' : 'FAIL') : 'WARN', 'the keyboard lands on the page', after.hasMain ? `focus on ${after.active}` : 'no <main> to land on');
    note(list, after.spill <= 1 ? 'PASS' : 'FAIL', 'no sideways scroll', `${Math.max(0, after.spill)} px`);
    note(list, after.ic.shift <= 0.01 ? 'PASS' : 'FAIL', 'nothing shifts when it hands over', `layout shift ${after.ic.shift.toFixed(4)}`);
    if (after.canScroll) {
      await page.mouse.wheel(0, 400);
      await sleep(400);
      const moved = await page.evaluate(LOOK);
      note(list, moved.scrollY > after.scrollY ? 'PASS' : 'FAIL', 'the page scrolls again', `scrolled ${moved.scrollY - after.scrollY} px`);
    }
    note(list, errors.length ? 'FAIL' : 'PASS', 'no errors in the console', errors.length ? errors.slice(0, 3).join(' | ') : 'none');
    // Looked at with the page at its top, where the intro left it. It can warn, never fail:
    // an intro that opens onto a picture of its own is not affected by it.
    if (after.scrollY === 0 && after.grounds.length) {
      const [first, ...rest] = after.grounds;
      const where = (g) => (g.share === first.share ? `beside it, ${Math.round(g.across * 100)}% across` : `from ${Math.round(g.share * 100)}% down`);
      note(list, rest.length ? 'WARN' : 'PASS', 'the middle of the first screen is one ground', rest.length ? `${first.ground}, then ${rest.map((g) => `${g.ground} ${where(g)}`).join(', ')}. With no pictures the letters open onto all of it` : first.ground);
    }
    const share = end.frames ? Math.round((end.late / end.frames) * 100) : 0;
    note(list, end.frames && share <= 5 && !end.coarser ? 'PASS' : 'WARN', 'frames kept up, in a browser with no screen', `${end.frames} frames, ${end.late} late (${share}%), slowest ${end.worstMs} ms, first after ${end.startMs} ms${end.coarser ? `, drawn coarser ${end.coarser} time(s)` : ''}${end.frames && share <= 5 && !end.coarser ? '' : '. A busy machine, or a laptop saving its battery, does this to any intro: run it again before reading anything into it'}`);
    playScripts = scripts;
    await context.close();
  }

  /* 2. The same visit again, this time photographed, for the frames a person looks at. */
  {
    const { context, page } = await open(browser, screen);
    const shots = [];
    const started = Date.now();
    await page.goto(url, { waitUntil: 'commit' });
    for (;;) {
      const at = (Date.now() - started) / 1000;
      const picture = await page.screenshot({ type: 'jpeg', quality: 60, scale: 'css' }).catch(() => null);
      if (picture) shots.push({ at, picture });
      const state = await page.evaluate(LOOK).catch(() => null);
      if ((state && state.ic && state.ic.end) || at > seconds + 6) break;
      await sleep(260);
    }
    await sleep(300);
    shots.push({ at: (Date.now() - started) / 1000, picture: await page.screenshot({ type: 'jpeg', quality: 60, scale: 'css' }) });
    await context.close();
    await sheetOf(browser, shots.map((shot) => ({ label: `${shot.at.toFixed(1)} s`, picture: shot.picture })), screen, join(out, `${screen.name}-frames.jpg`));
  }

  /* 3. Skip, then the same tab again: it plays once a visit. */
  {
    const { context, page } = await open(browser, screen);
    await page.goto(url, { waitUntil: 'commit' });
    const up = await waitFor(page, (s) => s.sheet && s.skip, 6000);
    await sleep(900);
    const clicked = Date.now();
    if (up) await page.click('.intro-skip').catch(() => {});
    const done = await waitFor(page, (s) => s.ic && s.ic.end && !s.sheet, 2500);
    const took = Date.now() - clicked;
    note(list, done && done.ic.end.how === 'skipped' && took <= 1500 ? 'PASS' : 'FAIL', 'Skip ends it within a second and a half', done ? `gone ${took} ms after the click` : 'still there 2.5 s after the click');
    if (done) note(list, !done.anyInert && (!done.hasMain || done.focusInPage) ? 'PASS' : 'FAIL', 'after Skip the page is whole', `focus on ${done.active}`);
    await page.reload({ waitUntil: 'commit' });
    await sleep(1200);
    const again = await page.evaluate(LOOK);
    note(list, !again.sheet && !again.cover ? 'PASS' : 'FAIL', 'it does not play twice in one visit', again.sheet || again.cover ? 'it started again on reload' : 'the page shows at once');
    await context.close();
  }

  /* 4. Escape. */
  {
    const { context, page } = await open(browser, screen);
    await page.goto(url, { waitUntil: 'commit' });
    await waitFor(page, (s) => s.sheet && s.skip, 6000);
    await sleep(700);
    const pressed = Date.now();
    await page.keyboard.press('Escape');
    const done = await waitFor(page, (s) => s.ic && s.ic.end && !s.sheet, 2500);
    const took = Date.now() - pressed;
    note(list, done && done.ic.end.how === 'skipped' && took <= 1500 ? 'PASS' : 'FAIL', 'Escape ends it within a second and a half', done ? `gone ${took} ms after the key` : 'still there after 2.5 s');
    await context.close();
  }

  /* 5. A reader who asks for less motion never sees it, and never downloads it. */
  {
    const { context, page, scripts } = await open(browser, screen, { reducedMotion: 'reduce' });
    await page.goto(url, { waitUntil: 'load' });
    await sleep(600);
    const calm = await page.evaluate(LOOK);
    note(list, !calm.sheet && !calm.cover && calm.ic.marks.length === 0 ? 'PASS' : 'FAIL', 'with reduced motion it never shows', calm.sheet || calm.cover ? 'the sheet or its cover appeared' : 'the page shows at once');
    const lazy = [...playScripts].filter((src) => !scripts.has(src));
    note(list, lazy.length ? 'PASS' : 'WARN', 'its script is fetched only when it plays', lazy.length ? lazy.map((src) => src.split('/').pop().split('?')[0]).join(', ') : 'the same scripts load either way, so every visitor pays for it');
    await context.close();
  }

  /* 6. A link to a place on the page goes to that place. */
  {
    const { context, page } = await open(browser, screen);
    await page.goto(fresh(url) + '#intro-check', { waitUntil: 'load' });
    await sleep(400);
    const state = await page.evaluate(LOOK);
    note(list, !state.sheet && !state.cover ? 'PASS' : 'WARN', 'a link to a place on the page skips it', state.sheet || state.cover ? 'it played over a deep link' : 'the page shows at once');
    await context.close();
  }

  /* 7. If no script ever arrives, the cover still leaves. */
  {
    const { context, page } = await open(browser, screen);
    await context.route('**/*', (route) => (route.request().resourceType() === 'script' ? route.abort() : route.continue()));
    const started = Date.now();
    await page.goto(url, { waitUntil: 'commit' });
    const shown = await waitFor(page, (s) => !s.cover && !s.sheet, 9000, 150);
    note(list, shown ? 'PASS' : 'FAIL', 'with no scripts the page still appears', shown ? `after ${((Date.now() - started) / 1000).toFixed(1)} s` : 'still covered after 9 s');
    await context.close();
  }

  /* 8. A slow processor. It may draw coarser or give up, but it must end and give the page back. */
  if (screen.name === 'phone') {
    const { context, page } = await open(browser, screen);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    await page.goto(url, { waitUntil: 'commit' });
    const done = await waitFor(page, (s) => s.ic && s.ic.end && !s.sheet, (longest * 2.5 + 8) * 1000, 150);
    const end = done && done.ic.end;
    note(list, done && !done.anyInert ? 'PASS' : 'FAIL', 'on a processor six times slower it still ends', end ? `ended "${end.how}" after ${end.seconds} s: ${end.frames} frames, ${end.late} late, coarser ${end.coarser}` : 'did not end');
    await context.close();
  }
  return seconds;
}

/** One still of the middle of the intro on screens of other shapes, for a person to look at. */
async function checkShapes(browser, seconds) {
  const shots = [];
  for (const shape of SHAPES) {
    const { context, page } = await open(browser, shape);
    await page.goto(url, { waitUntil: 'commit' });
    const up = await waitFor(page, (s) => s.sheet && s.skip, 6000);
    await sleep(Math.max(400, seconds * 1000 * 0.55));
    const state = await page.evaluate(LOOK).catch(() => null);
    const picture = await page.screenshot({ type: 'jpeg', quality: 60, scale: 'css' });
    const fine = up && state && state.spill <= 1 && (!state.canvas || (state.canvas.w >= shape.width && state.canvas.h >= shape.height));
    report.shapes.push({ name: shape.name, size: `${shape.width} x ${shape.height}`, verdict: fine ? 'PASS' : 'FAIL' });
    if (!fine) report.failed += 1;
    shots.push({ label: `${shape.name} ${shape.width} x ${shape.height}`, picture, shape });
    await context.close();
  }
  await sheetOf(browser, shots, { width: 640, height: 400 }, join(out, 'other-shapes.jpg'), true);
}

/** Lay pictures out as one sheet, by letting the browser do it, so no image tool is needed. */
async function sheetOf(browser, shots, screen, file, mixed = false) {
  const small = mixed ? 300 : screen.width > screen.height ? 300 : 150;
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const cells = shots
    .map((shot) => `<figure><img src="data:image/jpeg;base64,${shot.picture.toString('base64')}" style="width:${small}px"><figcaption>${shot.label}</figcaption></figure>`)
    .join('');
  await page.setContent(`<style>body{margin:0;padding:8px;background:#222;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;font:12px system-ui,sans-serif;color:#eee}figure{margin:0}img{display:block}figcaption{padding:3px 0}</style>${cells}`);
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  await writeFile(file, await page.screenshot({ type: 'jpeg', quality: 72, fullPage: true }));
  await context.close();
}

/* ---- run ------------------------------------------------------------------------------------ */

const playwright = findPlaywright();
let server = null;
if (serve) {
  server = await serveFolder(serve);
  url = `http://127.0.0.1:${server.address().port}${pagePath}`;
}
await mkdir(out, { recursive: true });
// The default folder is this script's own scratch, so it ignores itself. A folder that was asked for is left alone.
if (!outGiven) await writeFile(join(out, '.gitignore'), '*\n').catch(() => {});
const [browser, browserName] = await launch(playwright);
report.url = url;
report.browser = `${browserName} ${browser.version()}`;
{
  const page = await browser.newPage();
  report.chip = await page.evaluate(CHIP).catch(() => 'unknown');
  report.rate = await page.evaluate(BEAT).catch(() => 0);
  await page.close();
}

let seconds = longest;
try {
  for (const screen of SCREENS.filter((s) => !only || s.name === only)) seconds = (await checkScreen(browser, screen)) || seconds;
  if (!only) await checkShapes(browser, seconds);
} finally {
  await browser.close();
  if (server) server.close();
}

await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));

const software = /swiftshader|llvmpipe|software/i.test(report.chip);
console.log(`\nIntro check: ${report.url}`);
console.log(`Browser: ${report.browser}. Drawn by: ${report.chip}${software ? ' (software: frame timings here say little)' : ''}`);
// A laptop saving its battery, or a busy machine, gives a browser half its frames.
console.log(`It is giving ${report.rate} frames a second${report.rate && report.rate < 50 ? '. That is slow: a laptop on low battery does this. Frame counts below will be low for any intro' : ''}.\n`);
for (const [name, screen] of Object.entries(report.screens)) {
  console.log(`${name}, ${screen.size}`);
  for (const check of screen.checks) console.log(`  ${check.verdict}  ${check.what}${check.detail ? `: ${check.detail}` : ''}`);
  console.log('');
}
if (report.shapes.length) {
  console.log('other shapes (one still each, in other-shapes.jpg)');
  for (const shape of report.shapes) console.log(`  ${shape.verdict}  ${shape.name}, ${shape.size}`);
  console.log('');
}
console.log(`Frames to look at: ${out}`);
console.log(report.failed ? `${report.failed} check(s) failed.` : `Nothing failed${report.warned ? `, ${report.warned} warning(s)` : ''}. Now open the frames and look at them.`);
if (asJson) console.log(JSON.stringify(report));
process.exit(report.failed ? 1 : 0);
