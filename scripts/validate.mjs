#!/usr/bin/env node
/*
  validate.mjs: checks the things a person installing this repo relies on.
    - the plugin and marketplace files say the same thing and name real folders;
    - the skill's front matter is within the limits Claude Code sets;
    - every file the skill points at exists;
    - the starter's scripts parse, and its example page carries the gate word for word;
    - the public text keeps the house style (no em dashes, no emoji).
*/

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const check = (ok, message) => ok || problems.push(message);
const read = (...parts) => readFileSync(join(root, ...parts), 'utf8');
const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/* The plugin and its marketplace. */
const plugin = JSON.parse(read('.claude-plugin', 'plugin.json'));
const market = JSON.parse(read('.claude-plugin', 'marketplace.json'));
check(kebab.test(plugin.name), `plugin.json: "${plugin.name}" is not kebab-case`);
check(/^\d+\.\d+\.\d+$/.test(plugin.version), 'plugin.json: version is not MAJOR.MINOR.PATCH');
check(kebab.test(market.name), `marketplace.json: "${market.name}" is not kebab-case`);
check(market.owner && market.owner.name, 'marketplace.json: owner.name is missing');
check(Array.isArray(market.plugins) && market.plugins.length === 1, 'marketplace.json: expected one plugin');
const entry = (market.plugins || [])[0] || {};
check(entry.name === plugin.name, 'marketplace.json: the plugin entry is not named as plugin.json names it');
check(entry.source === './', 'marketplace.json: the plugin lives at the repo root, so source must be "./"');
const packageJson = JSON.parse(read('package.json'));
check(packageJson.version === plugin.version, 'package.json and plugin.json disagree about the version');

/* The skill. */
const skillsDir = join(root, 'skills');
for (const name of readdirSync(skillsDir).filter((item) => statSync(join(skillsDir, item)).isDirectory())) {
  const file = join('skills', name, 'SKILL.md');
  check(existsSync(join(root, file)), `${file} is missing`);
  if (!existsSync(join(root, file))) continue;
  const text = read(file);
  const front = text.match(/^---\n([\s\S]*?)\n---\n/);
  check(front, `${file}: no front matter`);
  if (!front) continue;
  const field = (key) => (front[1].match(new RegExp(`^${key}:\\s*(.+)$`, 'm')) || [])[1];
  check(field('name') === name, `${file}: name "${field('name')}" is not the folder's name "${name}"`);
  const description = field('description') || '';
  check(description.length >= 80, `${file}: the description is too short to tell Claude when to use it`);
  check(description.length <= 1536, `${file}: the description is ${description.length} characters; Claude Code cuts it at 1,536`);
  check(text.split('\n').length <= 500, `${file}: over 500 lines`);
  // Every bundled file the skill mentions is there.
  const mentioned = new Set([...text.matchAll(/`((?:assets|scripts|references)\/[\w./-]+)`/g)].map((match) => match[1].replace(/\/$/, '')));
  for (const path of mentioned) check(existsSync(join(skillsDir, name, path)), `${file} points at ${path}, which is not there`);
  for (const reference of readdirSync(join(skillsDir, name, 'references'))) {
    check(text.includes(`references/${reference}`), `${file} never mentions references/${reference}, so it will not be read`);
  }
}

/* The starter. */
const starter = join('skills', 'cinematic-intro', 'assets', 'starter');
for (const file of ['intro.js', 'gate.js', 'start.js']) {
  try {
    execFileSync(process.execPath, ['--check', join(root, starter, file)], { stdio: 'pipe' });
  } catch (error) {
    problems.push(`${starter}/${file} does not parse: ${String(error.stderr).split('\n')[0]}`);
  }
}
try {
  execFileSync(process.execPath, ['--check', join(root, 'skills', 'cinematic-intro', 'scripts', 'check-intro.mjs')], { stdio: 'pipe' });
} catch (error) {
  problems.push(`check-intro.mjs does not parse: ${String(error.stderr).split('\n')[0]}`);
}
const squeeze = (text) => text.replace(/\s+/g, ' ').trim();
const gate = read(starter, 'gate.js');
const gateBody = squeeze(gate.slice(gate.indexOf('(function (root, pages)')));
check(squeeze(read(starter, 'index.html')).includes(gateBody), `${starter}/index.html does not carry gate.js word for word`);
check(squeeze(read('skills', 'cinematic-intro', 'references', 'integration.md')).includes(gateBody), 'references/integration.md does not carry gate.js word for word in its block to paste');
for (const variable of ['--intro-ground', '--intro-ink', '--intro-glow', '--intro-wait']) {
  check(read(starter, 'intro.css').includes(`${variable}:`), `${starter}/intro.css no longer sets ${variable}`);
}

/* House style for everything a visitor reads. The characters are named by number so this file holds none of them. */
const EM_DASH = String.fromCodePoint(0x2014);
const ALLOWED = new Set([0xa9, 0xae, 0x2122, 0x2714, 0x2718]); // copyright, registered, trade mark, and the two marks Claude Code prints
const texts = [];
const walk = (folder) => {
  for (const item of readdirSync(join(root, folder))) {
    if (['node_modules', 'dist', '.git', 'intro-check', '.claude-flow', '.swarm', '.claude', '.playwright-mcp'].includes(item)) continue;
    const path = join(folder, item);
    if (statSync(join(root, path)).isDirectory()) walk(path);
    else if (['.md', '.html', '.css', '.js', '.mjs', '.json', '.ts', '.yml', '.txt'].includes(extname(item)) && !/^LICENSE/.test(item) && item !== 'package-lock.json') texts.push(path);
  }
};
walk('.');
for (const path of texts) {
  const text = read(path);
  check(!text.includes(EM_DASH), `${path}: an em dash. Use a full stop or a comma.`);
  check(!/\p{Extended_Pictographic}/u.test([...text].filter((letter) => !ALLOWED.has(letter.codePointAt(0))).join('')), `${path}: an emoji or pictograph`);
}

if (problems.length) {
  console.error(problems.map((problem) => `  FAIL  ${problem}`).join('\n'));
  console.error(`\n${problems.length} problem(s).`);
  process.exit(1);
}
console.log(`Valid: plugin "${plugin.name}" ${plugin.version}, 1 skill, ${texts.length} text files checked.`);
