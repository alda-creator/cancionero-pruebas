# Himnoteca fetch Worker (laboratory only)

This Worker is a narrowly scoped HTML retrieval endpoint for the Cancionero laboratory importer. It is not a general-purpose proxy.

## Local tests

From this directory:

```sh
npm test
```

The tests use mocked upstream responses. They do not contact Himnoteca and do not require a Cloudflare account.

## Deploy after review

Requirements: a Cloudflare account and Wrangler CLI authentication.

```sh
npx wrangler login
npx wrangler deploy
```

The Worker name is `cancionero-himnoteca-proxy-lab`. With Workers.dev enabled, Cloudflare will provide an endpoint similar to:

```
https://cancionero-himnoteca-proxy-lab.<account-subdomain>.workers.dev/himnoteca
```

Do not guess or hardcode the account subdomain. Copy the exact deployed URL from Cloudflare.

## Connect the laboratory importer

After a successful deployment and live smoke test, configure the laboratory page to set:

```js
window.HIMNOTECA_PROXY_URL = 'https://<exact-workers-dev-host>/himnoteca';
```

Set this before `js/himnoteca-importer.js` is loaded. Do not add this URL to production.

## Security boundary

- Only GET and CORS preflight are accepted.
- Browser origins are allowlisted for the laboratory GitHub Pages origin and local Wrangler development.
- The target must be HTTPS on `himnoteca.com` or `www.himnoteca.com`.
- Only individual `/himnarios/{collection}/{category}/{number-title}` paths are accepted.
- Redirects are followed manually for at most three hops, only when every destination remains HTTPS on `himnoteca.com` or `www.himnoteca.com` and matches an individual song route. Redirects to other hosts are blocked before a second request.
- No cookies, credentials, user-supplied headers, or arbitrary methods are forwarded.
- Only HTML responses are accepted, with a 2 MiB body ceiling.
- Responses are not cached.
- A Cloudflare Rate Limiting binding caps each client IP at 30 requests per 60 seconds. Cloudflare documents this as approximate and local to each Cloudflare location; it is an abuse deterrent, not a strict global quota. Mobile carrier NATs may cause multiple users to share an IP-based limit.

CORS is a browser boundary, not authentication: a non-browser caller can forge an Origin header. The endpoint is therefore intentionally limited to fetching public Himnoteca song pages and must never be extended to arbitrary URLs or authenticated resources. Review Cloudflare abuse/rate-limit controls before broad public use.

## Current status

The Worker is deployed for the laboratory importer at the Cloudflare Workers.dev URL configured in the lab page. Redirect handling changes are source-controlled; wait for the Cloudflare build and CI tests before treating the new behavior as live. The importer deliberately refuses to fall back to direct Safari fetch when no Worker URL is configured. No account credentials or secrets are stored in this repository.

## Cloudflare Git build trigger

The laboratory Worker source is deployed from this directory only. Cloudflare Builds is connected exclusively to `alda-creator/cancionero-pruebas`, branch `main`, with this directory as its project path. A documentation-only commit in this directory can be used to trigger the initial build; it does not change Worker runtime behavior.
