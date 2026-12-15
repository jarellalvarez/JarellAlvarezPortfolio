---
title: Moving client hiring out of the inbox
slug: mavi
company: MAVI
role: Lead Product Designer
timeline: Apr 24 to May 6, 2026
team: Product Manager, Platform Lead, Sales, Customer Success, Co-Founder
protected: true
summary: A self-serve client portal, designed and aligned across five teams in under two weeks.
status: draft 2, for Jarell's review. Title is a placeholder
order: 1
tags: [AI-assisted hiring, Client portal, Product design]
preview: /img/preview-mavi.webp
stats:
  - value: "12 days"
    label: "from brief to high-fidelity screens ready for build"
  - value: "5 groups"
    label: "aligned on one direction: product, platform, sales, customer success, leadership"
  - value: "3 actions"
    label: "in the first release, with everything else deferred"
---


![High-fidelity MAVI candidate review screen with three candidate cards, a progress bar for review, interviews and agreement, and a confirmed interview card in purple.](img/hifi-candidates.png "The candidate review screen from the high-fidelity prototype. Clients review candidates, book interviews and see what is confirmed in one place.")

:::glance
- **Problem:** Clients ran hiring through email and manual coordination, and couldn't see where things stood.
- **What I did:** Led design of a self-serve client portal, from user flow to high-fidelity screens.
- **What changed:** The first release shrank to three actions, and five groups agreed on one direction.
- **Where it stands:** Designed and aligned in under two weeks (Apr 24 to May 6, 2026).
:::

## Overview

MAVI places talent with client companies. Clients were running the whole hiring process through email, manual coordination and a handful of disconnected tools. They couldn't see where things stood, and almost every step needed someone at MAVI to push it along.

I led design on a new client portal: one place to review candidates, book interviews, sign agreements and keep track of the people they've hired.

{{stats}}

**What I delivered**

- End-to-end design of the portal, from user flow to high-fidelity screens for the core flows
- An MVP scoped down to three actions: review candidates, schedule interviews, sign agreements
- A direction that the PM, Platform, Sales, Customer Success and our co-founder all signed off on before build

![Blurred user flow diagram with three labelled paths for new and returning users.](img/user-flow-blurred.png "I had to create a new user flow from scratch for new clients. Blurred for confidentiality. Decisions and screens are shared on request.")

![Core MVP flow diagram: Dashboard, Candidate, Interview and Agreement in teal, then Billing in grey.](img/mvp-flow.png "The first release stayed on three actions: review candidates, schedule interviews, sign agreements. Billing was deferred to the backlog.")

**What changed along the way**

- Removed a metric that looked helpful but would have created doubt for clients.
- Cut the main decision screen down to two choices.
- Dropped a guided, step-by-step flow. People act on whatever is urgent, so nothing is gated.
- Turned the post-hire area from a list into a working hub.

![Side-by-side wireframes of two MAVI client portal overview screens, Option A and Option B, with a note about users jumping by urgency.](img/dashboard-comparison.png "Users don't follow ideal flows, they jump based on urgency. The overview had to work for that, so Option B groups candidates, team and invoices into cards.")

**How success gets measured**

- How quickly new clients get set up
- How fast clients review and act on what they're sent
- Time between each step of the hiring process
- How much less the MAVI team has to follow up by hand, which is the main one

[JARELL] Results go here once the portal is live and measured. Ask me later.

![Before and after of the portal navigation, a dense boxed sidebar on the left and a lighter, more spaced one on the right.](img/navigation-comparison.png "The cards stay the same while the navigation gets lighter and the current item is easier to spot.")

## The high-fidelity portal

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/mavi/video/loop-cand.jpg" aria-label="From the overview, the cursor clicks View Candidates for Tax Manager. Candidate cards load with summaries, skills and an interview already confirmed, then Schedule Interview opens a date picker." width="1920" height="1200"><source src="/work/mavi/video/loop-cand.mp4"></video><figcaption>Reviewing candidates. One click from the overview, and scheduling an interview stays on the same screen.</figcaption></figure>

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/mavi/video/loop-team.jpg" aria-label="The cursor clicks Confirm Placement on the overview and lands on My Team, where Alicia shows 3 days left in her trial and Confirm Placement is the main button." width="1920" height="1200"><source src="/work/mavi/video/loop-team.mp4"></video><figcaption>My Team. Each placement shows its status and hours, with the next action as the main button.</figcaption></figure>

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/mavi/video/loop-tasks.jpg" aria-label="The cursor opens My Tasks, then filters to Urgent and then Due Soon. Each task card has one main button." width="1920" height="1200"><source src="/work/mavi/video/loop-tasks.mp4"></video><figcaption>My Tasks. Pending actions grouped by urgency, so the urgent ones are first.</figcaption></figure>

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/mavi/video/loop-invite.jpg" aria-label="The cursor opens Invite Colleagues, adds a suggested colleague, then continues to roles and permissions, where Interviewer is recommended." width="1920" height="1200"><source src="/work/mavi/video/loop-invite.mp4"></video><figcaption>Inviting a colleague. Suggested people first, then a recommended role instead of a wall of permissions.</figcaption></figure>

A clickable version of this prototype is in the full case study.

<!-- lock -->

## The problem

Hiring through MAVI worked, but it lived in inboxes. A client would get candidate profiles by email, reply with thoughts, go back and forth on interview times, then chase a contract. Nobody on the client side could answer "where are we?" without asking.

That cost three things: slower decisions, a disjointed experience, and a lot of MAVI's time spent nudging.

The brief was a self-serve portal that covers the whole hiring lifecycle and is simple enough for an MVP but can grow.

![User flow diagram with three paths: a new user from the invite email to reviewing candidates and booking an interview, a returning user after a temporary password, and a returning user signing in.](img/user-flow.png "I had to create a new user flow from scratch for new clients. New users, users coming back after a temporary password, and returning users all land on the same candidate review.")

:::timeline{label="The four decisions, in order"}
- **Decision 1** · Two versions, then merge · img/dashboard-comparison.png
- **Decision 2** · Take it to the people who talk to clients · img/scheduling-comparison.png
- **Decision 3** · Guide the decision, cut the rest · img/candidates-comparison.png
- **Decision 4** · The MVP is what you leave out · img/navigation-comparison.png
:::

## Decision 1: two versions, then merge

I started from the product spec and built a clickable first version: a modular, data-rich dashboard designed to scale.

Our PM built a parallel version at the same time, focused on what a client would realistically do in a first release.

:::callout{tone=insight title="Decision: merge the two"}
Mine was more complete. His was closer to how people would use it. We put them side by side, kept the strong components from mine and stripped the complexity his version showed we didn't need.
:::

![Side-by-side wireframes of two MAVI client portal overview screens, Option A and Option B, with a note about users jumping by urgency.](img/dashboard-comparison.png "Users don't follow ideal flows, they jump based on urgency. The overview had to work for that, so Option B groups candidates, team and invoices into cards.")

What came out of it:

- A dashboard built around 1 to 3 active candidates, not a dense overview
- Card-based, modular UI so it can grow later
- A simpler pipeline view
- Larger, plainer cards in My Team

## Decision 2: take it to the people who talk to clients

With the PM aligned, we took the wireframes to our Platform lead, Sales and Customer Success. I wanted to know if the design matched how clients behave, and what had to happen behind the scenes for it to work.

That session changed the product more than any other.

**Dashboards shouldn't force an order.** I'd designed a guided progression. The feedback was that clients would get confused if pushed through steps. People act on what's urgent. We moved to a dashboard where everything is visible and nothing is gated.

**The match score had to go.**

:::quote{by="Feedback session with Platform, Sales and Customer Success"}
A 20% match looks terrible and we cannot explain that to customers.
:::

I'd added it to help clients scan. It did the opposite. A number without an explanation creates doubt, and it competes with the client's own judgment. We removed it completely.

**Candidate cards are for triage.** The AI summary, skills and years of experience stayed. The card's job is to help you decide who to open, not to make the hire.

![Candidate cards before and after](img/candidates-comparison.png)

**Scheduling is a negotiation.** Clients needed to see time zones clearly and to offer their own availability when none of the candidate's times worked. I added both, plus a fallback to request more times or contact MAVI.

![Interview scheduling with time zones and a fallback](img/scheduling-comparison.png)

**My Team is where trust is kept or lost.** Customer Success pushed hard on this. Timesheets, trial status and ongoing feedback matter more after the hire than before it. My Team became the operational hub, with a "need more capacity" action to start a new hire.

## Decision 3: guide the decision, cut the rest

Engineering feedback and another round with the PM showed the candidate cards were still doing too much. View profile, give feedback, proceed, pass: four actions competing on every card.

:::callout{tone=insight title="Decision: four actions became two"}
I cut each card to two primary actions, proceed or pass. Viewing the profile moved to a hover, and feedback moved to a modal.
:::

Feedback prompts moved too, from right after scheduling to after the interview, when the client has something to say.

## Decision 4: the MVP is what you leave out

The first hi-fi pass felt heavy. Big elements, tight spacing, weak hierarchy in the navigation. Our co-founder's reaction was that it needed to feel lighter.

I reduced text sizes, opened up spacing and used subtle background color to separate navigation from content.

![Before and after of the portal navigation, a dense boxed sidebar on the left and a lighter, more spaced one on the right.](img/navigation-comparison.png "The cards stay the same while the navigation gets lighter and the current item is easier to spot.")

Scope got the same treatment. Billing, messaging and the advanced dashboard were all on the table.

:::callout{tone=insight title="Decision: three actions in the first release"}
We deferred billing, messaging and the advanced dashboard. The first version does three things: review candidates, schedule interviews, sign agreements.
:::

![Core MVP flow diagram: Dashboard, Candidate, Interview and Agreement in teal, then Billing in grey.](img/mvp-flow.png "The first release stayed on three actions: review candidates, schedule interviews, sign agreements. Billing was deferred to the backlog.")

I also stopped designing every screen in hi-fi. I picked the ones that would expose problems and align people: candidate pipeline, profile, feedback, scheduling, sign-up and navigation states.

## Where it stands

<figure class="proto"><div class="proto-set"><div class="mk-browser"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i><span>portal.mavi.app</span><b class="mk-live">Live prototype, try it</b></div><div class="mk-screen"><span class="mk-ghost" aria-hidden="true"></span><iframe src="/prototypes/mavi/" title="Clickable MAVI client portal prototype, desktop" loading="lazy"></iframe></div></div><div class="mk-phone"><div class="mk-screen"><iframe src="/prototypes/mavi/" title="Clickable MAVI client portal prototype, phone" loading="lazy"></iframe></div></div></div><figcaption>The clickable high-fidelity prototype on desktop and phone. Try inviting a colleague, opening a role from the sidebar, or starting a support chat. <a href="/prototypes/mavi/" target="_blank" rel="noopener">Open it full screen</a>.</figcaption></figure>

The designs were reviewed by product, engineering, platform and leadership and handed off for build.

[JARELL] This is where the dev story would go. Your call on how much to say. Options: leave it at "handed off", or one honest line like "The first build didn't match the designs, so development restarts later in 2026."

## What I learned

**A simpler version from someone else is a gift.** The PM's parallel build showed me where mine was solving for a future that hadn't arrived yet.

**Helpful numbers can hurt.** The match score looked like clarity. To the people who'd have to explain it, it was a liability.

**Alignment was the slow part, not design.** The work that moved things forward was getting five groups to the same understanding, with focused screens, recorded walkthroughs and one final review.
