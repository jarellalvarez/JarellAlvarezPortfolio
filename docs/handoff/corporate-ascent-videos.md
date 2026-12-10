# Handoff: add the new Corporate Ascent videos to the case study

Written Dec 9, 2026 by the Corporate Ascent repo session, updated the same day with the rebranded poster and video text, then the no-voiceover tour. Nothing in this repo was changed except this note. Do not commit, push or deploy unless Jarell asks.

## The files

All source files live outside this repo, in the Corporate Ascent repo's git-ignored folder:

`/Users/jarellalvarez/D3CorporateAscent/design/videos-local/portfolio-export/`

| File | What it is | Size |
|---|---|---|
| `corporate-ascent-portfolio.mp4` | **Main video.** 49 s, 1080p, burned-in captions, Jarell's voiceover, music and sound effects | 5.0 MB |
| `corporate-ascent-portfolio-poster.jpg` | Poster for it, no caption. Same image as `corporate-ascent-poster.jpg` | 322 KB |
| `corporate-ascent-poster.png` | The same poster as a lossless PNG, 1920x1080. Use this as the image source if the site's image script makes its own AVIF and WebP | 994 KB |
| `corporate-ascent-tour.mp4` | **End-of-page video.** 2:27 tour of the actual game, no voiceover: on-screen captions, music and sound effects levelled to the music. Prep scenes are sped up | 9.7 MB |
| `corporate-ascent-tour-poster.jpg` | Its own cover: the game's 10-week route map with "The full tour", so it doesn't repeat the top video's town cover. PNG version alongside | 166 KB |
| `corporate-ascent-story.mp4` | 1:44 narrated walkthrough. Not placed on the page any more; the tour replaces it. Keep it for LinkedIn or a talk | 7.9 MB |

A 31 s social cut also exists (`design/videos-local/corporate-ascent-short.mp4`). It is for LinkedIn, not the case study.

Every person shown in the videos is fictional demo data from a local test server. No real student, PIN or passphrase appears.

## Where they go

The case study is `content/work/corporate-ascent/index.md` on branch `case/corporate-ascent` (this worktree). Videos sit in `content/work/corporate-ascent/video/`, and `site/scripts/copy-assets.mjs` copies any `video/...` file the Markdown names. The `:::video` block needs both `src` and `poster`. It renders muted with controls and `preload="none"`.

1. Copy the four files into `content/work/corporate-ascent/video/`, renamed:
   - `corporate-ascent-portfolio.mp4` to `ca-overview.mp4`
   - `corporate-ascent-portfolio-poster.jpg` to `ca-overview-poster.jpg`
   - `corporate-ascent-tour.mp4` to `walkthrough.mp4`
   - `corporate-ascent-tour-poster.jpg` to `walkthrough-poster.jpg`
2. **Main video, top of the page.** Jarell decided: the video replaces the hero image. Remove the line `![The class town on the instructor's screen. Demo data, local rehearsal build](img/town-instructor.png)` and put this block in its place:

   ```
   :::video{src="video/ca-overview.mp4" poster="video/ca-overview-poster.jpg" caption="Corporate Ascent in 49 seconds. Demo data, captions on"}
   :::
   ```
3. **Full tour, at the end.** Jarell wants the long no-voiceover tour at the end of the case study. The hidden prototype block already names `fallback="video/walkthrough.mp4"`, so the tour fills that slot. Until the prototype exists, add it as a normal video just above "What's next":

   ```
   :::video{src="video/walkthrough.mp4" poster="video/walkthrough-poster.jpg" caption="A full tour of the game in 2:27, no voiceover. Before, during and after class, then the town between classes"}
   :::
   ```
4. Run the site's tests and build, then check both videos play at desktop and 390 px wide, with the posters showing before play.

## Things to check with Jarell

- `walkthrough.mp4` (the tour) is 9.8 MB and only downloads on play (`preload="none"`). Its audio is levelled to about -16 LUFS since there is no voice.
- The poster and the video's on-screen text now use the game's own look: the Corporate Ascent logo, Jersey 20 and Jersey 15 (the game's fonts), the dusk colours, square panels with a 3 px stepped edge, and the town art at a whole-number zoom. All text on the poster is on a solid panel and passes WCAG AA (paper on panel is 9.96:1). Captions in the video stay in a plain sans-serif on purpose, for reading. Poster text: "A UX class that plays like a game", "Ten weeks. One class. One clock." and the four resources. The video's `caption` attribute is its accessible name, so keep it descriptive.
- Optional: the poster could also become the work-card preview (`preview: /img/preview-corporate-ascent.webp`). Ask Jarell first, because that changes the homepage and Work page too.
- Captions are burned into the video, so no separate caption track is needed. The voiceover is fully captioned, which covers muted autoplay and accessibility for speech. The music and sound effects are not described.
- Music is "Powerup!" by Jeremy Blake (YouTube Audio Library, no copyright). Add a credit line under the video or in the page footer if the licence asks for one.

## Remaking the videos

The edit is a Remotion project at `/Users/jarellalvarez/D3CorporateAscent/design/videos-local/remotion/`. Each cut has its own `src/story*.json` (script, footage spans, caption cues, sound effects) and render script: `npm run render`, `npm run render:short`, `npm run render:portfolio`. After a re-render, re-export with libx264 crf 28 and `-movflags +faststart` before copying it here.
