// Every published page has the icon, a description and a share preview (Open Graph + Twitter card).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname, resolve } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://saulofilho.github.io/synth-desk/';
const SHARE = `${BASE}assets/share.png`;
const PAGES = ['index.html', 'docs/moodboard/index.html', 'tools/midi-monitor/index.html', 'research/guide-v0.html'];

const attr = (html, selector, name) => {
  const tag = html.match(new RegExp(`<(?:meta|link)[^>]*${selector}[^>]*>`, 'i'));
  if (!tag) return null;
  const value = tag[0].match(new RegExp(`${name}="([^"]*)"`, 'i'));
  return value ? value[1] : null;
};

test('the share image and icons exist at the right sizes', () => {
  const png = readFileSync(join(root, 'assets/share.png'));
  assert.equal(png.readUInt32BE(16), 1200, 'share.png width');
  assert.equal(png.readUInt32BE(20), 630, 'share.png height');
  for (const f of ['icon.svg', 'icon-32.png', 'icon-180.png', 'icon-512.png']) {
    assert.ok(statSync(join(root, 'assets', f)).size > 0, f);
  }
});

for (const page of PAGES.filter((p) => !p.startsWith('research/'))) {
  test(`${page} uses the shared look and the masthead`, () => {
    const html = readFileSync(join(root, page), 'utf8');
    const css = html.match(/<link rel="stylesheet" href="([^"]*label\.css)">/);
    assert.ok(css, `${page}: links label.css`);
    assert.ok(existsSync(resolve(dirname(join(root, page)), css[1])), `${page}: ${css[1]} exists`);
    assert.match(html, /<header class="masthead">/, `${page}: masthead`);
    assert.match(html, /aria-current="page"/, `${page}: marks itself in the navigation`);
  });
}

for (const page of PAGES) {
  test(`${page} has its icon and share tags`, () => {
    const html = readFileSync(join(root, page), 'utf8');
    const dir = dirname(join(root, page));
    const url = BASE + page.replace(/index\.html$/, '');

    for (const [selector, label] of [['rel="icon"[^>]*type="image/svg\\+xml"', 'svg icon'], ['rel="icon"[^>]*sizes="32x32"', 'png icon'], ['rel="apple-touch-icon"', 'touch icon']]) {
      const href = attr(html, selector, 'href');
      assert.ok(href, `${page}: ${label}`);
      assert.ok(existsSync(resolve(dir, href)), `${page}: ${label} ${href} exists`);
    }
    assert.ok((attr(html, 'name="description"', 'content') || '').length > 40, `${page}: description`);
    assert.equal(attr(html, 'rel="canonical"', 'href'), url, `${page}: canonical`);
    assert.equal(attr(html, 'property="og:url"', 'content'), url, `${page}: og:url`);
    assert.equal(attr(html, 'property="og:image"', 'content'), SHARE, `${page}: og:image`);
    assert.equal(attr(html, 'name="twitter:image"', 'content'), SHARE, `${page}: twitter:image`);
    assert.equal(attr(html, 'name="twitter:card"', 'content'), 'summary_large_image', `${page}: twitter:card`);
    assert.ok(attr(html, 'property="og:title"', 'content'), `${page}: og:title`);
  });
}
