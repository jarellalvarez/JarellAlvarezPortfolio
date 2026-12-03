// Case-study content blocks written as  :::name{key="value" key=word} ... :::  in Markdown.
// glance, callout, quote, timeline, carousel and video turn into plain HTML here; content.mjs swaps them in after marked has run,
// and the carousel and timeline behaviour lives in public/js/modules.js. Styles are in src/styles/modules.css.
import { marked } from 'marked';

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const inline = s => marked.parseInline(String(s ?? ''));
const attrs = s => Object.fromEntries([...(s || '').matchAll(/(\w+)=(?:"([^"]*)"|(\S+))/g)].map(m => [m[1], m[2] ?? m[3]]));
export const slugify = t => String(t).replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ![alt](img/file "caption"): the optional title is the caption, otherwise the alt doubles as the caption
const imgs = body => [...body.matchAll(/!\[([^\]]*)\]\((img\/[^)\s]+)(?:\s+"([^"]*)")?\)/g)].map(m => ({ alt: m[1], src: m[2], cap: m[3] || m[1] }));
const img = (src, alt, extra = '') => `<img ${extra}alt="${esc(alt)}" src="${src}">`;

export function blocks(md, { dir }) {
  const slots = [];
  const heads = [...md.matchAll(/^#{2,3} (.+)$/gm)].map(m => m[1].trim());
  const target = label => { const l = label.toLowerCase(); const h = heads.find(x => x.toLowerCase().startsWith(l)) || heads.find(x => x.toLowerCase().includes(l)); return h ? slugify(h) : ''; };
  const fail = msg => { throw new Error(`[${dir}] ${msg}`); };
  const make = {
    glance(_, body) {
      const rows = [...body.matchAll(/^- \*\*(.+?):?\*\*:?\s*(.*)$/gm)].map(m => `<div><dt>${esc(m[1])}</dt><dd>${inline(m[2])}</dd></div>`);
      return `<dl class="glance" aria-label="At a glance">${rows.join('')}</dl>`;
    },
    callout(a, body) {
      const tone = a.tone === 'note' ? 'note' : 'insight';
      return `<aside class="callout callout-${tone}">${a.title ? `<span class="callout-t">${esc(a.title)}</span>` : ''}<p>${inline(body.trim())}</p></aside>`;
    },
    quote(a, body) {
      return `<figure class="pull"><blockquote><p>${inline(body.trim())}</p></blockquote>${a.by ? `<figcaption>${esc(a.by)}</figcaption>` : ''}</figure>`;
    },
    timeline(a, body) {
      const items = [...body.matchAll(/^- \*\*(.+?)\*\*\s*·\s*(.+?)(?:\s*·\s*(img\/\S+?))?(?:\s*·\s*#(\S+))?\s*$/gm)];
      if (!items.length) fail('timeline has no items. Use: - **Label** · text · img/file.png');
      const lis = items.map(m => { const slug = m[4] || target(m[1]);
        const inner = `${m[3] ? `<img data-thumb alt="" src="${m[3]}">` : ''}<b>${esc(m[1])}</b><span>${inline(m[2])}</span>`;
        return `<li>${slug ? `<a href="#${slug}" data-go="${slug}">${inner}</a>` : `<div>${inner}</div>`}</li>`; });
      return `<nav class="tl" aria-label="${esc(a.label || 'The versions, in order')}"><ol>${lis.join('')}</ol></nav>`;
    },
    carousel(a, body) {
      const list = imgs(body);
      if (!list.length) fail('carousel has no images');
      const label = a.caption || 'Image carousel';
      const slides = list.map((m, i) => `<figure class="car-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${list.length}">${img(m.src, m.alt)}<figcaption>${esc(m.cap)}</figcaption></figure>`).join('');
      const thumbs = list.map((m, i) => `<button type="button" aria-label="Show image ${i + 1}: ${esc(m.alt)}"${i ? '' : ' aria-current="true"'}>${img(m.src, '', 'data-thumb ')}</button>`).join('');
      return `<div class="car" role="region" aria-roledescription="carousel" aria-label="${esc(label)}"><div class="car-stage">${slides}</div>` +
        `<div class="car-bar"><button type="button" class="car-prev" aria-label="Previous image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>` +
        `<div class="car-thumbs" role="group" aria-label="Choose an image">${thumbs}</div>` +
        `<button type="button" class="car-next" aria-label="Next image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>` +
        `<p class="car-cap" aria-live="polite"></p><p class="car-n" aria-hidden="true"></p>${a.caption ? `<p class="car-note">${esc(a.caption)}</p>` : ''}</div>`;
    },
    video(a) {
      if (!a.src) fail('video needs src');
      if (!a.poster) fail(`video ${a.src} needs a poster`);
      const u = f => `/work/${dir}/${f}`;
      return `<figure class="vid"><video controls muted playsinline preload="none" poster="${u(a.poster)}" aria-label="${esc(a.caption || 'Video')}"><source src="${u(a.src)}" type="video/mp4">` +
        `<p>This browser can't play the video. <a href="${u(a.src)}">Download it</a>.</p></video>${a.caption ? `<figcaption>${esc(a.caption)}</figcaption>` : ''}</figure>`;
    },
  };

  const out = []; const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^:::(glance|callout|quote|timeline|carousel|video)(?:\{(.*)\})?[ \t]*$/);
    if (!m) { out.push(lines[i]); continue; }
    const body = []; i++;
    while (i < lines.length && !/^:::[ \t]*$/.test(lines[i])) body.push(lines[i++]);
    if (i >= lines.length) fail(`:::${m[1]} is never closed with :::`);
    slots.push(make[m[1]](attrs(m[2]), body.join('\n')));
    out.push('', `@@B${slots.length - 1}@@`, '');
  }
  return { md: out.join('\n'), slots };
}
