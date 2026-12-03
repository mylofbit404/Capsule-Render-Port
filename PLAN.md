# Delivery Plan

## 1. Objective

Replace the dependency on the public `capsule-render.vercel.app` deployment with a self-hosted project that reproduces the generator's UI and SVG output, runs on the Vercel free tier, remains available without regular traffic, and can serve any number of GitHub accounts from one deployment.

## 2. Acceptance Criteria

| Requirement | Target | Status |
|-------------|--------|--------|
| UI port | Same layout, controls, component styling, themes, responsive behavior, and interactions as the live generator | Complete |
| API port | Same 15 shape types, query parameters, defaults, text and description behavior, animations, gradients, palettes, and themes | Complete |
| Vercel free tier | Static frontend, stateless Node functions, no paid services, daily cron within Hobby limits | Complete |
| Availability without visitors | No idle shutdown or database dependency; static shell and functions recover on demand | Complete |
| Multiple GitHub accounts | No account binding, sessions, cookies, or per-user state; URLs are origin-relative | Complete |
| Deliverables | Working project, `PLAN.md`, `README.md`, `LICENSE`, and project documentation under `Docs/` | Complete |
| Verification | Automated tests, typecheck, production build, API parity, and visual parity | Complete |
| Public deployment | A live Vercel URL owned by the operator | Pending operator credentials |

## 3. Fixed Constraints

- The interface had to match the existing site, not an interpretation of it. The upstream MIT source and the live compiled stylesheet were treated as the reference.
- No server-side database or session store. Persistence would make multi-account use and free-tier hosting harder without improving the product.
- No build-time dependency on the upstream deployment. The generated image URL must point at the current deployment.
- No analytics or advertising scripts inherited from the public site.
- All project documentation must be relevant to this project and stored in `Docs/`, except the root `PLAN.md`, `README.md`, and `LICENSE`.

## 4. Reference Baseline

| Item | Reference |
|------|-----------|
| Upstream repository | `kyechan99/capsule-render` |
| Upstream commit | `050f139e07d2c85ddcdcf8897d38fdd1c62897b8` |
| Commit date | 2026-11-09 |
| Live site | `https://capsule-render.vercel.app/` |
| Reference snapshot | 2026-12-03 |
| Live UI stack | React 19, bmates-ui 1.1.5, Vite 7.1.7 |
| Live stylesheet | `app.css`, 44,731 bytes, MD5 `2b39f2d1c42e77fb3622703f0e6608a5` |

The upstream React source was used as the UI specification. The live SVG endpoint was used as the rendering specification. The compiled live stylesheet was used as the visual fingerprint.

## 5. Architecture Summary

```text
Browser
  |
  |  GET /
  v
Vercel CDN  --->  dist/index.html + hashed JS/CSS
  |
  |  GET /api?...
  v
Vercel Function  --->  server/handler.ts
                          |
                          v
                     engine/renderSvg()
                          |
                          v
                  shape model + style + text
                          |
                          v
                       SVG response
```

- `src/` contains the React generator UI.
- `engine/` contains the framework-independent SVG engine, model classes, color logic, data tables, and query parsing.
- `server/handler.ts` implements `/api`, `/api/render`, `/api/options`, and `/api/health`.
- `api/*.ts` are thin Vercel entry points that reuse the same handler.
- `server/vite-plugin.ts` mounts the same handler in Vite development and preview servers.
- `vercel.json` defines build output, caching headers, security headers, and the daily health cron.
- `.github/workflows/keep-alive.yml` pings one or more external deployment URLs on a schedule.

The full design is documented in [Docs/ARCHITECTURE.md](Docs/ARCHITECTURE.md).

## 6. Work Breakdown

| Area | Work | Status | Evidence |
|------|------|--------|----------|
| Reference capture | Fetch live HTML, JS, CSS, upstream source, and sample responses | Complete | Live bundle and stylesheet stored in the reference workspace |
| Project scaffold | Vite, React, TypeScript, Vitest, Node engine, Vercel function layout | Complete | `package.json`, `vite.config.ts`, `api/` |
| UI port | Rebuild the generator controls and preview from upstream source | Complete | `src/App.tsx`, `src/components/`, `src/styles.css` |
| UI stack lock | Match bmates-ui and Vite versions that produce the live CSS architecture | Complete | bmates-ui 1.1.5 and Vite 7.1.7 pinned |
| Engine port | 15 shape models, shared model, colors, palettes, gradients, themes, text, description, style | Complete | `engine/` |
| Query behavior | Defaults, list parsing, gradients, themes, reversal, rotation, stroke, `-nl-` line breaks | Complete | Engine tests and parity harness |
| API layer | SVG response, options endpoint, health endpoint, CORS, HEAD, OPTIONS, ETag, caching | Complete | `server/handler.ts`, API tests |
| Dev integration | Serve API routes through Vite middleware | Complete | `server/vite-plugin.ts` |
| Security | XML escaping, control-character stripping, numeric clamps, color normalization, CSP, nosniff | Complete | `engine/xml.ts`, validation code, response headers |
| Deployment config | `vercel.json`, cron, headers, `.gitignore`, `.env.example` | Complete | Repository files |
| Keep-alive | GitHub Actions workflow with multi-URL support | Complete | `.github/workflows/keep-alive.yml` |
| Automated tests | Engine and HTTP handler coverage | Complete | 24 tests passing |
| API parity | 164-query comparison against the live endpoint | Complete | 164/164 matching after normalization |
| Visual parity | DOM, CSS, and screenshot comparison | Complete | See [Docs/UI-PARITY.md](Docs/UI-PARITY.md) |
| Documentation | Plan, README, architecture, API, deployment, multi-account, operations, testing, attribution | Complete | Root and `Docs/` |
| Public deployment | Import into Vercel and verify the production URL | Pending | Requires the operator's Vercel account |

## 7. Verification Results

| Check | Command or method | Result |
|-------|-------------------|--------|
| TypeScript | `npm run typecheck` | Pass |
| Unit and API tests | `npm test` | 24/24 pass |
| Production build | `npm run build` | Pass |
| CSS parity | MD5 comparison with live `app.css` | Identical, 44,731 bytes |
| DOM parity | Rendered DOM after removing scripts and comments | Equal except the removed analytics `noscript` block |
| Screenshot parity | 1440 x 1506 full-page captures, light and dark | 0 differing pixels outside the intentional URL block |
| API parity | 164 queries covering all types and option combinations | 164/164 |
| Mobile layout | 390 px viewport | `scrollWidth` 390, no horizontal overflow |
| Theme persistence | Toggle and reload | `data-theme` and `localStorage` agree |
| Preview interaction | Change type and color | Preview `src` updates and image loads |
| Health endpoint | `GET /api/health` | 200 JSON |
| Options endpoint | `GET /api/options` | 15 types, 5 animations, 4 color presets |

## 8. Deployment Runbook

1. Create a Git repository and push this directory.
2. Import the repository into Vercel as a Vite project.
3. Keep the build settings from `vercel.json`: `npm install`, `npm run build`, output `dist`, Node 22.x.
4. Deploy without environment variables.
5. Run the post-deploy checks from [Docs/DEPLOYMENT.md](Docs/DEPLOYMENT.md).
6. Set the GitHub repository variable `KEEP_ALIVE_URLS` if the deployment should be pinged on a schedule.
7. Optionally set `VITE_REPOSITORY_URL` before the build so the brand links point at the operator's fork.
8. Optionally attach a custom domain.

## 9. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Upstream UI changes after the snapshot | Future visual drift | Versions and source snapshot are documented; re-run the parity procedure in `Docs/TESTING.md` |
| bmates-ui version drift | CSS and component changes | bmates-ui is pinned to `1.1.5`; the compiled CSS hash is recorded |
| Vercel free-tier quotas | Throttling or suspension under heavy traffic | Long-lived edge caching, no database, optional custom domain or paid plan |
| GitHub image proxy caching | A changed image may remain cached | Change a query parameter to create a new URL, or purge the Vercel cache |
| Non-deterministic colors | `random`, `auto`, `gradient`, `timeAuto`, and `timeGradient` change over time | Use hex or explicit gradient stops for stable README images |
| Deployment protection enabled | GitHub cannot fetch images | Keep Vercel Deployment Protection disabled for the public production deployment |
| Missing `type` parameter | Upstream returns an internal error; this port renders `wave` | Intentional robustness difference, documented in `Docs/API.md` |

## 10. Definition of Done

- The repository builds and tests cleanly on Node 22.
- The generated site matches the live generator at desktop and mobile widths in light and dark themes.
- The image endpoint accepts the full documented query surface.
- The deployment has no runtime secrets, database, or persistent state.
- The operator can deploy with the documented Vercel steps and verify health.
- All documentation deliverables are present and project-specific.

The only remaining item is the operator-owned production deployment and its post-deploy verification.
