[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/JACKETAGENT-ID/nurz-budget26-v2/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/JACKETAGENT-ID/nurz-budget26-v2/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Paycheck Planner — Weekly Household Budget

A household budget site built around the paycheck, not the month. The Rivera
household gets paid every Friday, so the whole site answers one question:
**will we make it to payday?**

## What it does

- **Dashboard** — the verdict up front ("Yes — but tight" / "Not yet — trim
  needed"), cash to spare on payday morning, bills due before payday, weekly
  envelopes and savings goals at a glance.
- **Paydays** — a December 2026 calendar with every Friday marked as payday,
  bills landing on their dates, and the next six paydays listed.
- **Bills** — the five bills due before Friday, 4 December, with amounts, due
  dates and a Mark paid button for each. Paying a bill moves its money out of
  cash on hand, so the forecast stays honest.
- **Envelopes** — five weekly spending envelopes (Groceries, Transport, Eating
  out, Fun money, Household) with spent-vs-budget bars and working
  "Spent $5 / $1" buttons. When an envelope is empty, spending stops until
  Friday.
- **Goals** — three savings goals (Holiday fund, New washing machine,
  Emergency cushion) with progress bars and an "Add $10 / $20 from cash"
  button that really moves the money.
- **Forecast** — the maths, line by line, plus a day-by-day balance chart from
  today to payday and a trim plan that closes a tight week (skip takeaway,
  pause fun money, hold household bits, no extra grocery runs).

Every figure is computed from `app/data.js`, so the totals always agree.
Ticks, spends and goal contributions are saved in the browser only
(`localStorage`) — nothing leaves the device.

## Run it

Serve `app/` with any static server and open `index.html`. No build step, no
network requests, no framework — plain HTML, CSS and JavaScript, system fonts
only. Works on desktop and on a phone.

## Hand-in

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit's vendored `vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built for the make.fun "Make the best household budget site"
bounty (best-household-budget-site-20261126-1457).
