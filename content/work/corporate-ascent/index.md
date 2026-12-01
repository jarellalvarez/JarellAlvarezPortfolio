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

![The class town on the instructor's screen. Demo data, local rehearsal build](img/town-instructor.png)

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
14 named learning and improving skills. 12 named working with classmates. Only 4 named competing. The top request was seeing their own growth over time (8).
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
![A 20-minute student planner brief with a hidden twist and what to look for](img/v1-brief.png)
![A whiteboard with 16 numbered client questions, from budget to accessibility, next to a door sketch](img/v1-whiteboard.jpg)
:::

Each challenge was a short note to myself: the brief, a hidden twist to reveal if students asked good questions, and what to look for. It worked, but running it was all on me.

### Version 2: a page everyone could see

:::carousel{caption="The first Corporate Ascent site: rules, Health, the map and the Shop on one projectable page"}
![Home: 'A design challenge adventure' with a hand-drawn three-week map and legend](img/v2-hero.png)
![The weekly loop in seven steps, and the UX Habit: organize, communicate, document, design for the user](img/v2-weekly-loop.png)
![Challenge Health: three Hearts and the five ways a team can lose one](img/v2-health.png)
![The example 10-week map, from Week 1 Challenge to Week 10 Final Boss](img/v2-map.png)
![D3 Procurement, the Shop: three random items a week, priced in Design Credits](img/v2-shop.png)
:::

Students finally had a shared picture of the game. I still ran the timer in a separate tab.

:::video{src="video/class-v2-sept.mp4" poster="video/class-v2-sept-poster.jpg" caption="September 2026. Version 2 on the projector, Google timer in a second window"}
:::

:::quote{by="Version 2 rules page"}
The drawing communicates the decision. The drawing is not the decision.
:::

### Version 3: flexible, and too much

:::carousel{caption="Three instructor views, each full of controls"}
![Console: map, brief, hidden twist, answers, run sheet, timer and class resources on one screen](img/v3-console.png)
![Desk: timer, run sheet, quick capture, rating and Health controls](img/v3-desk.png)
![Projector: week, Hearts, Credits and Tokens, plus an instructor strip of 11 tabs](img/v3-projector.png)
:::

Everything was editable. In class, I was switching between Console, Desk and Projector instead of listening to students.

## Key decisions

### One screen while teaching

:::pair

![Before Class: the challenge comes in from a file, and the Ready rail says what still blocks Start](img/before-class.png)

![Live Class: one projectable view with the phase, timer and deliverables](img/live-class.png)

:::

Setup moved to Before Class, where one challenge file fills in most of it. Live Class is a single screen I can project safely. Private notes stay on a separate cheat sheet. When the timer hits zero, nothing moves until I say so.

### Roles before rush

Teams struggled to get started or to know who owned what. I added one-line role descriptions, a five-minute Team Huddle, time for follow-up questions and an early worked example. After that, I saw less confusion at the start and better clarifying questions. That's my observation, not a measured learning gain.

:::quote{by="A student, end-of-term retro"}
Questions are important even if they are "bad."
:::

### A world worth coming back to

:::carousel{caption="The student side, on a laptop and a phone"}
![The student town on a laptop, signed in as a fictional Test Student](img/student-town-desktop.png)
![The same town on a 390 px phone](img/student-town-phone.png)
![Inventory: class progress, reflection matches and recent weeks](img/student-inventory.png)
:::

Students sign in on their own devices, pick a role, vote in the Shop and look back at past weeks in Archives. The survey is reshaping the Shop too: Red Flag Review, a moment of expert critique while the work can still change, is replacing two overlapping items.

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

## First class on student devices

:::video{src="video/class-v4-dec1.mp4" poster="video/class-v4-dec1-poster.jpg" caption="December 1, 2026. Running Health Review in version 4"}
:::

- Eight students joined from their own phones and laptops, seven before we started.
- Six took part in Inspiration nominations or the Shop vote.
- Five filled out the post-class survey.

<!-- PROTOTYPE EMBED (hidden until built). See the prototype plan.
## Try it
:::prototype{src="https://REPLACE/corporate-ascent-demo/" title="Walk around the town, then run a week" fallback="video/walkthrough.mp4"}
:::
-->

## What's next

One short session isn't evidence of learning. Over the next few classes I'm watching how easily students join, whether they find their feedback in Archives, and how that matches what they say in the survey.

Still open: fair credit for individual effort inside a team. I'm exploring a small team baseline plus a few individual perks rather than more points.
