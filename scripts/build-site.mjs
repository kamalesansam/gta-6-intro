#!/usr/bin/env node
/*
  build-site.mjs: makes the demo page in dist/ from site/.

  The page is plain files, so the build does three small things:
    1. checks that the intro on the page is the skill's own starter, unchanged, and that the
       gate in its head is gate.js word for word;
    2. writes the checker's report for this page (site/data/check.json) into the page as rows;
    3. copies everything to dist/.

  "node scripts/build-site.mjs --first" builds without a report, for the one time the page
  must exist before the checker can be run on it.
*/

import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, 'site');
const dist = join(root, 'dist');
const starter = join(root, 'skills', 'cinematic-intro', 'assets', 'starter');
const first = process.argv.includes('--first');
const fail = (message) => {
  console.error(`build: ${message}`);
  process.exit(1);
};
// A capital to start with, unless it starts with a file's name.
const sentence = (text) => (/^[\w-]+\.\w+/.test(text) ? text : text[0].toUpperCase() + text.slice(1));
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* 1. The page runs the starter as shipped. */
for (const file of ['intro.js', 'intro.css']) {
  if ((await readFile(join(site, 'intro', file), 'utf8')) !== (await readFile(join(starter, file), 'utf8'))) {
    fail(`site/intro/${file} differs from the starter. Copy it again from skills/cinematic-intro/assets/starter/.`);
  }
}
const squeeze = (text) => text.replace(/\s+/g, ' ').trim();
const gate = await readFile(join(starter, 'gate.js'), 'utf8');
const gateBody = squeeze(gate.slice(gate.indexOf('(function (root, pages)')));
let page = await readFile(join(site, 'index.html'), 'utf8');
if (!squeeze(page).includes(gateBody)) fail('the gate in site/index.html is not gate.js word for word.');

/* 2. The checker's report for this page, as rows. */
/* Each row: the check as the checker names it, and what it measured, put into plain words.
   The words are the ones in docs/specs/demo.md. A number and its unit are joined by a no-break
   space, so a line never ends on the number. */
const number = (text, pattern) => (text.match(pattern) || []).slice(1);
const shown = {
  'the page is covered before it is first painted': (d) => {
    const [gate, paint] = number(d, /gate at (\d+) ms, first paint at (\d+) ms/);
    return gate ? `The cover was up at ${gate}\u00a0ms. The first paint came at ${paint}\u00a0ms.` : d;
  },
  'Skip is there and large enough to tap': (d) => {
    const [w, h] = number(d, /(\d+) x (\d+) px/);
    return w ? `${w} by ${h}\u00a0px.` : d;
  },
  'it plays to its end': (d) => {
    const [how, seconds] = number(d, /ended "(\w+)" after ([\d.]+) s/);
    return how === 'played' ? `Played in full, in ${seconds}\u00a0s.` : d;
  },
  'nothing shifts when it hands over': (d) => {
    const [shift] = number(d, /layout shift ([\d.]+)/);
    return shift ? `Layout shift ${shift}.` : d;
  },
  'the keyboard lands on the page': (d) => (/focus on main/.test(d) ? 'On the main part of the page.' : d),
  'frames kept up, in a browser with no screen': (d) => {
    const [frames, late, , slowest] = number(d, /(\d+) frames, (\d+) late \((\d+)%\), slowest (\d+) ms/);
    return frames ? `${frames} frames, ${late === '0' ? 'none' : late} late. The slowest took ${slowest}\u00a0ms.` : d;
  },
  'Skip ends it within a second and a half': (d) => {
    const [ms] = number(d, /gone (\d+) ms/);
    return ms ? `Gone ${ms}\u00a0ms after the click.` : d;
  },
  'Escape ends it within a second and a half': (d) => {
    const [ms] = number(d, /gone (\d+) ms/);
    return ms ? `Gone ${ms}\u00a0ms after the key.` : d;
  },
  'it does not play twice in one visit': (d) => (/shows at once/.test(d) ? 'On a reload the page shows at once.' : d),
  'with reduced motion it never shows': (d) => (/shows at once/.test(d) ? 'The page shows at once.' : d),
  'its script is fetched only when it plays': (d) => (/^[\w.-]+\.js$/.test(d) ? `The engine, ${d}, is requested only then.` : d),
  'with no scripts the page still appears': (d) => {
    const [seconds] = number(d, /after ([\d.]+) s/);
    return seconds ? `After ${seconds}\u00a0s, by itself.` : d;
  },
  'on a processor six times slower it still ends': (d) => {
    const [how, seconds, frames, late, coarser] = number(d, /ended "(\w+)" after ([\d.]+) s: (\d+) frames, (\d+) late, coarser (\d+)/);
    if (how !== 'played') return d;
    const steps = coarser === '0' ? '' : `, drawn ${coarser === '1' ? 'one step' : `${coarser} steps`} coarser`;
    return `Played in full, in ${seconds}\u00a0s: ${frames} frames, ${late} late${steps}.`;
  },
};
const reportFile = join(site, 'data', 'check.json');
let rows = '';
let checked = '';
if (existsSync(reportFile)) {
  const report = JSON.parse(await readFile(reportFile, 'utf8'));
  if (report.failed) fail(`the saved report has ${report.failed} failed check(s). Fix the page, run "npm run report", then build.`);
  const checks = report.screens.phone.checks;
  rows = Object.entries(shown)
    .map(([what, words]) => [checks.find((check) => check.what === what), words])
    .filter(([check]) => check)
    .map(([check, words]) => `          <div class="row"><dt>${escape(sentence(check.what))}</dt><dd class="num soft">${escape(sentence(words(check.detail)))}</dd></div>`)
    .join('\n');
  if (rows.split('\n').length < 10) fail('the saved report is missing checks this page shows. Run "npm run report" with the current checker.');
  const when = new Date(report.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const chip = (report.chip.match(/Renderer: ([^,)]+)/) || [null, report.chip])[1];
  const browser = report.browser.replace(/^(\w)/, (letter) => letter.toUpperCase()).replace(/\.\d+\.\d+\.\d+$/, '');
  checked = `Checked on ${when} in ${escape(browser)}, running with no screen, at phone size (390 by 844). Graphics chip: ${escape(chip)}.`;
} else if (!first) fail('site/data/check.json is missing. Run "npm run report" (it builds with --first, checks the page and saves the report).');

page = page.replace('<!--checks-->', rows).replace('<!--checked-->', checked);

// A command wraps between its words and never inside one, so each word is set as a piece.
page = page.replace(/(<code class="command"[^>]*>)([^<]+)(<\/code>)/g, (whole, open, text, close) => open + text.trim().split(/\s+/).map((word) => `<span class="arg">${word}</span>`).join(' ') + close);

/* 3. Copy. */
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
// Dot files and folders are tool state or system clutter, never part of the page.
await cp(site, dist, { recursive: true, filter: (source) => !/(^|\/)\.[^/]+/.test(relative(site, source)) && !source.includes(`${join('site', 'data')}`) });
await writeFile(join(dist, 'index.html'), page);
console.log(`build: dist/ is ready${rows ? `, with ${rows.split('\n').length} report rows` : ' (no report yet)'}.`);
