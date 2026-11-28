# Friday Radar — Black Friday & Cyber Monday deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Unill12/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Unill12/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Built for the [make.fun bounty “Build the best real Black Friday deal finder”](https://make.fun/bounty/black-friday-deal-finder-01) ($250, top 20).

**About:** Friday Radar is a static deal-finder site for Black Friday & Cyber Monday 2026. It lists 37 real deals across Audio, TVs, Computing, Gaming, Smart home and Home & Kitchen — every price checked by hand on 28 Nov 2026 (10:30 WIB) in a deals source that names the store (9to5Toys, PC Guide, CNN Underscored, The Gadgeteer, AppleInsider and others). Each deal shows its product, store, store link, sale price, usual price, discount, $ saved, when it was checked and where it was read — plus an honest verdict on whether it is really a deal: **NEW LOW** (lowest price tracked), **STRONG DEAL**, **ROUTINE SALE**, or **INFLATED** (headline discount built on a reference price above the real street price). The board also compares the same product across stores, so you can see who is actually cheapest.

## Run it

```sh
node serve.ts          # serves app/ on http://localhost:8080
```

Open `app/index.html` in a browser, or serve `app/` with any static server. No build step, no network requests: the deals are data in `app/data.js`.

## What is in here

- `app/index.html` — the page shell (header, footer, methodology)
- `app/style.css` — the midnight-sale look (system fonts, no external assets)
- `app/data.js` — the 37 checked deals + cross-store price comparisons
- `app/views.js` — the HTML for cards, the toolbar, the compare tables, the detail page
- `app/main.js` — hash routes, live search, category/store/discount/verdict filters, sorting
- `screenshots/` — 4 real renders of the site (desktop board, new-lows filter, one deal, phone)
- `main.ts` — hands `app/` + `screenshots/` in and writes `dossier.json`
- `vendor/makefun-frontend.ts` — the make.fun dossier library, unchanged from the kit

## How the verdicts are decided

- **NEW LOW** — a source calls it the lowest price tracked (e.g. AirPods Pro 3 at $149, the first time under $169).
- **STRONG DEAL** — a genuine cut well under the usual price (e.g. Dyson V9, 55% off in Amazon's own ad).
- **ROUTINE SALE** — a small or everyday cut (e.g. Switch 2 bundle, 9% off — its first discount, but small).
- **INFLATED** — the headline % rests on a reference price above the price the product actually sells at (Samsung S90H: $2,699.99 reference vs a $1,897.99 reported street price).

Prices change fast during Black Friday — verify at the store before you buy. Friday Radar is independent and not affiliated with Amazon, Walmart, Best Buy or any brand listed.

## Entry

Built for the make.fun bounty `black-friday-deal-finder-01` ($250, top 20). License: MIT.
