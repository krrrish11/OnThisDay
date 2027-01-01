import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startApp } from './helpers.js';
import { fullDateInYear } from '../public/js/core/dates.js';
import { bigImageUrl, imageSourcePage } from '../public/js/core/dom.js';

test('redesign: every page has the mobile menu, the Search link and a dated footer', async () => {
  const t = await startApp();
  for (const path of ['/', '/wall', '/add', '/about', '/login']) {
    const html = await (await fetch(`${t.base}${path}`)).text();
    assert.match(html, /id="menuBtn"[^>]*aria-expanded="false"[^>]*aria-controls="siteNav"/, path);
    assert.match(html, /href="\/\?focus=search"/, path);
    assert.match(html, new RegExp(`&copy; ${new Date().getFullYear()} On This Day`), path);
    assert.match(html, /<meta name="theme-color" content="#ebe3d2">/, path);
    assert.doesNotMatch(html, /\{\{/, path);
  }
  await t.close();
});

test('redesign: About and Wall carry structured data that parses', async () => {
  const t = await startApp();
  for (const [path, type] of [['/about', 'AboutPage'], ['/wall', 'CollectionPage']]) {
    const html = await (await fetch(`${t.base}${path}`)).text();
    const m = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
    assert.ok(m, `${path} has JSON-LD`);
    const data = JSON.parse(m[1]);
    assert.equal(data['@type'], type);
    assert.match(data.url, /^http:\/\/test\.local\//);
  }
  await t.close();
});

test('redesign: the palette is ivory and red, with no leftover blue', () => {
  const tokens = readFileSync(new URL('../public/css/tokens.css', import.meta.url), 'utf8');
  assert.match(tokens, /--background:#f4efe4/);
  assert.match(tokens, /--accent:#b3262c/);
  for (const f of ['tokens.css', 'hero.css', 'explore.css', 'chrome.css', 'notes.css', 'entry.css']) {
    const css = readFileSync(new URL(`../public/css/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(css, /#2f6b94|#24587c|#e7eef2|#dbe5eb|rgba\(47,107,148/i, f);
  }
  assert.match(readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8'), /#d23a40/);
});

test('dates: full date and day of the year for the current year', () => {
  const d = fullDateInYear({ m: 12, d: 31 }, 2026);
  assert.equal(d.doy, 365);
  assert.equal(d.total, 365);
  assert.match(d.text, /^Thursday, 31 December 2026$/);
  assert.equal(fullDateInYear({ m: 12, d: 31 }, 2028).doy, 366);
  assert.equal(fullDateInYear({ m: 1, d: 1 }, 2027).doy, 1);
  const leap = fullDateInYear({ m: 2, d: 29 }, 2027);
  assert.equal(leap.doy, null);
  assert.match(leap.text, /only in leap years/);
  assert.equal(fullDateInYear({ m: 2, d: 29 }, 2028).doy, 60);
});

test('images: bigger size requested, and the credit link points at the file page', () => {
  const thumb = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Aldrin_Apollo_11_original.jpg/320px-Aldrin_Apollo_11_original.jpg';
  assert.equal(bigImageUrl(thumb, 900), thumb.replace('/320px-', '/900px-'));
  assert.equal(imageSourcePage(thumb), 'https://commons.wikimedia.org/wiki/File:Aldrin_Apollo_11_original.jpg');
  assert.equal(imageSourcePage('https://upload.wikimedia.org/wikipedia/en/thumb/a/a1/Some%20File.png/200px-Some%20File.png'), 'https://en.wikipedia.org/wiki/File:Some%20File.png');
  assert.equal(imageSourcePage('not a url'), null);
});
