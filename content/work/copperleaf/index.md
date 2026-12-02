---
title: Making Framework Designer easier to learn
slug: copperleaf
company: Copperleaf
role: Senior Product Designer
timeline: 6-month design cycle (at Copperleaf Mar 2021 to Jul 2024)
team: Product Manager, Dev Team Lead, Director of UX Research, Design Team
tools: Figma, Dovetail, Whimsical, Jira, Mural, Pendo
protected: true
presentation: https://www.figma.com/slides/B4cCrbsQKWG3zmHkcteTEt
summary: Research, three tested directions and a shipped guide for a complex enterprise tool.
status: draft 4, for Jarell's review
order: 2
tags: [Enterprise software, Research, No-code tool]
preview: /img/preview-copperleaf.webp
stats:
  - value: "23"
    label: "interviews and test sessions with internal users"
  - value: "23 to 3"
    label: "ideas sketched, then narrowed to three tested directions"
  - value: "3 months"
    label: "of developer time saved on the assistant's first version"
---


![Copperleaf Value screen showing Asset Risk Model - Thermal as a branching diagram of risk measures, with a description panel.](img/value-model.jpg "Value models like this are built in Framework Designer. New hires were slow to build demos with it.")

:::glance
- **Problem:** Framework Designer was powerful but hard to learn, so internal teams built slow, complex demos and clients got lost.
- **What I did:** Led design on a 6-month cycle: research, 23 ideas, three tested directions.
- **What changed:** A resource guide shipped in the product, and an assistant was tried through Pendo with no developer time.
- **Where it stands:** Usability baseline set (SUS 64.7) for measuring future changes.
:::

## Overview

Copperleaf makes decision software for people who manage critical infrastructure. Framework Designer is the part where a company defines what "value" means to them, so every investment gets scored the same way.

It was powerful and hard to learn. Our own customer success and tech sales teams struggled to build demos in it, and clients got lost watching them.

I led design on a 6-month cycle to figure out where people were getting stuck and what would help the most, the fastest.

{{stats}}

![Navigation Guide pop-up in Framework Designer linking foundations like value models to questionnaires and measures.](img/navigation-guide.jpg "Framework Designer was powerful but hard to learn. I designed this guide as a quick overview of how its sections link.")

**What came out of it**

- A resource map shipped inside the product
- A first version of a guided assistant, tried out through Pendo with no developer time, which saved an estimated 3 months of build
- A usability baseline (SUS 64.7) the team could measure future changes against

:::carousel{caption="The guide that shipped, and the research and wireframes behind it"}
![Framework Designer Guide flow diagram linking value models, questionnaires, formulas and measures, with definition cards below.](img/resource-guide.jpg "The resource map that shipped inside the product. I designed it as low-hanging fruit for explaining the logic of creating a value model from scratch.")
![Zoomed-out research synthesis board with pages of notes, grouped stickies, diagrams and a quadrant chart.](img/research-1.jpg "Research synthesis from the 6-month cycle, used to find where people were getting stuck.")
![Zoomed-out Figma canvas with two sets of connected prototype flows labeled Flow 1, 2 and 3.](img/wireframing.jpg "The three directions we tested, wired into prototype flows in Figma.")
:::

## The problem

Changing a value model used to mean writing C#. That made the technical team a bottleneck and meant consultants couldn't be trained on it.

Framework Designer fixed that on paper. In practice, new hires were slow to build demos, the demos came out too complex, and clients couldn't find the data they cared about.

:::quote{by="Internal user, research interview"}
It's really hard to make any changes to a questionnaire specifically, like maybe you need to remove a prompt or you need to change the order.
:::

Internal NPS for the tool ranged from -10 to +25.

We set targets up front: cut training time by 10%, cut time and frustration on client calls by 15%, and cut misclicks by 40%.

The timing mattered. Copperleaf was heading toward an IPO and wanted to package Framework Designer for clients. Our internal teams were the testing ground. If they couldn't use it comfortably, clients wouldn't either.

<!-- lock -->

## What made it hard

- I wasn't the knowledge owner. Value modelling is deep, and I had to learn it while designing for it.
- The users were split: technical and non-technical, senior and brand new.
- People build models in very different ways (copy and paste, from scratch, editing someone else's), so there was no single start and end point to design around.
- Anything new had to fit the existing design system.
- It was my first project at this scale.

The tension that ran through the whole thing was flexibility versus step-by-step guidance. Experts wanted freedom. New people wanted a path.

## Finding the real issue

The brief was broad: make the experience better for our CX users. I worked with the PM, dev lead and our Director of UX Research to turn that into a question we could answer.

> Where are users getting tripped up in Framework Designer's core workflow, and why?

![The process: a mix of triple diamond and dual-track agile](img/design-process.png)

**Round one: 13 interviews** to understand use cases and find the root cause. I documented everything in Dovetail, grouped it into themes, and prioritized the themes with the triad against the existing roadmap.

One theme kept coming up. Navigation was nested inside nested inside nested, and people felt lost.

**Round two: 10 contextual inquiry sessions in one week.** People shared their screen and ran real tasks in a test environment, then filled out a SUS questionnaire.

:::callout{tone=insight title="Baseline: SUS 64.7"}
A D-, and below 68 points to serious usability problems. Only **1** of 10 people completed the tasks. That confirmed the problem was real, not a feeling.
:::

## Decision 1: get 23 ideas out fast, then cut

I didn't want to polish one idea and defend it. I used a straw man approach: quick, rough UI pieces that people could react to and tear apart.

I sketched 23 solutions, tagged each one with the research finding that justified it, and took them to the PM and UX Research Director. We chose based on two things: slow adoption was hurting experienced users, and new users couldn't turn theory into practice. Shorter training time was the goal that served both.

Before going further, I showed the rough concepts to developers. I wanted to know what was feasible before anyone fell in love with something we couldn't build. That conversation opened up the potential for something more conversational, including integrating with bots.

Three directions made it through:

1. **Overworld map.** A visual map of the whole framework so you can see where you are and jump anywhere.
2. **Choose Your Own Adventure.** Step-by-step guides that walk you through a task in order.
3. **Clippy.** An assistant that sits beside the existing interface and helps in context.

## Decision 2: test all three and let users rank them

I built mid-fi prototypes of all three and tested them with 6 users over 4 days. Same scenario each time: create a prompt from scratch and add it to a questionnaire. Then each person ranked the three.

:::callout{tone=insight title="Users ranked the three directions (out of 18)"}
**Clippy assistant 15**, Choose Your Own Adventure **14**, Overworld map **7**.
:::

- **Clippy assistant: 15 out of 18.** Right amount of guidance without changing the UI they already knew.
- **Choose Your Own Adventure: 14.** Easy to follow, fewer mistakes, but they missed the normal menu.
- **Overworld map: 7.** Helpful once found, but the map button was hard to spot.

> Right amount of guidance again, without necessarily having to go down a completely different path with the UI.

The most visual idea came last. People didn't want a new interface. They wanted help inside the one they had.

The assistant won, with a catch: it was the least visual, so people couldn't see their progress. The fix was a hybrid that borrowed the map and a stepper from the other two.

## Decision 3: ship the small thing first, and skip the dev queue

Developer estimates put the assistant at up to 3 months for one developer. The map was about 1.

So we split it.

**First, the map.** Before handoff I presented it to the design team, and the feedback changed the direction late. The PMs and I realigned: the real need was helping people understand the framework, more than redesigning navigation. The map became a resource guide with overviews, diagrams and definitions. We kept it as a flat, static page on purpose to fit the budget and timeline, and reused a pattern from another Copperleaf product (help icon, hover card, full-page modal). It also set the pattern for other help resources that followed.

:::carousel{caption="The guide after design team feedback"}
![Design team feedback on the guide, notes in orange](img/design-team-feedback.jpg)
![Layout options explored after the feedback](img/layout-explorations.jpg)
:::

**Then the assistant.** The idea was a helper for building value frameworks, sitting inside the tool people already used. Instead of waiting for a dev slot, I used Pendo, which we already had, in two ways: to see how people were using Framework Designer today, and to put a first version of the assistant experience in front of them. No developer time, value to users right away. It also let us keep learning before committing engineering to a full build.

:::callout{tone=insight title="Decision: skip the dev queue"}
Developer estimates put the assistant at up to 3 months for one developer. Starting in Pendo saved an estimated **3 months** of build.
:::

![Pendo's Resource Center, shown here for reference. The assistant's first version used this pattern](img/pendo-resource-center.jpg)

## Results

- Resource guide shipped in the product
- First version of the assistant tried through Pendo, with about 3 months of dev time saved
- Three directions tested with users before any build: assistant 15, guides 14, map 7 (out of 18)
- SUS baseline of 64.7 set for measuring future changes

[JARELL] If you have any follow-up numbers against the three targets (training time, client calls, misclicks), they go here. Without them this section stays as is.

> You excelled in staying focused on the original problem, collaborating effectively, and aligning on solutions.
> Sharmeen, Design Manager, Copperleaf

## What I learned

**Ask sooner.** I wasn't the expert on value models. Asking is better than assuming, and there's no shame in it.

**Bring the design team in at every stage.** I waited until the end, and their feedback changed the direction right before handoff. It got resolved, but it caused a miscommunication between teams that didn't need to happen.

**Share research with developers as it comes in.** They wanted it, and their early feedback is what opened up the assistant idea.

A lot of this job turned out to be translating between people who each understood one part of the problem. Some days translator, some days therapist.

## Full presentation

This is the deck I present from. It has the full research, all three prototypes and the test sessions.

[Open the presentation in Figma]({{presentation}})
