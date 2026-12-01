# Case study modules + Corporate Ascent prototype plan
Draft 2, December 1, 2026. Case study is now visual-first: every section leads with media, 1 to 3 short paragraphs after. For Claude Code in the portfolio repo. Nothing here is approved for build until Jarell says so.

## 1. New content modules

The Corporate Ascent `index.md` (draft 4) uses these directives. Keep `:::pair` and `{{stats}}` as they are. Every module must work in the floating window, the expanded window and on mobile.

| Directive | What it renders | Notes |
| --- | --- | --- |
| `:::glance` | "At a glance" card with 3 to 4 labelled rows (Problem, What I did, What changed, Where it stands) | Sits right under the hero. Bold labels come from the markdown. |
| `{{stats}}` | Stat row from front matter | Now 4 stats. Wrap to 2×2 on narrow widths. |
| `:::callout{tone title}` | Short highlighted note. `tone=insight` or `tone=note` | Max 2 sentences. Not a warning style. |
| `:::quote{by}` | Pull quote with attribution line | Students stay anonymous ("A student, end-of-term survey"). No names, ever. |
| `:::timeline` | Horizontal strip of the versions, each a thumbnail + label + one line. Click jumps to that version's section | Lines are `- **Label** · text · img/path`. Stacks vertically on mobile. |
| `:::carousel{caption}` | Image carousel with a thumbnail strip underneath | Spec below. |
| `:::video{src poster caption}` | Muted, inline, manual-play video with controls | No autoplay with sound. `preload="none"`, poster required. |
| `:::prototype{src title fallback}` | Embedded interactive demo | Hidden in a comment until the demo exists. Spec in section 3. |
| `[JARELL] ...` | Author note | Stripped from the public page and from Ask Jarell content. |

Headings: `##` and `###` both feed the sticky contents sidebar in the expanded window.

## 2. Carousel spec

- One large slide, thumbnail strip below. The selected thumbnail gets a clear selected state, not just opacity.
- Controls: previous/next buttons, thumbnail click, arrow keys when focused, swipe on touch.
- Counter ("2 / 3") and the current image's alt text as its caption line. The carousel caption sits under the strip.
- No autoplay. No infinite loop animation. Respect `prefers-reduced-motion` (instant switch).
- Images keep their aspect ratio inside a fixed-height stage so the page doesn't jump. Letterbox with the page background.
- Click the large image to open it full size (lightbox) with the same controls and Esc to close.
- Accessibility: `role="region"` with `aria-roledescription="carousel"` and a label, thumbnails are buttons with `aria-current`, live region announces the slide change politely.
- Lazy-load everything except the first slide.
- Mobile: thumbnails scroll horizontally, 44 px minimum touch targets.

## 3. Prototype: "Try a week of Corporate Ascent"

**Goal:** A hiring manager understands the instructor and student sides in about 2 minutes without reading the whole case study.

**Where it lives:** Its own small static build, separate from the portfolio and from the real classroom app (for example its own folder deployed to a subdomain). The case study embeds it in an iframe with a "Open full screen" link and a video fallback.

**Approved direction: guided click-through with a walkable town.** Reuse real UI and pixel art from the app, wire it to a fixed demo script, no backend.

**Walkable town**
- The visitor's pixel character can move around the student town: arrow keys / WASD on desktop, on-screen D-pad on touch (same as the real app).
- Buildings are the tour stops. Walking up to one shows its name and an "E · Enter" prompt (tap on mobile).
- A small "Guided tour" card stays visible: next stop, step count, Skip, Restart. Visitors can follow the tour or wander.
- Keyboard-only and reduced-motion users can jump between stops from a list, so movement is never required.
- Click or tap inside the demo to focus it before keys move the character, so page scrolling still works. Show that hint on load.

| Step | Where | What the visitor does | What they should get |
| --- | --- | --- | --- |
| 1 | Town | Move the character, walk to HQ | It's a place, not a dashboard |
| 2 | Before Class (instructor) | Click "Import challenge" (demo file preloaded) | Setup happens before class |
| 3 | Live Class (instructor) | Start the Team Huddle, press Next | One projectable screen. Timer zero doesn't advance |
| 4 | Roles (student, phone frame) | Pick a role | Students take part from their own devices |
| 5 | Health Review | Pick what cost a Heart | Consequences the class can recover from |
| 6 | Shop | Vote, watch the tally update | Shared class decisions |
| 7 | Archives | Open last week's feedback | Progress students can come back to |

Toggle at the top: **Instructor view / Student view**.

**Rules**
- Demo data only: fictional client (Captain Marlow / Lighthouse Ferry), fictional students. No real names, codes, URLs or records.
- No Google Sheets, no sign-in, no network calls besides loading the page.
- Every step has a "Skip" and "Restart". Works with keyboard. Works at 390 px.
- Label it clearly: "Interactive demo · not the live classroom app".
- Nothing in the demo claims a feature that isn't live in the real app.

**Alternatives considered**
- Hotspot video (clickable hotspots on a recording). Cheaper, but feels like a video.
- Sandboxed copy of the real app in demo mode. Most authentic, but drags in the backend, auth and privacy risk.

## 4. Assets status

| Asset | Status |
| --- | --- |
| V1 brief note, V1 whiteboard | Ready (`img/v1-brief.png`, `img/v1-whiteboard.jpg`) |
| V3 Console, Desk, Projector | Ready (`img/v3-*.png`) |
| V2 classroom clip, Sept 2026 | Ready, unmirrored, muted (`video/class-v2-sept.mp4` + poster) |
| V4 classroom clip, Dec 1 2026 | Ready, unmirrored, muted (`video/class-v4-dec1.mp4` + poster) |
| V2 stills: hero, weekly loop, Health, map, Shop | Ready (`img/v2-*.png`) |
| Flight notes | Ready (`img/v0-flight-notes.png`) |
| 1440p V2 walkthrough | Not usable: white waveform overlay on nearly every frame |
| Archives / published feedback | Later, demo data |
| Pixel-art inspiration, game design system, user flows, wireframes | Later, from Jarell's Figma. Section is hidden in `index.md` until they exist |
