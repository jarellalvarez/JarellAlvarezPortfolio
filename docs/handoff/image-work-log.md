# Image descriptions and case-study image changes: work log

Handoff for Claude Code. Updated as each case study is finished.
Approved text lives in `image-descriptions.json` (key = image path without extension). This file records what changed, why, and what is left.

## Writing rules used for every description
- Alt text: what is visible, about 125 characters, no "image of" or "screenshot of". Complex detail goes in the caption.
- Caption (shown in the lightbox): 1 to 2 short sentences, adds meaning, does not repeat the alt.
- Only facts from the case study text or the image itself. No invented rationale, outcomes or metrics.
- No em dashes. Plain, designer voice.
- NDA: nothing in alt or captions that exposes confidential flow details or real client info.
- Every draft was reviewed by an Opus 5.5 subagent before Jarell chose.

## Implementation notes
- Lightbox should read the caption from the image's `<figcaption>` or the JSON, and the alt from the `<img>`. Never let alt and caption be identical.
- Existing pipeline: avif and webp at 800, 1400 and full width, `data-full` points at the full file. Keep it for new images.
- Source images are low resolution in places (see "Needs Jarell" below). Do not upscale artificially.

---

## MAVI (`/work/mavi/`): DONE (2026-11-19)

### Layout changes
| Change | Image | Placement |
|---|---|---|
| Replace top image | `dashboard-hero` (new, from `image_9.png`) | Top of page, above Overview |
| Keep existing image, move it | `dashboard-comparison` (Option A vs Option B wireframes) | Under "What changed along the way" |
| Add | `user-flow-blurred` (from `0.5 - User Flow.png`) | Under "What I delivered", before the MVP flow |
| Add | `mvp-flow` (from `8 - MVP Flow.png`, unblurred) | Under "What I delivered", after the blurred user flow |
| Add | `navigation-comparison` (from `7 - Navigation comparison.png`) | Near the bottom, above "The rest is locked" |

### Decisions
- The detailed user flow is the NDA risk, so it is lightly blurred (Gaussian radius 4 at 2868px wide, node text unreadable, section headings still readable). The simple MVP flow stays sharp.
- Ship only the blurred file for the user flow. Do not use the original as `data-full`. Turn lightbox zoom off for that image.
- Names, logos, URLs and data in the hero and navigation mockups are fake placeholders (confirmed by Jarell), so they are fine to show.
- Billing in the MVP flow was deferred to the backlog (confirmed by Jarell).
- User flow caption includes that Jarell had to create a new user flow from scratch for new clients.
- Uses "overview" or "client portal", not "dashboard", for the Option A/B image, because the image labels the screens "Overview".

### Open items
- None. Source files for the four new images must be supplied by Jarell (his original attachments); they are not in the repo.

---

## Copperleaf (`/work/copperleaf/`): DONE (2026-11-23)

Five content images (the sixth figure on the page is a testimonial quote). No layout changes; descriptions only.

| # | File | Source size | Old alt and caption | Status |
|---|---|---|---|---|
| 1 | `value-model.webp` (top of page) | 775x500 | A value model in Copperleaf Value | approved |
| 2 | `navigation-guide.webp` | 1592x891 | The Navigation Guide inside Framework Designer | approved |
| 3 | `resource-guide.webp` | 1095x970 | The Framework Designer Guide: how the pieces of a value model connect, with definitions below | approved |
| 4 | `research-1.webp` | 900x482 | Research synthesis | approved |
| 5 | `wireframing.webp` | 900x482 | Wireframing | approved |

### Decisions
- Image 1 is a public screenshot from the Copperleaf website, so no original exists and it is allowed on the portfolio.
- Image 2 (Navigation Guide) is a guide Jarell designed. It is separate from the "resource map".
- Image 3 (`resource-guide`) is the "resource map" that shipped in the product. The definition cards in the mockup are placeholder text; Jarell chose to keep them.
- Image 5 caption treats Flow 1 to 3 as the three tested directions (Jarell chose that caption). Figma collaborator cursors are OK to show.

Page facts used for context: Senior Product Designer, 6-month design cycle (Mar 2021 to Jul 2024 at Copperleaf). Framework Designer is where a company defines what "value" means so every investment is scored the same way. It was powerful and hard to learn. 23 interviews and test sessions, 23 ideas narrowed to three tested directions, a resource map shipped in product, an assistant first version via Pendo, SUS baseline 64.7.

## UI Avenue (`/work/ui-avenue/`): DONE (2026-12-01)
Alt and caption per image are in `image-descriptions.json` (keys `work/uiavenue/screen-01` to `screen-13`, plus `work/uiavenue/hero`). Opus 5.5 reviewed. Two of its calls were wrong and rejected: the persona occupations (digital strategist, CEO) are visible on the cards.

### Changes
| Change | Detail |
|---|---|
| Hero | Replace `screen-10` (design system board) with `screen-12` (final desktop screens). Use key `work/uiavenue/hero`. `screen-10` stays only in Creating a Design System. |
| Old alts | Current alts are wrong or generic (`persona 2` on screens 08, 09, 10; `competition 1`, `user one` and so on). Replace all. |
| Page text 1 | Competitors line says both "had five stars" but screen-01 shows 4.5. Change to "both were highly rated, with hundreds of reviews". |
| Page text 2 | "Key features" list after screen-02 is not visible in that screenshot. Change the lead-in to "Beyond the dashboard, their key features included:". |
| Page text 3 | Wireframing text says "focusing on mobile" but screen-06 is mostly desktop. Change to "focusing on mobile and desktop". |

Page text edits were approved as a set by Jarell. Keep his 2019 voice otherwise.

### Decisions
- Persona photos and names (Sara, Richard) are fictional personas, safe to show.
- Screens 03 and 04 have small text at 1536px wide. Lightbox zoom matters here.
- Caption facts for 09 (naming pattern) and 11 (48px hero, 8pt grid) came from Opus reading the images. Spot check if desired.
- Hero caption is my draft from the "At a glance" text.

---

## Implementation in the repo (2026-12-01, branch `images/descriptions`)

Applied every approved key in `image-descriptions.json` to the live Markdown for MAVI, Copperleaf and UI Avenue.

How it works:
- Captions are written as the Markdown image title: `![alt](img/file.png "caption")`. The renderer (`site/src/lib/content.mjs`, `site/src/lib/blocks.mjs`) puts the alt on the `<img>` and the title in the `<figcaption>`, and drops the title attribute. Images without a title still use the alt as the caption, as before. Carousels show the caption too (`site/public/js/modules.js`).
- Lightbox zoom cap: files named `*-blurred.*` get `data-zoom="1"` (no zoom, no zoom buttons). Sources under 1000px wide get `data-zoom="2"` (Copperleaf value-model, research-1, wireframing). Nothing is upscaled; the pipeline already never enlarges.
- Tests: new tests for title captions and the blurred no-zoom rule. The "locked images are not published" test now checks candidates-comparison, scheduling-comparison and the old unblurred `user-flow.webp`, since mvp-flow and navigation-comparison moved above the lock on purpose.

MAVI:
- New `img/dashboard-hero.png` (copied from `source/.../image 9.png`, 1470px) at the top.
- New `img/user-flow-blurred.png` (Jarell's blurred attachment, 2000x996, node text unreadable). The unblurred `img/user-flow.png` was deleted, and the locked "The problem" section now also uses the blurred file.
- `mvp-flow.png` and `navigation-comparison.png` were already in `img/` and match the sources.
- Placement as in the layout table. The locked sections keep their own copies of dashboard-comparison, navigation-comparison and mvp-flow, now with the approved alt and caption.

UI Avenue: hero swapped to screen-12, all alts replaced, three page-text fixes applied.

Open after implementation:
- Repo is public on GitHub. The unblurred `content/work/mavi/source/0.5 - User Flow.png` and the old `img/user-flow.png` are in git history and `source/` is still committed. Removing them from history needs Jarell's decision.
- Local lightbox check (X and Escape) not run: the local static server was blocked by a permission rule in this session.

## Earlier work: realigning-chiropractor-clinics: DONE (2026-12-01)
Jarell approved the drafts as written; applied to the page. Open flags below are unanswered and nothing in the page text was changed for them. Opus 5.5 reviewed. Accepted its fixes to 03 (the sketch shows a row of service names, not a nav), 05 (only two heroes are teal; one has a high-five drawing), 06 (alt and caption both mentioned the footer), and softened the 00 and 01 captions. All verified against the images.

Flags for Jarell:
- Current alts are wrong: screen-02 says "chiropractor site map" but is a persona card; screen-04 to 07 all say "chiropractor version 1".
- Every mockup shows "Wave Lifestyle Rehabilitation Centre" (physio, OT, RMT, speech pathology). The title and text say chiropractor. Drafts avoid naming the brand.
- Mockups show phone numbers, an email and a Cardero Street address. Unknown if real.
- Statement 1 calls Christina "an ambitious multitasker"; her card says stay-at-home parent.
- Text says wireframing started with mobile; the screen-03 sketch can't confirm that.

## Earlier work: redefining-the-automotive-industry: DONE (2026-12-01)
Jarell approved the drafts as written; applied to the page. Open flags below are unanswered and the page text was not changed for them. Opus 5.5 reviewed. Accepted: captions for 01 and 05 overlapped their alts (rewritten), 03 perk is "free tire storage with purchase", 07 question is where you'll buy, not an address. All verified against the images. RFP attributions rest on the intro and the existing Markdown alts.

Flags for Jarell:
- Existing alt typo: "nortern honda" (screen-03).
- The Land Rover and Mazda RFP mockups are branded "Convertus Land Rover" and "Convertus Mazda" (demo dealers). Captions say "From the X RFP" and do not imply a real dealer.
- Intro names FCA "(Alfa Romeo, RAM, Dodge, Fiat)" but only Alfa Romeo appears.
- Page text never mentions Honda, Grand Touring or the two financing sites, so those captions rest on the images only.
- Mockups show phone numbers and addresses; unknown if real.

## Earlier work: redesigning-auto-landing-pages: DONE (2026-12-01)
Jarell approved the drafts as written; applied. The five plain text lines under the images were removed at his request, since the figcaptions replace them. Other flags below are unanswered and the page text was not changed for them. Opus 5.5 reviewed. Accepted: 01 caption no longer says "template", 02 caption stands alone, 04 order is inventory then specs, 07 caption no longer implies a sticky bar. All verified against the images. Image pairing confirmed: 04/05 initial version, 06/07 simpler one-page version.

Flags for Jarell:
- Each image already has a plain text line under it were removed (Jarell, 2026-12-01).
- Screen-01: the line says "Viridian", but the mockup is branded "Convertus Motors". Its Pacifica (minivan) headline sits over a Ram truck photo.
- Screen-02: page text says the largest group is 25-35; the whiteboard says 25-34.
- Screens 06 and 07 both have the alt "Final Landing Page Redesign", but the text calls this a simpler test version. "Multiple Single Page Versions" is one version on desktop and mobile.
- Page text says specs sit "at the bottom"; in screen-04 they sit mid-page above the form.
- "Outcomes and Learnings" heading has no text under it.
- Mockups show phone numbers and addresses; unknown if real.

## Remaining pages
- None. All three Earlier work pages drafted.

---

## Needs Jarell (higher-resolution exports)
- Copperleaf `value-model` (775px) is a public screenshot, so no original exists. Leave it as is. It will look soft at large sizes, so cap its lightbox zoom and do not upscale.
- Copperleaf `research-1` and `wireframing` are 900px wide and their detail is unreadable at that size. Still open: ask whether higher-res originals exist.
