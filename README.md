# NG-VulPrior dashboard

The Next.js dashboard for IT staff. The analyst lists the products the organisation runs
(vendor and product, as CPE names), picks a day and gets the 50 CVEs to look at first, with a
one-line reason for each. Clicking a row opens the breakdown: CVSS, KEV, EPSS and relevance,
each with its weight and what it adds to the score.

It is a client of the NestJS API in `../ng-vulprior-backend` (`GET /rankings`).

## Run it

```bash
# 1. the API (in ../ng-vulprior-backend), on port 3000
npm run start

# 2. the dashboard, on port 3009
npm install
npm run dev          # http://localhost:3009
```

Both ports are fixed on purpose: the API's default port is 3000, so the dashboard uses 3009
(`-p 3009` in `package.json`), and the API only accepts browser requests from
`http://localhost:3009` unless `CORS_ORIGIN` says otherwise.

| Setting | Where | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | this app (`.env.local`, read when `next build`/`next dev` starts) | `http://localhost:3000` |
| `CORS_ORIGIN` | the API's `.env` (comma-separated origins) | `http://localhost:3009` |

## How it works

- `src/app/page.tsx`: the page. Holds the profile and the date in state and calls the API.
- `src/components/ProfileBuilder.tsx`: the vendor/product form and the list of added products.
  Names are lower-cased and spaces become `_` (`Windows 10` becomes `windows_10`), because
  that is how CPE names are written.
- `src/components/RankingsTable.tsx`: the table with expandable rows (one open at a time).
- `src/lib/rankings.ts`: the API client, types and the NG-VulPrior weights shown in the
  breakdown (`0.15 / 0.30 / 0.30 / 0.25`; the API does the actual scoring).

The profile lives in the page's state only: reloading the page clears it. The API call is
`GET /rankings?asOf=YYYY-MM-DD&profile=vendor:product,vendor:product`.

## Notes

- The default date is 2026-11-05. EPSS scores in the database run to 2026-11-01; the API uses
  the newest score up to 7 days old, so that date still gets EPSS (see the backend README /
  `progress.md`, entry 36).

## AI assistance

A generative AI coding assistant (Anthropic's Claude) was used substantially to build this dashboard.
See the "AI assistance" section of the backend repository's README for the full statement.
