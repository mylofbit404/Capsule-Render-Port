# Capsule Render Port

## Badges

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/react-19.3.1-61dafb)
![Vite](https://img.shields.io/badge/vite-7.1.7-646cff)
![Platform](https://img.shields.io/badge/platform-Web%20%7C%20Vercel-lightgrey)
![License](https://img.shields.io/badge/license-MIT-green)

## Description

A self-hosted port of the [Capsule Render](https://capsule-render.vercel.app/) generator and SVG API. It reproduces the live interface with the same component library and stylesheet, exposes the same image query surface, and deploys as a static site plus stateless Vercel functions. No database, no login, and no per-user state.

## Features

- **Pixel-matched generator UI**: The live markup, controls, spacing, colors, light and dark themes, and responsive layout are reproduced from the upstream React source. The upstream stylesheet is retained, with small additions for the copyable HTML/Markdown/URL outputs. Shape and Color controls use dropdown selection rather than manual-only text input.
- **All 15 shape types**: `wave`, `egg`, `shark`, `slice`, `rect`, `soft`, `rounded`, `cylinder`, `waving`, `venom`, `speech`, `transparent`, `blur`, `pulse`, and `checkered`.
- **Full query surface**: Height, colors, gradients, sections, reversal, text, font styling, alignment, animation, rotation, stroke, text background, and description fields.
- **Color presets and themes**: `gradient`, `auto`, `timeAuto`, `timeGradient`, explicit hex values, custom gradient stops, palette selection, and 9 named themes.
- **Live preview and copyable outputs**: The preview updates after a 350 ms debounce. `HTML`, `Markdown`, and `URL` are shown and copyable for README usage; `Open image` remains available. The generated URL uses the visitor's deployment origin instead of a hardcoded production domain. Preview and generated output use the same stable query string; `Random` and other random presets are snapshotted to an explicit color or gradient.
- **Deterministic image API**: `/api` returns SVG with ETag support, CORS, and cache headers matched to how deterministic each query is.
- **Stateless multi-account use**: Any number of GitHub accounts can embed images from one deployment. There is no OAuth, session, cookie, or account record.
- **Vercel free-tier ready**: Static assets are CDN-hosted, functions scale to zero between requests, and `vercel.json` registers a daily health cron.
- **Optional keep-alive**: A GitHub Actions workflow can ping one or many deployment URLs on a schedule, using the `KEEP_ALIVE_URLS` repository variable.
- **Parity-tested engine**: 24 automated tests cover rendering, the HTTP handler, query stability, and copyable outputs. A 164-query comparison against the live API matches 164/164 after normalization.

## Tech Stack

- Language: TypeScript 5.9.3
- UI: React 19.3.1, bmates-ui 1.1.5
- Build: Vite 7.1.7 with `@vitejs/plugin-react` 5.0.4
- Runtime: Node.js 22.x serverless functions
- Hosting: Vercel static hosting, Vercel Functions, Vercel Cron
- Testing: Vitest 3.2.4
- External services: none at runtime, aside from the hosting platform

## Requirements

- Node.js 22.12.0 or newer (matches the Vercel 22.x runtime)
- npm 10 or newer
- A Vercel account for deployment
- Optional: a GitHub repository for source hosting and the keep-alive workflow
- No database, object storage, API keys, or third-party services

## Getting Started

Install dependencies and start the full stack locally:

```bash
npm install
npm start
```

`npm start` runs Vite on `http://localhost:5173`. A Vite middleware plugin mounts the same request handler used by Vercel, so `/`, `/api`, `/api/options`, and `/api/health` all work without the Vercel CLI.

Build and verify a production bundle:

```bash
npm test
npm run build
npm run preview
```

`npm run preview` serves `dist/` and mounts the API middleware on `http://localhost:4173`.

Other scripts:

```bash
npm run typecheck   # TypeScript, no emit
npm run test:watch  # Vitest in watch mode
```

## Usage

![Capsule Render Port desktop interface](Docs/assets/generator-desktop.png)

![Capsule Render Port mobile interface](Docs/assets/generator-mobile.png)

1. Open the deployed site or `http://localhost:5173`.
2. Pick a shape type, height, color, and section. The preview updates after typing stops.
3. Set text, font styling, animation, rotation, stroke, and an optional description.
4. Copy `HTML`, `Markdown`, or `URL`, or open the image directly.
5. Use `Copy Markdown` for README images, `Copy HTML` for HTML pages, or `Copy URL` for raw SVG. `Open image` remains available.

A minimal image URL:

```text
https://your-project.vercel.app/api?type=waving&height=200&color=0:667EEA,100:764BA2&text=Hello
```

The same URL as a Markdown image:

```markdown
![Header](https://your-project.vercel.app/api?type=waving&height=200&color=0:667EEA,100:764BA2&text=Hello)
```

Text and description support `-nl-` as a line break. Multiple alignment values can be supplied as comma-separated percentages, for example `fontAlign=20,50,80`.

Project documentation:

- [PLAN.md](PLAN.md): scope, decisions, verification, and delivery status
- [Docs/ARCHITECTURE.md](Docs/ARCHITECTURE.md): request flow, engine design, and security choices
- [Docs/API.md](Docs/API.md): endpoints, parameters, response headers, and caching
- [Docs/DEPLOYMENT.md](Docs/DEPLOYMENT.md): Vercel setup, cron, custom domains, and rollback
- [Docs/MULTI-ACCOUNT.md](Docs/MULTI-ACCOUNT.md): using one deployment from multiple GitHub accounts
- [Docs/OPERATIONS.md](Docs/OPERATIONS.md): uptime model, monitoring, and incident response
- [Docs/TESTING.md](Docs/TESTING.md): automated tests and parity verification
- [Docs/UI-PARITY.md](Docs/UI-PARITY.md): visual and DOM comparison evidence
- [Docs/ATTRIBUTION.md](Docs/ATTRIBUTION.md): upstream license and modification record

## Configuration

No environment variables are required to run or deploy the application.

| Variable | Purpose | Default |
|----------|---------|---------|
| `VITE_REPOSITORY_URL` | Build-time target for the header brand and GitHub corner links. Set it to your fork or organization URL. | `https://github.com/mylofbit404/Capsule-Render-Port` |
| `KEEP_ALIVE_URLS` | GitHub Actions repository variable read by `.github/workflows/keep-alive.yml`. Comma-separated or newline-separated deployment base URLs. | Empty, which makes the workflow exit without pinging |
| `VERCEL_TOKEN` | Optional Vercel CLI token for non-interactive deployment. Not used by the web application. `.env.example` includes it empty. | Empty; prefer `npx vercel login` |

`VITE_REPOSITORY_URL` is embedded at build time. Changing it requires a new deployment. `KEEP_ALIVE_URLS` is configured under GitHub repository settings, not in Vercel.

## Deployment

1. Push the project to a GitHub repository.
2. In Vercel, choose **Add New Project** and import the repository.
3. Keep the detected framework preset **Vite**. The settings in `vercel.json` are used automatically:
   - Install command: `npm install`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Node.js: 22.x
4. Deploy. No environment variables are needed.
5. Verify the deployment:

```bash
curl -I "https://your-project.vercel.app/"
curl -I "https://your-project.vercel.app/api?type=rect&color=AABBCC&text=Hello"
curl "https://your-project.vercel.app/api/health"
```

6. Optional: set the repository variable `KEEP_ALIVE_URLS` to one or more deployment URLs and enable the **Keep Alive** GitHub Actions workflow.

`vercel.json` also registers a daily cron request to `/api/health` at 04:00 UTC, adds immutable caching for hashed assets, and sets baseline security headers on `/`. Vercel Hobby cron jobs run at most once per day.

The full deployment and rollback procedure is in [Docs/DEPLOYMENT.md](Docs/DEPLOYMENT.md).

## License

MIT. The original generator and SVG implementation are copyright (c) 2020 Ye-Chan Kang and were published under the MIT License. This port keeps the upstream notice and adds its own copyright line. See [LICENSE](LICENSE) and [Docs/ATTRIBUTION.md](Docs/ATTRIBUTION.md).
