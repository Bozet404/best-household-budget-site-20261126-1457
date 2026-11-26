[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Bozet404/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Bozet404/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Hearth Budget

A household budget site for the [make.fun best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).

Hearth Budget is a calm, working budget for a household: a dashboard for the
current month (income, spending, what is left, spending by category and
income against spending), a transactions ledger you can add to, edit and
delete, monthly limits per spending category with progress bars, recurring
bills with paid/unpaid state per month, savings goals you can add money to,
and six-month reports with a trend chart and a month-by-month table. Every
page reads from the same data, the data lives in the browser's local storage,
and you can export it as JSON, import a backup, or reset to the sample
household. It runs entirely from static files — no network requests, no
build step, no framework.

## Run it

Serve the `app/` folder with any static server and open it in a browser:

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080 in desktop Chrome, or at a phone's width.
All figures come from a seeded household ledger (June–November 2026) stored
in local storage; change anything and the change sticks after a refresh.

## Files

- `app/index.html` — the pages: Dashboard, Transactions, Budgets, Bills, Goals, Reports
- `app/style.css` — the warm paper-and-pine design, responsive to phones
- `app/js/store.js` — the single source of truth: seed data, localStorage, all changes
- `app/js/format.js` — money and date formatting helpers
- `app/js/charts.js` — small SVG bar charts, drawn with plain code
- `app/js/views.js` — one renderer per page, all reading from the store
- `app/js/app.js` — routing, forms, buttons, export/import/reset
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json`
- `test/cdp-test.mjs` — live test driver: serves the site, clicks every
  control in headless Chromium, and takes the screenshots
