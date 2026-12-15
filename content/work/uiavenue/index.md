---
title: Making business analytics make sense
slug: ui-avenue
company: UI Avenue
role: Founding Product Designer
timeline: Jun 2019 to Apr 2021
team: CEO and back-end developer, front-end developer, marketers
summary: A reporting app that makes Google Analytics readable for shop owners.
status: draft 3, for Jarell's review. 2026 revisit rebuilt from his editorial copy and decision record. The 2019 text is unchanged
order: 3
tags: [Analytics, Founding designer, Shopify apps]
preview: /img/preview-ui-avenue.webp
---


:::glance
- **Problem:** Google Analytics is confusing and gives shop owners data without a clear purpose.
- **What I did:** Led the design: research, onboarding, wireframes, the design system and the final product.
- **What changed:** An analytics app for Shopify owners that turns the data into reports a busy owner can read.
- **Where it stands:** Launched. When the pandemic hit in 2020 the company needed less design support, and I stayed on until April 2021.
:::

## Revisiting UI Avenue in 2026

I went back to my 2019 case study and found a critique I'd written about a competitor. They'd put just about every piece of data a store owner could ask for into two columns on their homepage.

Then I opened my own designs.

How far would I actually scroll through this dashboard if I had a store to run?

<figure class="proto avenue-rev avenue-top"><div class="av-stage"><div class="proto-set"><div class="mk-browser"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i><span>avenue.demo</span></div><div class="mk-screen" style="--w:1440;--h:1000"><video class="rev-v" controls playsinline preload="none" poster="/work/uiavenue/video/intro-poster.jpg" aria-label="Revisiting Avenue in 2026: a 37 second preview with my voiceover, captions, sound effects and music." width="1440" height="1000"><source src="/work/uiavenue/video/intro.mp4"><p>This browser can't play the video. <a href="/work/uiavenue/video/intro.mp4">Download it</a>.</p></video></div></div><div class="mk-phone"><div class="mk-screen" style="--w:390;--h:844"><video class="av-loop" muted loop playsinline preload="none" poster="/work/uiavenue/video/phone-poster.jpg" aria-label="Avenue on a phone: the overview, the assistant and the first product photo. No sound." width="390" height="844"><source src="/work/uiavenue/video/phone-clean.mp4"></video></div></div></div></div><figcaption>A 37 second preview with my voiceover, captions in the video. Beside it, the same store on a phone. Music: "Voyager 1" by John Tasoulas. <a href="/prototypes/avenue/" target="_blank" rel="noopener">Try the prototype full screen</a>.</figcaption></figure>

[Skip to where it started in 2019](#where-it-started-2019)

## Why I changed the brief

We built UI Avenue to help Shopify store owners make sense of Google Analytics. I was the founding product designer, working part time alongside our developers. We launched the app. We'd planned to follow up with interviews, usability testing and customizable reports. When the pandemic changed how much design support the team needed, most of that work stayed on the list.

Seven years later, I wanted to get the original dashboard working again so people could try it in my portfolio. I still had screenshots, wireframes, icons and pieces of the design system. I couldn't find the original dashboard file.

Rebuilding it meant deciding what belonged on the screen all over again. I liked a lot of the individual cards. What bothered me was how much of the page I had to take in before I could decide what to do.

So I gave myself three questions to answer, in order.

1. **What needs my attention?**
2. **How am I performing?**
3. **How healthy is my business?**

:::carousel{caption="The same product, seven years apart"}
![Desktop screens of the 2019 UI Avenue Analytics app on a blue background: executive report, sales dashboard, KPI and customer pages.](img/screen-12.jpg "2019. A collage of the original desktop screens. Reports, charts and alerts all compete for the first look.")
![2026 Avenue store overview: three products that need photos at the top, then net revenue, orders, conversion and average order value, a revenue trend and a business health card.](img/avenue-overview.png "2026. The overview reads top to bottom: what needs attention, how the store is performing, then how healthy it is.")
:::

That order put three missing product photos ahead of $53,885 in net revenue.

## Why the photos come first

The original app had alerts, insights and a grade report. I wanted to keep the part that helped an owner spot a problem and go one step further. If I can tell you which products need a photo, how much of that work can you finish right here?

In the prototype, Northline Supply has five products. Two have photos. I can open the Ridge Canvas Tote, check the suggested image against the product and confirm it. The count moves to three out of five. The next product comes up in the same panel.

<figure class="loop tall"><video class="av-loop" muted loop playsinline preload="none" poster="/work/uiavenue/video/loop-photos.jpg" aria-label="Reviewing the Ridge Canvas Tote's suggested photo, adding it, then the Dune Trail Bottle opening in the same panel." width="840" height="1000"><source src="/work/uiavenue/video/loop-photos.mp4"></video><figcaption>The suggested photo is a candidate. I check it against the product name and stock code, add it, and the bottle slides into the same panel.</figcaption></figure>

There's a small detail here I care about. I can finish all three photos and November's sales stay exactly where they were. I changed the catalogue today. I have no idea what those photos would have done for sales last month.

## How much can I take off the page?

I could make the dashboard shorter pretty quickly by hiding everything behind a click. Then I'd have to keep opening things to compare them.

I kept net revenue, orders, conversion rate and average order value together. Selecting a card opens one shared area underneath. I can switch from orders to conversion and keep the dates in place. The business grade is still there if I want a broader read.

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/uiavenue/video/loop-conversion.jpg" aria-label="Selecting Orders, then Conversion rate. One shared panel underneath updates with the benchmark, high and low days." width="1220" height="560"><source src="/work/uiavenue/video/loop-conversion.mp4"></video><figcaption>One shared area for whichever card I pick. The other numbers stay put, so I can still compare.</figcaption></figure>

One of my favourite ways to try this is to take November 12 out of the report.

| Northline Supply | All of November | Without November 12 |
| --- | ---: | ---: |
| Net revenue (CAD) | $53,885 | $51,812 |
| Orders | 884 | 854 |
| Conversion rate | 2.69% | 2.70% |

Revenue drops. Orders drop. Conversion goes **up**.

That's where I wanted a little more help than a green arrow could give me. I can preview the change before applying it. If I apply it, the chart leaves a gap on the 12th. A day I chose to leave out is different from a day with zero orders.

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/uiavenue/video/loop-calendar.jpg" aria-label="Opening the date picker, unselecting November 12, previewing $51,812 and 854 orders, then applying it. The cards update to 29 selected days." width="940" height="640"><source src="/work/uiavenue/video/loop-calendar.mp4"></video><figcaption>The preview shows the new totals while the dashboard behind it keeps the full month. Nothing changes until I press Apply.</figcaption></figure>

## Where did 2.69% come from?

Back on the full month, I can ask that question from the conversion card. Avenue already knows which dates I'm looking at. It shows me the 884 orders and 32,873 sessions behind the percentage, with a way back to the same report.

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/uiavenue/video/loop-assistant.jpg" aria-label="The Avenue assistant explaining conversion rate: 884 orders divided by 32,873 sessions gives 2.69%, with a link back to the report." width="1020" height="760"><source src="/work/uiavenue/video/loop-assistant.mp4"></video><figcaption>The question starts from the card, so the assistant already has the metric and the dates. The reply is labelled as simulated.</figcaption></figure>

I wanted Avenue to flag an issue even if I didn't know to ask about it. Once I had a question of my own, I wanted to follow it without having to describe the screen I was already on. That's why I kept both recommendations and an assistant.

The replies are simulated using the fictional store's data. I wanted to see what information the assistant would need to carry from one screen to the next.

## What I kept from the original

In 2019, I spent a surprising amount of time in Sketch figuring out how cards of different sizes could sit together. In 2026, I wanted the person running the store to have some say in which cards were worth keeping.

You can skip setup and start with my four picks, change which numbers you see or bring the defaults back. If you take a card off the overview, you can still get to its report.

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/uiavenue/video/loop-customize.jpg" aria-label="Opening Customize dashboard, hiding average order value, and the remaining cards filling the space." width="1440" height="1000"><source src="/work/uiavenue/video/loop-customize.mp4"></video><figcaption>Hiding average order value. The other cards fill the gap, and its report is still one click away.</figcaption></figure>

I also tried two visual directions in the browser. I kept the store, numbers and tasks the same so I could compare how each version handled a dense chart or a recommendation. I chose Avenue, with slate surfaces, cobalt accents and the original mark. It opens in dark mode and has a light option.

## The part that felt slow

I tried fading the dashboard in, moving between states and revealing sections in sequence. When I combined them, the whole page looked like one big swipe. I spread the cards further apart and suddenly I was waiting for my own dashboard to finish loading.

| Pass | What I noticed |
| --- | --- |
| First blend | Cards started 39 ms apart with the same movement, so the page read as one big swipe. |
| Rhythm | 155 ms between cards made the order obvious, but the opening stretched to 2.1 seconds and felt stiff. |
| Flow | Each card's label, number and trend moved as one unit. About 1.2 seconds. The photo review still felt slow. |
| Quick | The whole opening finishes in about 0.67 seconds, and the photo panel opens in 155 ms instead of 285 ms. |

<figure class="loop"><video class="av-loop" muted loop playsinline preload="none" poster="/work/uiavenue/video/loop-intro.jpg" aria-label="The Avenue overview opening: photos, then each card arriving with its label, number and trend, finished in about two-thirds of a second." width="1440" height="1000"><source src="/work/uiavenue/video/loop-intro.mp4"></video><figcaption>The Quick pass. Each card arrives as one unit, photos first, and it's done in about two-thirds of a second.</figcaption></figure>

The photo review made it obvious. I had three products to get through. Why was I watching the panel open three times?

I kept the panel open and changed the photo inside it. On the overview, each number now arrives with its label and trend. The cards still follow one another, but the whole opening takes about two-thirds of a second. Any click, key press or scroll finishes it early, and it doesn't play at all if you've turned on reduced motion.

## What fits on a phone?

In an early phone layout, the second row of numbers was cut off. I wanted to be able to check the store, see what needed attention and read all four numbers before scrolling to the chart. I made room for those first. The full report is still a tap away.

![Avenue on a phone: the store overview with three products that need photos, then all four numbers in two rows above the bottom navigation.](img/avenue-phone.png "All four numbers fit before the chart. The logo that takes you home also grew from a 20px tap target to at least 44px.")

## Try the 2026 prototype

<figure class="proto avenue-rev"><div class="mk-browser"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i><span>avenue.demo</span></div><div class="mk-screen" style="--w:1440;--h:1000"><video class="rev-v" controls muted playsinline preload="none" poster="/work/uiavenue/video/walkthrough-poster.jpg" aria-label="Avenue walkthrough: fixing three product photos, exploring November's report and conversion rate, then the same overview on a phone. 57 seconds, no sound." width="1440" height="1000"><source src="/work/uiavenue/video/walkthrough.mp4"><p>This browser can't play the video. <a href="/work/uiavenue/video/walkthrough.mp4">Download it</a>.</p></video></div></div><figcaption><strong>57 seconds · No sound.</strong> Review three product photos, explore November's conversion rate and see how the overview fits on a phone.</figcaption></figure>

<figure class="proto avenue-try"><div class="mk-browser"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i><span>avenue.demo</span><b class="mk-live">Live prototype, try it</b></div><div class="mk-screen" style="--w:1440;--h:1000"><iframe src="/prototypes/avenue/" title="Clickable UI Avenue Analytics 2026 prototype" loading="lazy"></iframe></div></div><figcaption><a href="/prototypes/avenue/" target="_blank" rel="noopener">Open it full screen</a>.</figcaption></figure>

Try leaving November 12 out of the report, then restore the full month and ask Avenue to explain the conversion rate. Northline Supply is fictional. Your changes can stay in this browser and won't affect a real Shopify store.

## What I'd test next

I put the photos first because there's something the owner can do about them. I'd still want to sit down with Shopify merchants and see what they look for first on a busy morning. If they go straight to sales, when does a missing photo deserve to interrupt that check?

That's the question I'd take into the next round of testing.

## Where it started (2019)

UI Avenue was a small team of developers, designers and marketers building apps for Shopify store owners. Our first product was an analytics app that turned Google Analytics into reports a busy owner could read. I was the founding product designer, working part time from June 2019 to April 2021.

I started by auditing the two big analytics apps in the Shopify store, then turned the research into two personas: Sara, a digital strategist who hates analytics but still depends on it, and Richard, a CEO who hands his site to a freelancer. From there I sketched the daily report and alert cards on paper, mapped onboarding in seven stages and built the design system in Sketch. We launched the app.

:::carousel{caption="Highlights from the 2019 work"}
![Competitor's Shopify analytics homepage with a dark nav bar and two long columns of blue text links to every report.](img/screen-01.jpg "Better Reports in the Shopify admin. Sales, Orders and Visits each get a long list of links, with no hint of where to start.")
![Persona card for Sara, 24, a digital strategist, with photo, bio, goals, tech use, ideal experience and pain points.](img/screen-03.jpg "Sara wants decisions without digging through several sources. She hates analytics, but decisions still depend on it.")
![Two pages of hand-drawn wireframe sketches on dot grid paper: dashboard layouts on the left, a mobile homepage on the right.](img/screen-06.jpg "Early layouts for the daily report, Urgent and Insights cards, traffic charts and product tables.")
![Dark design canvas of components: indicator cards, bar, line and pie charts, and colour and shadow styles.](img/screen-09.jpg "Components are named by type, platform and variant, like indicator/desktop/KPI.")
![Mobile screens of the UI Avenue Analytics app: a sales chart, product tables, urgent and insight cards, and a fix-it checklist.](img/screen-13.jpg "The same system on mobile, with collapsible Urgent, Insights and Industry Benchmarks sections.")
:::

<details class="orig">
<summary>Read the original 2019 case study</summary>

What follows is the write-up from 2019, as I wrote it then.

## Overview (2019)

Shopify is empowering independent business owners everywhere, generating billions in sales every year. With award winning support, app store and experts, we’ve set out to help owners all across the world grow and connect with their customers. UI Avenue is a small company comprised of developers and designers who have worked at a digital marketing agency for years. We’ve set out to capitalize on this platform by building business’ brands by understanding their needs and growing their online presence with a better experience. We’ve created a business intelligence app aimed to solve the complexities of google analytics with a helpful data reporting system for business’ that actually make sense of data. **Problem:** Google Analytics is very confusing, and provides data without clear purpose.

## Exploring the Competition

Discovering who will use our app meant doing a deep dive into our competition. There were only two major players in the shopify store and both were highly rated, with hundreds of reviews.

:::carousel{caption="The two competitors in the Shopify app store"}
![Competitor's Shopify analytics homepage with a dark nav bar and two long columns of blue text links to every report.](img/screen-01.jpg "Better Reports in the Shopify admin. Sales, Orders and Visits each get a long list of links, with no hint of where to start.")
![Competitor Sales Report screen showing total sales of $118, a line chart with one spike and a row of summary metrics.](img/screen-02.jpg "Every figure is compared with the previous period and the previous year, and sales can be broken down by channel.")
:::

Our first competitor had 200+ reviews with a 4.5 rating but their homepage consisted of two columns listing every type of data out there and was a disheveled mess.

Our next competitor had a stronger dashboard experience, more features, organized site structures and gave users data that they needed in an organized fashion. Beyond the dashboard, their key features included:

- User Personas

- Goal Trackers

- Amazing Customer Support

- Industry Benchmarks

## Understanding Who Our Users Are

I consolidated my research into personas to ensure that my designs were focused on solving the problem and meeting my users’ needs. Humanizing the research helped me empathize and advocate for my user by digging down into motivations, frustrations, and their overall goals.

:::carousel{caption="The user personas"}
![Persona card for Sara, 24, a digital strategist, with photo, bio, goals, tech use, ideal experience and pain points.](img/screen-03.jpg "Sara wants decisions without digging through several sources. She hates analytics, but decisions still depend on it.")
![Persona card for Richard, 55, a CEO and guitar dealer, with photo, bio, goals, tech use, ideal experience and pain points.](img/screen-04.jpg "Richard hands his site to a freelancer. He needs product data and Google Analytics integration, and his pain point is ambiguous traffic.")
:::

## Roles and Responsibilities

As I mentioned earlier, we’re a very small company comprised of five marketers, designers and developers who’ve been in the digital marketing agency game for years. We’ve been acting as lean as possible, working closely on the Analytics app with each stakeholder since September 2019. I’ve been leading the design of Analytics app working closely with our CEO back end developer and our front end developer wizard part time. I’m also in charge of any future of other future apps or assisting where I’m needed.

## Understanding Our Scope

With a daunting start I needed to be knowledgeable in each aspect of an online business to provide them any value. Luckily for me researching is one of my favourite things to do. Our competition has a lot of strong features and it was my job to identify those traits and research why they chose to feature those things. I incorporated some clever features such as an alerts and insights cards that can help our users what’s going on at a glance or grade reports that combines all of our data into an easy to read feature. We plan to fully launch the app in February 2020. Because this is my side gig along with my full time work, I’ve had to sadly cut out some UX processes to ensure that my full time developers time is utilized to its fullest potential. This means that when the app is launched, I will dig into more UX workflows and try to make sure our app has the best experience I can make for the future.

## Process

Before I began anything, I established a Trello board to help keep myself organized and set reminders for any tasks that’s due.

![Trello board with columns of colour-coded task cards over a beach and tree branch background.](img/screen-05.jpg "Cards ran from design system and research through Working On, In Review and Finished, each with a 2019 due date.")

## Wireframing

By creating multiple wireframe iterations focusing on mobile and desktop and doing basic usability testing by getting feedback from the product stakeholders, I was able to help position us with a clear competitive advantage from the start. This was also where a majority of my brainstorming and understanding how the app started. I began to flush out different key features and how the user would interact with them. I find it easier to get all my thoughts down on paper where I can interpret things more clearly.

:::carousel{caption="Just a small portion of my wireframes"}
![Two pages of hand-drawn wireframe sketches on dot grid paper: dashboard layouts on the left, a mobile homepage on the right.](img/screen-06.jpg "Early layouts for the daily report, Urgent and Insights cards, traffic charts and product tables.")
![Hand-drawn sketches on dot grid paper: a mobile home screen, a paid social report, and a completed-alert and updates flow.](img/screen-07.jpg "Working out how an alert gets marked complete and turns into a logged update.")
:::

Just a small portion of my wireframes

## Understanding the Onboarding Process

During our onboarding process I’ve aimed to help users understand that we have solutions to their problems. “Customers with a positive perception of their onboarding experience are far less likely to churn within the first 21 days of using a new product” The first steps are reminders about the personal info that we’re grabbing and slowly asking users personal questions. Since our app takes a very long time to grab data from places like google analytics (unless their starting without it) our users will be given a loading bar and percentage outlining things that’s going on in the background so they’re not left alone. To further their experience, users will set up their trackable sales goals aka KPI’s (Key Performance Indicators). They’ll also be given access to the site while things are loading and seeing empty states acknowledging loading time. Prioritizing access to support during their set up and afterwards will help drive our mission to help users sort through their data and understand our app. As Julie Zhou, VP of Product Design at Facebook says: "No one cares about the thing you’ve designed until they get past the beginning"

![Onboarding flow in seven stages on the left and a hand-drawn onboarding storyboard on the right.](img/screen-08.jpg "Seven stages, from finding the app in Shopify to getting support. Users set KPIs and explore while their data loads.")

## Creating a Design System

I created my design system by establishing harmonious resizable layouts and testing our multiple variations of colours for charts and greys. Maintenance soon became a breeze with the help of Sketch add ons like Lazy Styles and Find and Replace Layers. The toughest challenge was creating consistent card designs, and once I ironed out how card sizes can be mixed and matched as per layout, designing for desktop was easily translated to mobile saving time.

:::carousel{caption="The design system"}
![Dark design canvas of components: indicator cards, bar, line and pie charts, and colour and shadow styles.](img/screen-09.jpg "Components are named by type, platform and variant, like indicator/desktop/KPI.")
![Dark design canvas of text styles, buttons, dropdowns, navigation and colour palette explorations.](img/screen-10.jpg "Text styles, form controls, navigation and the colour combinations I tested for charts and greys.")
:::

## Style Guide

I created a style guide ensuring each component is documented to ensure all of our stakeholders were kept up to date. Zeplin was a huge help when it came to exporting designs quickly to Dev.

![Style guide sheet with typography samples, a colour palette, colour ramps, button states and chart components.](img/screen-11.jpg "Type runs from a 48px hero down, on an 8pt grid. Each button variant notes when to use it.")

## Final Product

:::carousel{caption="The final product"}
![Desktop screens of the UI Avenue Analytics app on a blue background: executive report, sales dashboard, KPI and customer pages.](img/screen-12.jpg "Alerts like Products Missing Images open into a task checklist with personal notes.")
![Mobile screens of the UI Avenue Analytics app: a sales chart, product tables, urgent and insight cards, and a fix-it checklist.](img/screen-13.jpg "The same system on mobile, with collapsible Urgent, Insights and Industry Benchmarks sections.")
:::

## What happened next

We launched the app. The plan after that was to keep going: user testing, interviews, customizable reports, more personas. When the pandemic hit in 2020 the company needed less design support, so most of that work didn't happen. I stayed on until April 2021.

Overall this was the greatest challenge of my career up to that point, and I enjoyed every minute of it while learning so much. Communication with all the stakeholders from the start is the key to any project, and understanding the users' perspectives and doing plenty of research is incredibly important.

</details>
