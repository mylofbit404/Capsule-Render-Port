# Operations

## 1. Availability Model

This deployment does not require incoming traffic to stay up.

| Layer | Behavior when idle | Behavior on the first request after idle |
|-------|--------------------|------------------------------------------|
| Static shell | Served from the CDN; already-built assets remain available | Instant; no function cold start for `/` and hashed assets |
| `/api/options` | No persistent worker | Function cold start, then response |
| `/api` image | No persistent worker | Function cold start, then render |
| `/api/health` | No persistent worker | Function cold start, then `{"status":"ok"}` |

There is no database to pause, no paid sleeping tier, no single long-running server to idle, and no in-memory state that must survive. An idle period does not kill the application. A function may need to cold start, which adds latency but not incorrectness.

This is not a guarantee of zero downtime. The Vercel Hobby tier has no uptime SLA, quota exhaustion can throttle a project, and platform incidents are outside this project's control. Keeping the site up does not require a visitor, but it does require a successful production deployment and available platform capacity.

## 2. Health Check

```http
GET /api/health
```

```json
{
  "status": "ok",
  "service": "capsule-render",
  "version": "1.0.0",
  "timestamp": "2026-12-03T04:30:00.000Z",
  "uptime": 42
}
```

Health means the function can execute and return JSON. It does not validate Vercel domain configuration, GitHub reachability, or browser rendering. `uptime` is process uptime and resets on a cold start. The endpoint is `no-store`.

A minimal external check:

```bash
curl --fail --silent --show-error --max-time 20 \
  "https://your-project.vercel.app/api/health"
```

## 3. Scheduled Activity

### 3.1 Vercel Cron

`vercel.json` registers a daily request:

```json
{
  "crons": [
    {
      "path": "/api/health",
      "schedule": "0 4 * * *"
    }
  ]
}
```

- Runs against production.
- Vercel Hobby permits one schedule per project per day.
- The request may run within the scheduled hour.
- Counts as a function invocation.
- Review the project's **Cron** tab in Vercel.
- Cron is a convenience, not a correctness requirement.

### 3.2 GitHub Actions Keep-Alive

`.github/workflows/keep-alive.yml` runs daily at 04:17 UTC and on manual dispatch. It reads `KEEP_ALIVE_URLS`, a repository variable, and requests `/api/health` on each deployment. See `DEPLOYMENT.md`.

Both mechanisms can run. They measure independent surfaces. A GitHub Actions run can monitor several origins; Vercel Cron only monitors the project it is configured on.

## 4. Caching Operations

### 4.1 What is cached

| Content | Cache |
|---------|-------|
| Hashed `/assets/*` | Immutable, one year |
| Deterministic SVG | Browser 1 hour, Vercel edge 1 day, stale-while-revalidate 7 days |
| `random`, `auto`, `gradient` | `no-store` |
| `timeAuto`, `timeGradient` | Browser no cache, Vercel edge 30 seconds, stale-while-revalidate 60 seconds |
| `/api/options` | Browser 1 hour |
| `/api/health`, errors | `no-store` |

GitHub's image proxy adds another cache layer for images embedded in READMEs.

### 4.2 Fresh output

For a deterministic image that must be regenerated with identical parameters:

1. Trigger a new deployment if code changed.
2. Purge Vercel's cache if the cached output must be invalidated.
3. Use Vercel's cache purge controls for the project.
4. Change a query parameter to produce a new URL and bypass downstream caches.

### 4.3 GitHub image cache

GitHub may serve an older image even after Vercel returns new output. Changing any query parameter, for example `height=201`, or `text=...`, creates a new URL. GitHub's proxy cache cannot be reliably purged from this repository.

## 5. Logs and Monitoring

- Vercel logs capture function invocations and platform events.
- The handler logs `capsule-render: render failed` with the underlying error when a render throws.
- The handler logs `capsule-render: request failed` for unexpected outer failures.
- The dev middleware logs `capsule-render: dev API failed`.
- No request body exists. Query strings are in the request URL.
- No secrets are read or logged.
- GitHub Actions logs show which `KEEP_ALIVE_URLS` entries failed.
- `/api/health` uptime can be sampled by any monitor.

Recommended external monitoring:

```text
GET /api/health    every 5 minutes, expect HTTP 200 and status=ok
GET /                every 15 minutes, expect HTTP 200
GET /api?type=rect&color=AABBCC&text=ping&height=120   optional render check
```

## 6. Failure Modes

| Symptom | Meaning | Action |
|---------|---------|--------|
| `/` 200, `/api` 404 | Function routing or deployment issue | Check `api/index.ts`, redeploy, inspect Vercel logs |
| `/api` 500 | Render exception | Check logs, confirm valid query values, retry; rendering is side-effect free |
| `FUNCTION_INVOCATION_FAILED` | Vercel function invocation error | `npx vercel logs <url> --limit 100`; check `ERR_MODULE_NOT_FOUND`; redeploy |
| `ERR_MODULE_NOT_FOUND /var/task/server/handler` | Vercel native ESM import issue | Use `.js` imports and `with { type: "json" }`; rebuild `npx vercel build --yes --environment production`; see `DEPLOYMENT.md` |
| `The image API is unavailable`, `Unavailable`, `in preview unavailable` | `/api?...` failed or blocked | Check `/api/health`, generated `/api`, protection, logs; use production alias; see `DEPLOYMENT.md` |
| `Protected by Vercel Authentication`, `302` | Deployment Protection | Disable for production/public images; use `npx vercel curl` for protected previews |
| Invalid type message | Unknown `type` | Use one of the 15 registered types. The response is still HTTP 200. |
| `/api/options` fails | Options function error or platform issue | UI keeps fallback options; check `/api/health` and logs |
| `/api/health` fails | Function or platform outage | Check Vercel status and logs |
| Image cached stale | Edge or GitHub cache | Change query, purge Vercel cache, inspect GitHub proxy cache |
| 401 or 403 from public URL | Deployment protection | Disable protection on production |
| Rate limited or suspended | Platform quota | Reduce uncached traffic, use deterministic URLs, or move to a paid plan |

## 7. Retry Safety

All image routes are `GET`, have no side effects, and are safe to retry. `HEAD` and `OPTIONS` are also safe. Invalid type returns HTTP 200 with a plain message, matching the live API; monitors should check the body, not only the status, if exact rendering matters. There are no mutating endpoints.

## 8. Incident Response

1. Confirm the origin and status code with `curl`.
2. Check `/api/health`.
3. Check Vercel deployment status and function logs.
4. Identify whether the issue is routing, function execution, cache, or platform.
5. If rendering is broken after a change, roll back the last production deployment.
6. If a query is malformed, test with a minimal `type=rect&color=AABBCC&text=Hello`.
7. If images are stale, change or purge cache.
8. If the site is reachable but images fail, check deployment protection and output `Content-Type`.

## 9. Rollback

See `DEPLOYMENT.md`. Promote a previous immutable Vercel deployment. There are no data migrations. Revert `vercel.json` or application code in Git if needed.

## 10. Maintenance

- Keep `package-lock.json` committed.
- Keep `bmates-ui` at 1.1.5 unless re-running visual parity.
- Run `npm test`, `npm run typecheck`, and `npm run build` after changes.
- Re-run the parity procedure in `TESTING.md` after engine changes.
- Re-check the stylesheet hash after dependency updates.
- Confirm `vercel.json` remains valid after changes.
- Review Vercel Node version support before upgrading the Node engine.

## 11. Disaster Recovery

The source of truth is Git. There is no database backup.

1. Re-clone the repository.
2. `npm install`.
3. Redeploy to Vercel.
4. Reapply `VITE_REPOSITORY_URL`, `KEEP_ALIVE_URLS`, domain settings, and deployment protection settings.
5. Re-run the post-deploy checks.

Deterministic image URLs remain valid after redeployment as long as the origin remains the same and rendering code is unchanged.
