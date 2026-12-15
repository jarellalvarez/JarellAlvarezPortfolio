---
title: A game about learning to ask better questions
slug: corporate-ascent
company: Corporate Ascent 2.0
role: Product designer, instructor and builder
timeline: Four versions, latest released Nov 30, 2026
team: Solo, with Claude and ChatGPT as build partners
platform: Web app for the projector, instructor laptop and student phones
summary: A classroom game for my BCIT design classes, rebuilt so students practise client conversations from their own devices.
status: draft 5, visual-first. For Jarell's review. Design system, flows, wireframes and pixel inspo still to come
order: 4
tags: [Teaching, Game design, AI-assisted build]
preview: /img/preview-corporate-ascent.webp
nudges:
  - at: version-3-too-much-flexibility-costs-time-and-effort
    say: "Version 3 had a lot of controls. Curious how I simplified them?"
    ask: "How did you simplify the instructor screens in Corporate Ascent?"
  - at: building-it-with-ai
    say: "Wondering how I used AI without it taking over?"
    ask: "How did you use AI to build Corporate Ascent?"
  - at: first-class-on-student-devices
    say: "One class isn't proof. Want to know what I'm watching next?"
    ask: "What are you looking at next in Corporate Ascent?"
stats:
  - value: "56 of 64"
    label: "earlier survey responses rated their challenge Good or Excellent"
  - value: "14 of 22"
    label: "students said learning and improving skills motivates them"
  - value: "8 students"
    label: "joined from their own devices in the first class, 7 before we started"
  - value: "3 views → 1"
    label: "version 3's Console, Desk and Projector became one projectable screen"
---

:::video{src="video/ca-overview.mp4" poster="video/ca-overview-poster.jpg" caption="Corporate Ascent in 49 seconds. Demo data, captions on. Music: Powerup! by Jeremy Blake"}
:::

:::glance
- **Problem:** Students enjoyed a single design challenge, but their energy dropped as the weeks went on.
- **What I did:** Turned weekly challenges into a shared class game, then rebuilt it four times.
- **What changed:** Setup moved before class, three instructor views became one, and students play from their own devices.
- **Where it stands:** Released November 30, 2026. First student-device class on December 1.
:::

{{stats}}

## Overview

Corporate Ascent is a game I designed and built for my BCIT UX/design classes. Every week students take on a design challenge, usually with me playing a demanding client, inside a pixel-art town where Hearts, Credits and Tokens belong to the whole class.

## The problem

### It started on a flight to Korea

![My notes from the flight: paths, a shop, bosses, and a rubric that rewards honest self-reflection](img/v0-flight-notes.png)

Students seemed more drained as the weeks went on. One challenge was fun. Ten weeks of them was harder. On the flight, I wrote down what a Slay the Spire version of my class could look like.

What I really wanted was better client conversations, not nicer screens. I play the client, so students have to ask questions, test assumptions and agree on the goal together.

:::quote{by="My flight notes"}
How engaged was the quietest in the room? Did quiet people feel heard?
:::

### What students told me

:::callout{tone=insight title="Survey of 22 students"}
**14** named learning and improving skills. **12** named working with classmates. Only **4** named competing. The top request was seeing their own growth over time (**8**).
:::

Three earlier surveys (64 responses) showed the challenges themselves landed: 56 rated them Good or Excellent. The problem was keeping that energy for ten weeks, without making competition the point.

## Four versions, one classroom

:::timeline
- **Flight notes** · The idea, the shop, the bosses · img/v0-flight-notes.png · #it-started-on-a-flight-to-korea
- **Version 1** · A written brief and the whiteboard, run by hand · img/v1-whiteboard.jpg
- **Version 2** · A rules page everyone could see · img/v2-hero.png
- **Version 3** · A customizable control panel · img/v3-console.png
- **Version 4** · A dedicated app on every device · img/student-town-desktop.png · #key-decisions
:::

### Version 1: a brief and a whiteboard

:::carousel{caption="My private challenge note, then students' questions for a 'redesign a door' brief"}
![A 20-minute planner brief with a hidden twist](img/v1-brief.png)
![A whiteboard of 16 client questions beside a door sketch](img/v1-whiteboard.jpg)
:::

Each challenge was a short note to myself: the brief, a hidden twist to reveal if students asked good questions, and what to look for. It worked, but running it was all on me.

### Version 2: a page everyone could see

:::carousel{caption="The first Corporate Ascent site, made in Figma Make with Slay the Spire as inspiration: rules, Health, the map and the Shop on one projectable page"}
![Home: a three-week map and legend, made in Figma Make](img/v2-hero.png)
![The weekly loop in seven steps, and the UX Habit](img/v2-weekly-loop.png)
![Challenge Health: three Hearts, five ways to lose one](img/v2-health.png)
![The example 10-week map, Week 1 to the Week 10 Final Boss](img/v2-map.png)
![The Shop: three random items a week, priced in Credits](img/v2-shop.png)
:::

Students finally had a shared picture of the game. I still ran the timer in a separate tab.

:::video{src="video/class-v2-sept.mp4" poster="video/class-v2-sept-poster.jpg" caption="September 2026. Version 2 on the projector, Google timer in a second window"}
:::

:::quote{by="Version 2 rules page"}
The drawing communicates the decision. The drawing is not the decision.
:::

### Version 3: too much flexibility costs time and effort

:::carousel{caption="Three instructor views, each full of controls"}
![Console: map, brief, twist, run sheet and timer in one view](img/v3-console.png)
![Desk: timer, run sheet, quick capture and Health controls](img/v3-desk.png)
![Projector: Hearts, Credits, Tokens and an 11-tab strip](img/v3-projector.png)
:::

Everything was editable. In class, I was switching between Console, Desk and Projector instead of listening to students. The projector view alone had an 11-tab strip for me to manage.

:::callout{tone=insight title="What worked in version 3"}
Students really liked the voting. It was the mechanic I kept, and in version 4 they vote from their own devices.
:::

## Key decisions

### One screen while teaching

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/corporate-ascent/video/loop-ready.jpg" aria-label="Before Class with demo data. Confirming Week 8 clears the last red item, and the Ready rail switches to Ready: press Start class." width="1920" height="930"><source src="/work/corporate-ascent/video/loop-ready.mp4"></video><figcaption>Before Class. One confirm clears the last blocker, and the Ready rail says Start is safe. Demo data.</figcaption></figure>

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/corporate-ascent/video/loop-phase.jpg" aria-label="Live Class with demo data. Pressing Next moves the class from Team Huddle to Press Conference, and the timer resets to 10:00." width="1920" height="1200"><source src="/work/corporate-ascent/video/loop-phase.mp4"></video><figcaption>Live Class. One projectable view: the phase, the timer and the deliverables. Pressing Next moves the class on. Demo data.</figcaption></figure>

Setup moved to Before Class, where one challenge file fills in most of it. Live Class is a single screen I can project safely. Private notes stay on a separate cheat sheet. When the timer hits zero, nothing moves until I say so.

:::callout{tone=insight title="Decision: remove a step, don't add one"}
In a real class, End Week was blocked until I finished Health Review. Now End Week finishes it at the current Hearts, so a clean week can end at full Hearts.
:::

### Roles before rush

Teams struggled to get started or to know who owned what. I added one-line role descriptions, a five-minute Team Huddle, time for follow-up questions and an early worked example. After that, I saw less confusion at the start and better clarifying questions. That's my observation, not a measured learning gain.

:::quote{by="A student, end-of-term retro"}
Questions are important even if they are "bad."
:::

### A world worth coming back to

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/corporate-ascent/video/loop-town.jpg" aria-label="The class town with demo characters. The instructor walks toward the shop, clicks Mira, and her welcome opens: Looking for the brief? Your Mission Board follows you around the plaza." width="1920" height="1200"><source src="/work/corporate-ascent/video/loop-town.mp4"></video><figcaption>The town everyone shares. Click Mira, the plaza guide, and she points you to the Mission Board. Demo data.</figcaption></figure>

:::carousel{caption="The student side, on a laptop and a phone"}
![The student town on a laptop, as a fictional Test Student](img/student-town-desktop.png)
![The same town on a 390 px phone](img/student-town-phone.png)
![Inventory: class progress and recent weeks](img/student-inventory.png)
:::

Students sign in on their own devices, pick a role, vote in the Shop and look back at past weeks in Archives. The survey is reshaping the Shop too: Red Flag Review, a moment of expert critique while the work can still change, is replacing two overlapping items.

:::callout{tone=insight title="Decision: stakes the class shares, and can recover from"}
Hearts, Credits and Tokens belong to the whole class. Students can't vote for an item the class can't afford. Undo can't re-roll a Mystery Box either: in 200 test runs it gave four different prizes, so a box now keeps its first draw.
:::

:::callout{tone=note title="Decision: private by default"}
Students only see what I publish. No student emails are stored, and my notes never reach a student device or the projector.
:::

[JARELL] The first class still offered Friendly Manager in the Shop vote. Change "is replacing" to "replaced" once the swap is live.

:::callout{tone=note title="From the flight to the app"}
My flight notes scored teams on how close their self-rating was to mine. Version 2 turned it into a +1 Credit "Match", and it's still on the Inventory screen as Reflection matches.
:::

<!-- DESIGN SYSTEM + FLOWS (hidden until Jarell adds assets)
## Design system and flows
:::carousel{caption="Pixel-art inspiration, the game's design system, user flows and wireframes"}
![Original pixel-art inspiration](img/pixel-inspo-1.png)
![Design system: colour, type, UI frames and sprites](img/design-system.png)
![Instructor and student user flows](img/user-flows.png)
![Wireframes](img/wireframes.png)
:::
-->

## Building it with AI

AI helped me explore mechanics, turn voice notes into decisions, prototype screens and write the code. I brought the rules, the visual direction and the teaching constraints, and pulled the build back whenever it got too complicated. Before release it passed 554 automated tests and two staging walkthroughs. Real devices still caught what tests didn't, like a button sitting off-screen at phone width.

:::callout{tone=insight title="Two walkthroughs, eight findings"}
In the first staging walkthrough, two of the eight findings were the interface not explaining a state that was actually correct.
:::

## First class on student devices

:::video{src="video/class-v4-dec1.mp4" poster="video/class-v4-dec1-poster.jpg" caption="December 1, 2026. Running Health Review in version 4"}
:::

- Eight students joined from their own phones and laptops, seven before we started.
- Six took part in Inspiration nominations or the Shop vote.
- Five filled out the post-class survey.

### Second class: a harder brief

The second class was Design Me a Parking Lot. In Set F, 11 students signed in and 9 picked a role. Nine filled out the end-of-class survey.

:::callout{tone=insight title="Set F, week two, 9 survey responses (1 to 5)"}
Challenge **4.2**, ease **3.8**, motivation **3.9**. In week one the same three questions averaged **4.2**, **4.3** and **4.8** across both sets (6 responses).
:::

Ease and motivation were lower this time. It was a different group, a harder brief and a small sample, so I'm not reading it as a trend. What I told the class was to ask better questions earlier and get specific about the core problem and the context before they think about layout.

Set G played the same week, but its survey and week record didn't save, so these numbers are Set F only.

<!-- PROTOTYPE EMBED (hidden until built). See the prototype plan.
## Try it
:::prototype{src="https://REPLACE/corporate-ascent-demo/" title="Walk around the town, then run a week" fallback="video/walkthrough.mp4"}
:::
-->

:::video{src="video/walkthrough.mp4" poster="video/walkthrough-poster.jpg" caption="A full tour of the game in 2:27, no voiceover. Before, during and after class, then the town between classes. Music: Powerup! by Jeremy Blake"}
:::

## What's next

One short session isn't evidence of learning. Over the next few classes I'm watching how easily students join, whether they find their feedback in Archives, and how that matches what they say in the survey.

Still open: fair credit for individual effort inside a team. I'm exploring a small team baseline plus a few individual perks rather than more points.
