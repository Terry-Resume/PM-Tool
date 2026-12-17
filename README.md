# Projects

**Live: [terry-resume.github.io/PM-Tool](https://terry-resume.github.io/PM-Tool/)**

Project planning for a game studio: roadmap, Gantt timeline with a critical path, sprint board, burndown, retrospectives and flow metrics.

Built with React and Vite. All people, games and numbers are fictional.

## What it shares

- Tickets here show up as due dates in Calendar, rows in Analytics and workload in People
- The burndown view reads sprint spending from Finance
- Someone hired in People becomes a member of their project here
- A finished plan here moves the charts in Analytics

The coach chat is optional. It runs on a key the visitor enters, which stays in their browser and goes only to `api.anthropic.com`. Every other feature works without one.

## How the apps share data

This is one of twelve apps for Lantern Row Games, a fictional studio. They are all published under one address, so they share storage in the visitor’s browser. `studio/` answers `fetch('/api/…')` calls from that storage and tells every open tab when something changes. There is no server and no sign-in. Each visitor has their own copy of the data, and “Reset sample data” in the app menu restores the original.

Every repository carries the same `studio/` folder, so a change to it needs copying to the other eleven.

The other apps: [Calendar](https://terry-resume.github.io/Calendar-Scheduler/), [Documents](https://terry-resume.github.io/Document-Repo/), [People](https://terry-resume.github.io/HR-Tool/), [Assistant](https://terry-resume.github.io/Executive-Assistant/), [Job search](https://terry-resume.github.io/Job-Agent/), [Video](https://terry-resume.github.io/Video-Editor/), [Social](https://terry-resume.github.io/Social-Media-Dash/), [Finance](https://terry-resume.github.io/burnrate-finance/), [Analytics](https://terry-resume.github.io/prism-analytics/), [AI quality](https://terry-resume.github.io/PRD/), [Legal](https://terry-resume.github.io/Legal-Agent/).

## Run it

```bash
npm install
npm run dev
npm run build
```

Run on its own, an app works with its own copy of the sample data. Pushing to `main` publishes the site through GitHub Actions.
