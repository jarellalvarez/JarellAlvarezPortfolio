---
title: A game about learning to ask better questions
slug: corporate-ascent
company: Corporate Ascent 2.0
role: Product designer, instructor and builder
timeline: Four versions, latest released Nov 30, 2026
team: Solo, with Claude and ChatGPT as build partners
summary: A classroom game for my BCIT design classes, rebuilt so students practise client conversations from their own devices.
status: draft 1, for Jarell's review. Not reviewed yet, video not added yet
order: 4
tags: [Teaching, Game design, AI-assisted build]
stats:
  - value: "4 versions"
    label: "a Word doc, two Figma Make prototypes, then a dedicated app"
  - value: "13 of 21"
    label: "students said learning and improving skills is what motivates them"
  - value: "554 tests"
    label: "passing at release, plus two end-to-end staging walkthroughs"
---

![The class town on the instructor's screen. Demo data, local rehearsal build](img/town-instructor.png)

## Overview

Corporate Ascent is a game I designed and built for my BCIT UX/design classes. Each week students work through a design challenge, usually with me playing a demanding client, inside a small pixel-art world. Hearts, Credits and Tokens belong to the whole class.

Version 2.0 moves students from watching one shared laptop to taking part on their own phones and laptops.

{{stats}}

## It started on a flight to Korea

During my first semester teaching, I noticed students seemed more drained as the weeks went on. They could enjoy one design challenge, but bringing the same energy week after week was another story. On a flight to Korea, I started thinking about how to make that practice feel like it was building toward something.

I wanted students to get better at working with clients, not just at making good-looking screens. In my challenges, I play the client. Students have to ask questions, challenge their assumptions and clarify the goal together. It's also practice for the design challenges they'll meet in job interviews.

## What students told me

Three earlier feedback surveys captured 64 responses, and 56 rated their challenge Good or Excellent. So the challenges themselves weren't the problem. I wanted to know what would keep that going over ten weeks.

[JARELL] Please recheck 64 and 56 against the March 24, March 31 and April 14 workbooks before this goes live.

In a later survey of 21 responses, the top motivators were learning and improving skills (13) and working with classmates (11). The most requested improvement was seeing personal growth over time (8). Competition wasn't the main reason to play.

## Four versions, one classroom

| Version | What it was | What it taught me |
| --- | --- | --- |
| 1 | A Word document, run by hand | The format worked. Running it was all on me. |
| 2 | A static Figma Make page | Students liked having something to look at. |
| 3 | A customizable Figma Make version | More options meant more clicking during class. |
| 4 | A dedicated app, built with Claude and ChatGPT | Students take part from their own devices. |

The first three were all used in class.

[JARELL] Add the Word doc excerpt and the two Figma Make screens here, paired with the Before Class shot below.

## Running the game shouldn't be the job

Version 3 looked useful on paper. In class, I was clicking through boxes and juggling three different views. I was paying attention to the interface when I wanted to be listening to students.

So I moved setup into Before Class, where importing one challenge file fills in most of it ahead of time. The live screen became one view I can safely project. My private notes stay on a separate cheat sheet and never reach the shared screen or student devices. A timer hitting zero never moves the class on by itself. I decide when we move.

:::pair

![Before Class: the challenge comes in from a file, and the Ready rail says what still blocks Start](img/before-class.png)

![Live Class: one projectable view with the phase, timer and deliverables](img/live-class.png)

:::

## Designing for collaboration

Students sometimes struggled to get started or to know who was responsible for what. I added one-line role descriptions, a five-minute Team Huddle at the start, time for follow-up questions, and an earlier example of how to approach a challenge. In class I noticed less confusion at the start and better clarifying questions. Those are my observations, not measured learning gains.

I kept individual challenges alongside team ones, even though students tend to prefer working together. Recognizing individual effort fairly inside a team is still an open problem. I'm exploring a small baseline team reward with limited individual perks, rather than just handing out more points.

## A world worth coming back to

Inspired by the progression and meaningful choices in Slay the Spire, I designed a town with shared class resources, rewards and consequences the class can recover from. Students sign in on their own devices, pick a role, vote in the Shop and look back at past weeks in Archives.

The survey shaped the Shop too. Red Flag Review, which buys a moment of expert critique while the work can still change, replaced two overlapping items, and a Mystery Box was added with rules so Undo can't re-roll the prize.

:::pair

![The student town on a laptop, signed in as a fictional Test Student](img/student-town-desktop.png)

![The same town on a 390 px phone](img/student-town-phone.png)

:::

![Inventory shows class progress and recent weeks, so students can see where they've been](img/student-inventory.png)

## How AI fit in

AI helped me explore mechanics, turn recorded thoughts into structured decisions, prototype interfaces and iterate on the code. I supplied the rules, the visual direction and the teaching constraints. I tested each step on my own phone and laptop and redirected the build when it got too complicated.

Real devices kept catching things. Once, a new "Back to town" button passed review and tests, and a check at phone width showed it sitting off-screen.

## What's next

I released this version on November 30, 2026, after two staging walkthroughs and 554 passing tests. The tests are engineering evidence, not learning outcomes. The first class on student devices is next. I'll watch how easily students join and take part, whether they find useful feedback, and what still gets in the way, then compare that with their survey answers.

<!-- FIRST CLASSROOM PILOT (hidden until filled). Everything inside this comment is removed from the page and from the Ask Jarell content.
To publish: fill it in, then move the section out of this comment (delete this line and the closing line).

## First classroom pilot

December 1, 2026 · Set __ · first class on student devices

- Signed in on the day: __ of __ students. What blocked the rest: __
- Entered the town before class started: __
- Followed the live flow without help: __ (observed)
- Voting and feedback issues: __
- My setup time: about __ minutes (my estimate), compared with about __ before
- Survey aggregates (no individual answers): __

What I observed is listed separately from what students reported. One class isn't enough to claim a learning gain.

![Caption: instructor-only, privacy-cleared clip or still](img/pilot-still.png)

END OF PILOT SECTION -->
