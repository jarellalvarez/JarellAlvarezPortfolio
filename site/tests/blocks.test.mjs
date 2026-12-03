import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { study, render } from '../src/lib/content.mjs';

// content blocks: glance, callout, quote, timeline, carousel, video (src/lib/blocks.mjs)
const R = md => render(md, { dir: 'x', meta: {} });

test('glance, callout and quote render as plain HTML', () => {
  const h = R(':::glance\n- **Problem:** one\n- **Where it stands:** two\n:::\n\n:::callout{tone=note title="A title"}\nShort **note**.\n:::\n\n:::quote{by="A student"}\nHello.\n:::\n');
  assert.match(h, /<dl class="glance"[^>]*><div><dt>Problem<\/dt><dd>one<\/dd><\/div><div><dt>Where it stands<\/dt>/);
  assert.match(h, /<aside class="callout callout-note"><span class="callout-t">A title<\/span><p>Short <strong>note<\/strong>\.<\/p>/);
  assert.match(h, /<figure class="pull"><blockquote><p>Hello\.<\/p><\/blockquote><figcaption>A student<\/figcaption>/);
  assert.ok(!h.includes(':::') && !h.includes('@@B'));
});

test('carousel has one slide and one thumbnail per image, the first marked current', () => {
  const h = R(':::carousel{caption="Three"}\n![one](img/a.png)\n![two](img/b.png)\n:::\n');
  assert.equal((h.match(/class="car-slide"/g) || []).length, 2);
  assert.match(h, /<button type="button" aria-label="Show image 1: one" aria-current="true">/);
  assert.match(h, /aria-roledescription="carousel" aria-label="Three"/);
  assert.equal((h.match(/<figcaption>/g) || []).length, 2);
});

test('an image title becomes its caption, kept apart from the alt, in figures and carousels', () => {
  const h = R('![What is visible](img/a.png "What it means")\n\n:::carousel\n![Slide alt](img/b.png "Slide caption")\n![Plain](img/c.png)\n:::\n');
  assert.match(h, /<figure><img alt="What is visible" src="[^"]*a\.png"[^>]*><figcaption>What it means<\/figcaption><\/figure>/);
  assert.ok(!h.includes('title='));
  assert.match(h, /<img alt="Slide alt" src="[^"]*b\.png"[^>]*><figcaption>Slide caption<\/figcaption>/);
  assert.match(h, /<img alt="Plain" src="[^"]*c\.png"[^>]*><figcaption>Plain<\/figcaption>/);
});

test('blurred images never zoom in the lightbox', () => {
  assert.match(R('![a](img/x-blurred.png "b")'), /data-zoom="1"/);
});

test('timeline links to the heading it names, or to an explicit anchor', () => {
  const h = R('## Version 1: a brief\n\ntext\n\n:::timeline\n- **Version 1** · Hand run · img/a.png\n- **Later** · An anchor · img/b.png · #elsewhere\n- **Nothing** · No match\n:::\n');
  assert.match(h, /<h2 id="version-1-a-brief" data-slug="version-1-a-brief">/);
  assert.match(h, /<a href="#version-1-a-brief" data-go="version-1-a-brief">/);
  assert.match(h, /<a href="#elsewhere" data-go="elsewhere">/);
  assert.match(h, /<li><div><b>Nothing<\/b>/);
});

test('video is muted with controls, never autoplays, and needs a poster', () => {
  const h = R(':::video{src="video/a.mp4" poster="video/a.jpg" caption="Demo"}\n:::\n');
  assert.match(h, /<video controls muted playsinline preload="none" poster="\/work\/x\/video\/a\.jpg"/);
  assert.ok(!/autoplay/.test(h));
  assert.throws(() => R(':::video{src="video/a.mp4"}\n:::\n'), /needs a poster/);
  assert.throws(() => R(':::carousel\nno images\n:::\n'), /no images/);
  assert.throws(() => R(':::glance\n- **A:** b\n'), /never closed/);
});

test('hidden sections, notes and comments never reach the Corporate Ascent page', () => {
  const s = study('corporate-ascent', 'x');
  for (const bad of ['[JARELL]', 'PROTOTYPE', 'Design system and flows', 'pixel-inspo', ':::', '@@B']) assert.ok(!s.publicHtml.includes(bad), bad);
  assert.equal(s.payload, null);
  const md = readFileSync(new URL('../../content/work/corporate-ascent/index.md', import.meta.url), 'utf8');
  assert.ok(!md.includes('—'), 'em dash in the case study');
  for (const f of ['Murrick', 'Fideli']) assert.ok(!md.includes(f), f);
});

test('every image on the Corporate Ascent page has alt text, and every video a poster file', () => {
  const dir = new URL('../../content/work/corporate-ascent/', import.meta.url), md = readFileSync(new URL('index.md', dir), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  for (const m of md.matchAll(/!\[([^\]]*)\]\((img\/[^)]+)\)/g)) { assert.ok(m[1].trim().length > 10, `alt for ${m[2]}`); assert.ok(existsSync(new URL(m[2], dir)), m[2]); }
  for (const m of md.matchAll(/(?:src|poster)="(video\/[^"]+)"/g)) assert.ok(existsSync(new URL(m[1], dir)), m[1]);
});
