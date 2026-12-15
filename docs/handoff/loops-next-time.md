# Next time: livelier loops and the MAVI blur fix

Written Dec 14, 2026. Branch `case/avenue-2026` (worktree `.claude/worktrees/avenue-2026`). Nothing is committed yet.

## What Jarell asked for

1. **Every case study opens with a loop as its hero.** The image at the top of each case study page (MAVI first) becomes a loop recorded from the product.
2. **Livelier loops, everywhere.** Fast and snappy, but longer, showing many more features. The cursor moves faster and clicks sooner.
   - MAVI: re-record all four loops (candidates, My Team, My Tasks, invite) in this style, plus a new hero loop.
   - Corporate Ascent: add the cursor to the Before Class and Live Class loops, and make all three longer and livelier. The Mira loop already has the cursor.
3. **MAVI blur bug (fixed Dec 14).** After unlocking the case study, the user flow diagram is still blurred. Cause: the locked section (around line 93 of `content/work/mavi/index.md`) reuses `img/user-flow-blurred.png`, the same blurred file as the public section (line 47). The unblurred original is `content/work/mavi/source/0.5 - User Flow.png`. Copy it to `img/user-flow.png` and point only the locked section at it. Update its alt text and caption, which still say "blurred". Confirm with Jarell that the unblurred flow is fine to show behind the password.

## How the current loops were made

- Recorded with the Playwright MCP's `browser_run_code_unsafe`. Each loop uses a new browser context with `deviceScaleFactor: 2` and `recordVideo` at twice the viewport size (2560x1600 or 2880x1800).
- Cursor overlay: `addInitScript` with a small script that draws an arrow following `mousemove`. The script was in the session scratchpad and needs rewriting: a fixed-position SVG arrow, `pointer-events: none`, scaled down on `mousedown`.
- For a snappier feel: use fewer `steps` in `mouse.move` (about 10 instead of 35), shorter waits (300 to 600 ms), and more actions per loop.
- Encoding: `libx264 -crf 14 to 16 -preset veryslow -tune animation`, `yuv420p`, `-an`, `-movflags +faststart`, scaled to 1920 wide with lanczos. Poster: one frame as JPEG.
- Markup: `<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster=... aria-label=... width height><source src=...></video><figcaption>...</figcaption></figure>`. Don't add `type="video/mp4"`: `copy-assets.mjs` mistakes it for a file path.
- Behaviour, in `site/public/js/modules.js`: loops play while visible, stay still when reduced motion is on, and click to pause or play. A loop the reader paused stays paused.
- Corporate Ascent app: `~/D3CorporateAscent`, run `pnpm exec vite --port 5190`. Unlock instructor mode with the session flag `sessionStorage['ca2:instructor']='1'`. In `/prep`, "Load demo data" fills Set F with fictional students. Record only demo data.
- MAVI prototype: `/prototypes/mavi/` on the local site server.
