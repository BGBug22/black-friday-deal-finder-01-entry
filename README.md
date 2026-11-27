[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/BGBug22/black-friday-deal-finder-01-entry/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/BGBug22/black-friday-deal-finder-01-entry/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# Ember Deals — Black Friday deal finder

A static deal finder for Black Friday and Cyber Monday 2026: 48 real deals
from Amazon, Walmart, Best Buy, Target, Newegg and B&H Photo. Every deal
names its product, its store, a link to the product at that store, its sale
price, its usual price, its discount, the moment its price was checked, and
the source the price was read in — plus an honest signal saying whether the
cut is a new low, a strong price, a solid deal, or just a routine sale.

## The site

- `app/` — the static site, no build step: `index.html`, `finder.js`
  (routes, search, filters, sorting), `render.js` (list and detail pages),
  `deals.js` (the 48 checked deals), `style.css`.
- Search by product, store or category, filter by category, store and
  minimum discount, sort by biggest discount, biggest saving, lowest price
  or name. Each deal has its own page at `#/deal/<id>`, and the same
  product at another store is compared on that page.
- Works on desktop and on a phone, with no network request: every file it
  loads lives under `app/`.

## How the deals were checked

Each price was read on the morning of 27 November 2026 from a named store
or a deals roundup that names the store (Redmond Pie's Black Friday 2026
tech deals, Benzinga via TradingView, 9to5Google, ComicBook and
TechResearchOnline). Prices move fast on Black Friday, so every card shows
its check time and source, and the detail page reminds shoppers to confirm
the price at checkout.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. `main.ts` (Node 22) hands the entry in:
it copies `app/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library.

## Entry

Built for the [black-friday-deal-finder-01](https://make.fun/c/black-friday-deal-finder-01)
competition on make.fun.
