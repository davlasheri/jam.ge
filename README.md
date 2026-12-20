# Jam.ge

A web app (Georgian UI) that keeps a list of your cars and shows, for each one:

- police fines (patrol and camera), with the discount deadline
- parking fines (Tbilisi first, then Batumi)
- technical inspection (PTI) status and due date
- insurance expiry (entered by the user; no public registry)
- an estimated market value from similar myauto.ge listings

Similar to Borbalo and lookup.ge. Accounts, push reminders and in-app payment come later.

## Demo site

Every push to `main` publishes a static demo to GitHub Pages: https://davlasheri.github.io/jam.ge/ (`.github/workflows/pages.yml`). It has no server, so demo data is computed in the browser. Build it locally with `GITHUB_PAGES=true NEXT_PUBLIC_STATIC=true npm run build` (output in `out/`).

## Try it on GitHub (no setup)

On the repo page: **Code → Codespaces → Create codespace on main** (or on a PR branch). It installs everything, starts the app in demo mode and opens it in a new browser tab. Stop the codespace when you're done so it doesn't use your free hours.

Every pull request also runs lint, type check, tests and a production build in GitHub Actions (`.github/workflows/ci.yml`).

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests
```

By default the app runs in **demo mode**: every data source returns made-up but stable data per plate, so the UI can be used before the real sources are connected.

Set `DATA_SOURCE=live` (server) and `NEXT_PUBLIC_DATA_SOURCE=live` (to hide the demo banner) to use the real adapters.

## How it fits together

- `src/app/page.tsx`: the car list. Cars are stored in the browser (`localStorage`) until accounts exist.
- `src/app/api/vehicle/route.ts`: `POST { plate, techPassport, make?, model?, year? }` returns a `VehicleReport`. The lookups run on the server because the official sites can't be called from the browser.
- `src/lib/report.ts`: runs every data source in parallel and reports which ones failed, so one broken source doesn't hide the rest.
- `src/lib/providers/`: one adapter per source. `demo.ts` has the demo data. `police.ts` is the police.ge adapter (not wired yet).

## Known constraint: police.ge

police.ge refuses requests from data-centre servers outside Georgia. The live police.ge adapter has to run on a server with a Georgian IP (hosting in Georgia, or a Georgian egress proxy).
