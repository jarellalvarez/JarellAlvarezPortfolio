# How to build a narrated portfolio film

The MakerSights film is the reference. The Tailscale adaptation shows how to keep its player and build a new story around a different task. Run the commands below from the portfolio’s site directory.

## 1. Start with the story

Read src/pages/makersights/film.astro and src/scripts/film.js together. The page supplies the buttons, transcript, case studies and accessible alternative actions. The script paints the canvas and coordinates the recording, interactions and player. The mattress simulation lives in src/scripts/film-physics.mjs and only belongs to MakerSights.

Start a separate page under src/pages/<name>/film.astro and a matching written version. Give each its own title and noindex. Leave campaign pages out of navigation and the sitemap. Only use material intended for public viewing. An unlisted URL does not restrict access.

## 2. Edit the voice before timing scenes

Keep the untouched recording outside the public directory. Remove abandoned takes, shorten distracting gaps and listen across each cut. Keep the speaker’s cadence. Check the final export through headphones and a phone speaker.

Write the spoken words in narration/<name>.md. Place a double-bracket cue before each visual change. Check the spelling of names and product terms against the script. Align words to the final recording and check sentence starts against real pauses.

For the original MakerSights approach, scripts/narration.mjs takes a page name and recording, aligns words with Whisper and mixes a score with an 800 ms lead. Run it only for a new page with that timing convention. Do not regenerate the supplied Tailscale audio with this command. It already has its own final timings.

## 3. Connect the timeline

The Tailscale example uses public/tailscale/narration.mp3 as its clock. Its 76.957 seconds begin without an extra music lead. The adjacent narration.json contains 19 visual cues, 32 caption phrases and 261 word spans in seconds. The captions.vtt file offers a portable caption track. The separate music.mp3 is a quiet cut of the original generated MakerSights score. The transcript control lets visitors switch music off.

In src/scripts/tailscale-film.js, chapters define where the eight scenes start. Match every chapter to a drawing function in DRAW. Use audio.currentTime for story changes and elapsed animation time only for idle motion. A scene can pause in the gap before the next sentence. Keep its last word audible. Recheck the boundaries at normal and double speed after any new recording.

## 4. Give the visitor something to do

Pair each canvas target with a real button. Each TASK supplies a prompt, an action, a completion check and feedback. Make it possible to skip a task, replay a scene and jump to the case studies. Keep the original optional microphone interaction at the opening only. Stop its stream as soon as the visitor leaves the opening.

The Tailscale scenes move from closing project tabs to trying Interview Prep, choosing a permission, limiting a portfolio edit, separating agents, correcting a sample summary, revoking access and exploring case studies. These are illustrations. No file permissions change.

## 5. Include a working project

Use a dedicated offline copy of the app with fictional or approved data. The Tailscale example uses public/tailscale/interview-prep.html. It has an isolated local database, three sample questions and no remote sync or live interview action. Pause the film before opening it. Keep the iframe mounted so the session survives, restore focus on close and resume only if the film had been playing.

## 6. Verify locally

Run npm test, then build with the portfolio’s normal local study configuration. Run npm run preview and open /makersights/film/, /tailscale/film/ and /tailscale/. Use a server that supports audio byte ranges. Test first play, microphone refusal, mute, background music, captions, seeking, task holds, skip, replay, keyboard controls and reduced motion. Check a phone and a desktop. Practise through a second card, return to the film and verify the time. Inspect the ending, every link, the noindex tags and the sitemap before release.

## 7. Put the work in a device

When Jarell mentions a project, use the actual app or approved case-study visuals in a phone or desktop mockup. The Tailscale pages share src/components/InterviewPhone.astro. Keep Close outside the app, support Escape and backdrop clicks, and return to the same spot. On the written page, let readers switch between the public screens in the laptop.
