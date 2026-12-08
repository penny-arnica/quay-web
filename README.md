# quaystone-web

The Quaystone single-page app: sign-in (with two-factor for admins), invoices, customers, settings, the admin console
and the in-app help widget.

React 19, React Router 7, Vite 8.

## Development

```bash
npm ci
npm run dev        # http://localhost:5173, proxies /api to http://localhost:3000
```

For the full product (API, database, gateway) use the compose stack in `quaystone-infra`.

## Build

```bash
npm run build      # type-checks, then writes dist/
```

The production image (`Dockerfile`) serves `dist/` from nginx on port 8080 with an SPA fallback. In every
environment the gateway serves the app and the API from the same origin, so the app calls `/api` directly.

## Configuration

Build-time settings live in `.env` and `.env.production` (Vite `VITE_*` variables).

## License

Proprietary. Copyright (c) 2026 Quaystone Ltd. All rights reserved.

## Repository

The source of truth is [eran-gitgoat-dev/quaystone-web](https://github.com/eran-gitgoat-dev/quaystone-web).
[eran-gitgoat-demo/quaystone-web](https://github.com/eran-gitgoat-demo/quaystone-web) is a copy kept in sync and will be removed.
