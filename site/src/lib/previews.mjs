// Homepage preview images come in three sizes (scripts/make-previews.mjs): preview-x-480.webp, preview-x-800.webp and preview-x.webp (up to 1600 wide).
// A preview without those variants (the About photo) is used as it is.
import { existsSync } from 'node:fs';
const has = (p, w) => !!p && /\/preview-[^/]*\.webp$/.test(p) && existsSync(`public${p.replace(/\.webp$/, `-${w}.webp`)}`);
const at = (p, w) => p.replace(/\.webp$/, `-${w}.webp`);
/** the small copy for the folder hover card */
export const small = p => has(p, 480) ? at(p, 480) : p;
/** srcset for the tour cards: 800 wide for ordinary screens, the full size for retina (width is the full file's real width) */
export const srcset = (p, fullWidth) => has(p, 800) && fullWidth ? `${at(p, 800)} 800w, ${p} ${fullWidth}w` : undefined;
/** the 800 wide copy for work cards (shown about 420px wide) */
export const mid = p => has(p, 800) ? at(p, 800) : p;
