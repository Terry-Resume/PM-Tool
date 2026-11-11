# Throughline — project planning for a game studio

Roadmap, milestones, backlog, sprint planning, a Kanban board, a draggable Gantt timeline, a RAID risk log and delivery
reports (velocity, burndown, say/do ratio, cycle time, bug flow) in one page. Milestone dates are forecast from real
velocity, so you can tell early whether a launch date is still reachable.

> Part of the **Kato.8 internal-tools suite** (ten tools plus the [`central-command`](https://github.com/Terry-Resume/central-command)
> hub), all built on [`@kato8/core`](https://github.com/Terry-Resume/kato8-core) for auth, model config and shared data.
> Throughline is the suite's standalone planner: no server, no accounts, nothing leaves the browser.

## Try it

Open `index.html` in a browser (or serve the folder with any static server), then choose **Explore a demo project**.
The demo is *Last Light*, a fictional lantern-lit action adventure with four sprints, three epics and milestones, 35
tickets, a blocked ticket, an overbooked teammate and a small risk log. Its people come from the suite's fictional studio
roster. Dates are relative to today, so the burndown and forecasts always look current.

## What it does

| Area | Notes |
| --- | --- |
| Roadmap and milestones | Epics over time; each milestone is forecast from the last three closed sprints |
| Backlog and sprint planning | Drag to rank; size a sprint against capacity net of time off; "fill to capacity" |
| Sprint board | Columns with a work-in-progress limit and blocked-ticket flags |
| Timeline | Draggable, snapping Gantt bars; dependency arrows turn red when dates conflict |
| Risks | RAID log (risks, assumptions, issues, dependencies) with a likelihood × impact matrix |
| Reports | Velocity, burndown, say/do, cycle time, bug flow; CSV export |

## How it is built

One self-contained `index.html` with no build step and no runtime dependencies.

- **Local only.** Projects are saved in the browser's `localStorage` (`throughline:v2`). There is no backend, no analytics
  and no API key. If the browser blocks storage, the app says so instead of silently losing changes.
- **Escaped everywhere.** Every user-supplied string goes through one `esc()` helper before it becomes markup. The tests
  load a ticket whose title, description and labels are hostile HTML and render every view.
- **Spreadsheet-safe export.** The CSV export prefixes cells that start with `=`, `+`, `-` or `@`, so a ticket titled like a
  formula cannot run when the file is opened in a spreadsheet.

## Tests

```bash
npm install
npm test     # jsdom: page loads cleanly, the demo project loads, all eleven views render, sprint arithmetic holds,
             # names match the suite roster in @kato8/core, hostile ticket text stays inert
```

## Known limits

- Data lives in one browser on one device. Clearing site data deletes it; there is no sync or sharing yet.
- The page loads the Instrument Sans font from Google Fonts. It falls back to the system font if that is blocked.
- Single-file by design, which keeps it easy to read and host but means no module-level unit tests of its internals;
  behaviour is tested through the page.

## License

MIT — see [LICENSE](LICENSE).
