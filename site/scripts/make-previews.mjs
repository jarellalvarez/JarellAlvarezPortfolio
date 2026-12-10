// Makes the homepage preview images from sharp sources: node scripts/make-previews.mjs
// Each preview gets three sizes, never enlarged past the source: 480 (folder hover card), 800 (1x screens) and 1600 (retina), WebP.
// The tour picks the right one with srcset, so small screens and the first paint stay light.
// vdc, photography and kind come from 2x screenshots of those pages (1000 wide, 1.7 : 1) saved in .playwright-mcp/ as pv-NAME-2x.png; retake them to refresh.
import sharp from 'sharp';

const C = '../content/work/', P = '../.playwright-mcp/';
const SOURCES = {
  mavi: C + 'mavi/img/dashboard-hero.png',
  copperleaf: C + 'copperleaf/img/navigation-guide.jpg',
  'ui-avenue': C + 'uiavenue/img/screen-10.jpg',
  'corporate-ascent': C + 'corporate-ascent/img/town-instructor.png',
  vdc: P + 'pv-vdc-2x.png',
  photography: P + 'pv-photography-2x.png',
  kind: P + 'pv-kind-2x.png',
};
const ASPECT = { mavi: 1200 / 679, copperleaf: 806 / 482, 'ui-avenue': 900 / 586, 'corporate-ascent': 1200 / 737, vdc: 1.7, photography: 1.7, kind: 600 / 400 };

for (const [name, src] of Object.entries(SOURCES)) {
  const meta = await sharp(src).metadata(), ar = ASPECT[name];
  // crop the source to the card's shape first (top-aligned: the top of a page is what shows), then size down
  const cw = Math.min(meta.width, Math.round(meta.height * ar)), ch = Math.round(cw / ar);
  const base = sharp(src).extract({ left: Math.round((meta.width - cw) / 2), top: 0, width: cw, height: Math.min(ch, meta.height) });
  const buf = await base.toBuffer();
  const key = name === 'vdc' || name === 'kind' || name === 'photography' ? name : name;
  const out = [];
  for (const w of [1600, 800, 480]) {
    if (w > cw && w !== 1600) continue;
    const width = Math.min(w, cw), file = `public/img/preview-${key}${w === 1600 ? '' : '-' + w}.webp`;
    const info = await sharp(buf).resize({ width, withoutEnlargement: true }).webp({ quality: w === 1600 ? 72 : 78, effort: 5 }).toFile(file);
    out.push(`${file} ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)}KB`);
  }
  console.log(name, `(source ${meta.width}x${meta.height})\n  ` + out.join('\n  '));
}
