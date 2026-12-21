# Projects

**Live: [terry-resume.github.io/PM-Tool](https://terry-resume.github.io/PM-Tool/)**

Project planning for a game studio: roadmap, Gantt timeline with a critical path, sprint board, burndown, retrospectives and flow metrics.

Built with React and Vite. All people, games and numbers are fictional.

## The problem

A small studio runs three games with one producer. The questions that matter each week are "will we hit the playtest?" and "who is overloaded?", and most tools answer them only after someone builds a report. Ticket tools know story points but not dates; Gantt tools know dates but not velocity.

## Who it's for

The producer or studio lead who plans sprints and answers to the founder and to publishers.

## Key product decisions

- **Health says why.** The project health badge names the one signal that decided it, such as "Sprint 3: 13 points behind the ideal line", so "Off track" is never a mystery.
- **Forecasts come from velocity, not from estimates.** A milestone's forecast is remaining points divided by the average of the last three sprints. "At risk" means within a week of the date; "Off track" means later than that.
- **Capacity counts time off.** Each person's points per sprint shrink with the days they are away, so "overbooked" warnings match reality.
- **AI is optional.** The coach chat runs only on a key the visitor brings. Every number on screen comes from plain rules and is covered by tests.

## What I left out

- Integrations with Jira or Linear. The suite's shared store stands in for them.
- Multi-team portfolio budgeting. Finance owns money; Projects only reads sprint cost.

## How I'd measure it

- Forecast accuracy: milestone forecast date against the date it actually shipped.
- Share of "Needs attention" items acted on within two days.
- Time a producer spends preparing the weekly status update, before and after.

## What it shares

- Tickets here show up as due dates in Calendar, rows in Analytics and workload in People
- The burndown view reads sprint spending from Finance
- Someone hired in People becomes a member of their project here
- A finished plan here moves the charts in Analytics

The coach chat is optional. It runs on a key the visitor enters, which stays in their browser and goes only to `api.anthropic.com`. Every other feature works without one.

## How the apps share data

This is one of twelve apps for Lantern Row Games, a fictional studio. They are all published under one address, so they share storage in the visitor’s browser. `studio/` answers `fetch('/api/…')` calls from that storage and tells every open tab when something changes. There is no server and no sign-in. Each visitor has their own copy of the data, and “Reset sample data” in the app menu restores the original.

Every repository carries the same `studio/` folder, so a change to it needs copying to the other eleven.

The twelve apps, with the repository each one lives in:

| App | Repository | What it does |
| --- | --- | --- |
| **Projects** (this app) | `PM-Tool` | Roadmap, Gantt, sprints, burndown and project health |
| [Calendar](https://terry-resume.github.io/Calendar-Scheduler/) | `Calendar-Scheduler` | Meetings, availability and time-zone-aware booking |
| [Documents](https://terry-resume.github.io/Document-Repo/) | `Document-Repo` | Design docs, policies and templates with a naming rule |
| [People](https://terry-resume.github.io/HR-Tool/) | `HR-Tool` | Roster, hiring, onboarding, agreements and compliance |
| [Assistant](https://terry-resume.github.io/Executive-Assistant/) | `Executive-Assistant` | Action items, and follow-ups pulled from meeting notes |
| [Job search](https://terry-resume.github.io/Job-Agent/) | `Job-Agent` | The candidate side of hiring: openings scored against a profile |
| [Video](https://terry-resume.github.io/Video-Editor/) | `Video-Editor` | Edit plans, clips and captions from a transcript |
| [Social](https://terry-resume.github.io/Social-Media-Dash/) | `Social-Media-Dash` | Content pipeline, schedule and reach |
| [Finance](https://terry-resume.github.io/burnrate-finance/) | `burnrate-finance` | Burn, runway, budget against actual, and what-if runway |
| [Analytics](https://terry-resume.github.io/prism-analytics/) | `prism-analytics` | Self-serve charts and reports |
| [AI quality](https://terry-resume.github.io/PRD/) | `PRD` | Tests and a ship gate for AI features |
| [Legal](https://terry-resume.github.io/Legal-Agent/) | `Legal-Agent` | A wording checklist for studio agreements |

Open any app and choose **How these apps connect** in the top bar for a three-step tour.

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

Run on its own, an app works with its own copy of the sample data. Pushing to `main` publishes the site through GitHub Actions.
