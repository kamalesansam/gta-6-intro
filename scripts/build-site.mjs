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
import { dirname, join } from 'node:path';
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
const shown = [
  'the page is covered before it is first painted',
  'Skip is there and large enough to tap',
  'it plays to its end',
  'nothing shifts when it hands over',
  'the keyboard lands on the page',
  'frames keep up',
  'Skip ends it at once',
  'Escape ends it at once',
  'it does not play twice in one visit',
  'with reduced motion it never shows',
  'its script is fetched only when it plays',
  'with no scripts the page still appears',
  'on a processor six times slower it still ends',
];
const reportFile = join(site, 'data', 'check.json');
let rows = '';
let checked = '';
if (existsSync(reportFile)) {
  const report = JSON.parse(await readFile(reportFile, 'utf8'));
  if (report.failed) fail(`the saved report has ${report.failed} failed check(s). Fix the page, run "npm run report", then build.`);
  const checks = report.screens.phone.checks;
  rows = shown
    .map((what) => checks.find((check) => check.what === what))
    .filter(Boolean)
    .map((check) => `          <div class="row"><dt>${escape(sentence(check.what))}</dt><dd class="num soft">${escape(sentence(check.detail))}</dd></div>`)
    .join('\n');
  const when = new Date(report.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const chip = (report.chip.match(/Renderer: ([^,)]+)/) || [null, report.chip])[1];
  const browser = report.browser.replace(/^(\w)/, (letter) => letter.toUpperCase()).replace(/\.\d+\.\d+\.\d+$/, '');
  checked = `Checked on ${when} in ${escape(browser)}, drawn by ${escape(chip)}, on a phone-sized screen (390 by 844).`;
} else if (!first) fail('site/data/check.json is missing. Run "npm run report" (it builds with --first, checks the page and saves the report).');

page = page.replace('<!--checks-->', rows).replace('<!--checked-->', checked);

/* 3. Copy. */
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(site, dist, { recursive: true, filter: (source) => !source.endsWith('.DS_Store') && !source.includes(`${join('site', 'data')}`) });
await writeFile(join(dist, 'index.html'), page);
console.log(`build: dist/ is ready${rows ? `, with ${rows.split('\n').length} report rows` : ' (no report yet)'}.`);
