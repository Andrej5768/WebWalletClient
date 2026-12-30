# WebWallet Client

Web client for the [WebWallet](https://github.com/Andrej5768/WebWallet) personal finance API: accounts,
transactions and recurring payments, envelope budget, bank and broker imports, reports and analytics, goals,
investments and taxes.

React + TypeScript on Vite, [Mantine](https://mantine.dev) components, TanStack Query, React Router,
i18next (Ukrainian and English), an API client generated from the backend OpenAPI spec
([openapi-typescript](https://openapi-ts.dev) + openapi-fetch), Vitest and Playwright.

## Development

Requirements: Node.js 22.12+ (see `.nvmrc`) and the backend running on `http://localhost:8080`
(`docker compose up` or the `local` profile, see the backend README).

```bash
npm ci
npm run dev          # http://localhost:5173, /api is proxied to the backend (API_URL overrides it)
```

The browser talks to the API on the same origin: Vite proxies `/api` in development and the reverse proxy does
it in production. The access token is kept in memory only; the refresh token is an HttpOnly cookie set by the
backend, so a page reload starts with `POST /api/v1/auth/refresh`.

| Command                                               | What it does                                                                                                                                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run api`                                         | Downloads the spec from the backend `dev` branch into `src/api/openapi.json` and regenerates `src/api/schema.d.ts` (`OPENAPI_SOURCE=../WebWallet/api/openapi.json` uses a local file) |
| `npm run lint`, `npm run format`, `npm run typecheck` | ESLint, Prettier, TypeScript                                                                                                                                                          |
| `npm test`                                            | Unit and component tests (Vitest, Testing Library)                                                                                                                                    |
| `npm run e2e`                                         | End-to-end tests (Playwright) against the production build                                                                                                                            |
| `npm run build`                                       | Production build into `dist/`                                                                                                                                                         |

CI runs all of the above on every push; the `api-drift` job reports when the backend spec moved ahead of the
committed copy.

### Looking at the pages

`npm run screens` draws the main pages (overview, transactions, accounts, budget, imports, sign-in) as full-page
PNG files in `screens/`, which Git ignores. The data is an invented heavy account from `e2e/heavy/`: nineteen
accounts with long names in three currencies, a year of transactions, a budget with overspent envelopes, a
connected bank. The backend is not needed; the date is fixed, so two runs give the same pictures.

Each page is drawn in the light and the dark theme, in Ukrainian and English, 360 and 1280 pixels wide; the empty
and the failed state of transactions and accounts once each. A file is named
`<page>-<state>-<theme>-<language>-<width>.png`, for example `budget-heavy-dark-uk-360.png` or
`accounts-error-light-uk-360.png`, and `-g` picks by that name:

```bash
npm run screens                                  # everything, 52 files
npm run screens -- -g accounts                   # one page
npm run screens -- -g budget-heavy-dark-uk-360   # one file
```

The pictures are for looking at, not for comparing: none are committed. A list that scrolls inside the page (the
budget table on a wide screen) is drawn as far as it shows without scrolling.

The same pages are checked by [axe](https://github.com/dequelabs/axe-core) in `e2e/a11y.spec.ts`, part of
`npm run e2e`: a violation rated serious or critical fails the build. Violations that wait for a design decision
are listed there by page and rule, with the reason.

## Design

Mockups of every screen (light and dark themes) are kept as a design canvas. Main decisions:
minimal technical style, cobalt accent `#0D52A8`, dark background `#2B2B2B`, warnings `#FFF9EC` / `#EEA94A`,
expenses red and income green, [Fixel](https://github.com/MacPaw/Fixel) for text (SIL OFL 1.1, bundled in
`src/assets/fonts/fixel`) with Inter digits for amounts, Lucide icons, desktop first.

## Roadmap

### 1. Foundation

- [x] Vite + React + TypeScript, Mantine theme with light, dark and system color schemes, fonts
- [x] Ukrainian and English translations
- [x] API client generated from the backend spec, access token in memory, refresh through the cookie
- [x] ESLint, Prettier, Vitest, Playwright, CI

### 2. Sign-in and app shell

- [x] Sign in, registration, email confirmation, forgotten and new password pages (links from emails:
      `/verify-email#token=…`, `/reset-password#token=…`)
- [x] Session restore on reload, protected routes, sign out
- [x] Sidebar: balance with a selectable mode (net worth / with credit limits / free outside envelopes),
      navigation, accounts and savings, collapsing to icons; header with theme and language

### 3. Accounts

- [x] Accounts grouped by type with balances in the account currency and in hryvnias, Monobank differences
- [x] Create and edit dialog, archive, delete; row menu and double click

### 4. Transactions

- [x] Feed by day with period presets, filters and hidden-by-default search
- [x] Side panel to add and edit: expense, income, transfer between currencies, splits, tags, comment
- [x] Quick categorization of uncategorized transactions

### 5. Imports

- [x] Monobank: connect, synchronization schedule, card and jar links, differences, history progress
- [x] PrivatBank PDF statement and Zen Money (token or file) with a preview before import
- [x] Freedom Finance reports (trades and cash flows XLSX) with a preview: the instrument for each ticker (found at
      the provider, already held or created by hand), every row with its status, rows left out, money and
      positions after the import

### 6. Envelopes

- [x] Month view: ready to assign, assigned / spent / available per category, moving money between envelopes

### 7. Reports

- [x] Spending by category, income and expenses, net worth, payees

### 8. Dashboard

- [x] Key figures, warnings, spending, envelopes with the today marker, recent transactions

### 9. Settings

- [x] Profile, password change, start over
- [x] Categories: tree with drag and drop, icon, color, needs / wants flag; rules; payees; tags with colors

### Later, together with the backend phases

- [x] Analytics: plan vs actual, cash flow, period comparison, spending trends, savings and 50/30/20
- [x] Goals on an account (e.g. a Monobank jar) or kept by hand, with the pace to the deadline
- [x] Recurring payments in the feed: planned payments above today, matching with bank operations, linking,
      saving as a transaction, the series editor; balance forecast with planned payments on the overview
- [x] FIRE, FYM and the compound interest calculator on the goals page

### Investments

- [x] Overview: key figures, value over time against the same deposits in S&P 500 / MSCI World / Nasdaq 100,
      allocation by asset class and currency, the next payments; one ₴ / $ switch for the whole section
- [x] Positions by account or by asset class
- [x] Dividend calendar and list: received, expected, declared and forecast payments, yield
- [x] Instrument page with lots (FIFO) and sales; side panel for trades, dividends, coupons, fees and splits,
      instruments entered by hand (e.g. government bonds)
- [x] Freedom Finance import (see step 5)
- [x] Operations tab: every operation of the accounts with filters by kind; deposits, withdrawals and currency
      exchanges entered by hand in the operation panel
- [ ] Interactive Brokers import
- [x] Returns over the period of the chart: time-weighted (TWR) and money-weighted (XIRR), also of the benchmark;
      allocation by sector
- [ ] Allocation by country, rebalancing

### Taxes

- [x] «Податки» page by year: the sole proprietor (ФОП) by quarter — income, single tax, military levy, social
      contribution, deadlines, paid marks, the income limit, every income with a switch to leave it out — and the
      investment income — dividends with the foreign tax credit, sales in hryvnias, the carried loss, the declaration
      summary; CSV export of both
- [x] Rates of each year with the defaults, a way back to them and links to the sources; income categories of the
      sole proprietor
- [x] «ФОП» account type; a switch in the transaction panel adds an income on another account to the taxes
- [x] Declaration files for the tax service cabinet: XML of the quarter of the sole proprietor (group 3, with the
      social contribution in the fourth quarter) and of the yearly declaration with Ф1; the taxpayer details they need

### Backend changes this client needs

Tracked in the backend roadmap (phase 2); listed here with the client step that needs them.

- [x] Categories: icon, color, needs / wants flag, reordering — step 9
- [x] Tag colors — steps 4 and 9
- [x] Free-text transaction search — step 4
- [x] Optional last name at registration — step 2
- [x] Balances in the base currency and the accounts summary — steps 2 and 3
- [x] Monobank synchronization schedule — step 5
- [x] Import preview — step 5
- [x] Start over — step 9

## License

All rights reserved. The source code is published for reference only: running, copying, modifying or distributing it
requires written permission from the author. See [LICENSE.md](LICENSE.md); versions before 20 October 2026 were
available under the PolyForm Noncommercial License 1.0.0.
