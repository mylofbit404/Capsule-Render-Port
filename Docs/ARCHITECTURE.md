# Architecture

## 1. System Context

The project has two deliverables that share one codebase:

1. A browser generator that reproduces the Capsule Render UI.
2. An HTTP endpoint that renders the same SVG images described by the generator's query string.

Both run on Vercel. The browser receives a static application from the CDN. The image endpoint runs as a stateless Node function. There is no database, session store, queue, or external API.

```text
                    +-----------------------------+
                    |          Vercel CDN         |
  GET /  -------->  |  index.html, JS, CSS        |
                    +-----------------------------+
                                  |
                                  | browser executes React app
                                  v
                    +-----------------------------+
                    |   Generator UI (React)      |
                    |  controls -> query string   |
                    |  preview <img src="/api?...">|
                    +-----------------------------+
                                  |
                                  | GET /api?...
                                  v
                    +-----------------------------+
                    |  Vercel Function (Node 22)  |
                    |  server/handler.ts          |
                    |  engine/renderSvg()         |
                    +-----------------------------+
                                  |
                                  v
                         image/svg+xml response
```

## 2. Runtime Topology

| Layer | Implementation | Responsibility |
|-------|----------------|----------------|
| Static shell | `index.html`, `src/main.tsx` | Theme bootstrap, root mount, asset loading |
| UI | React 19, bmates-ui 1.1.5 | Controls, preview, copy and open actions |
| Build | Vite 7.1.7 | Static bundle, CSS extraction, development server |
| HTTP handler | `server/handler.ts` | Routing, method handling, headers, ETag, errors |
| SVG engine | `engine/` | Query parsing, colors, text, styles, shape models |
| Vercel entry points | `api/index.ts`, `api/options.ts`, `api/health.ts` | Function entry files for the Vercel route tree |
| Dev integration | `server/vite-plugin.ts` | Mounts the same handler in Vite dev and preview |
| Hosting config | `vercel.json` | Build output, cron, caching, security headers |
| Keep-alive | `.github/workflows/keep-alive.yml` | Optional scheduled pings for one or more deployments |

All API entry points delegate to `handleNodeRequest`. Vercel route selection decides which file runs; the handler still checks `req.url` so that local development behaves the same way.

## 3. Directory Layout

```text
.
├── api/
│   ├── health.ts          # Vercel entry, delegates to server/handler.ts
│   ├── index.ts           # Vercel entry, handles /api and /api/render
│   └── options.ts         # Vercel entry, handles /api/options
├── engine/
│   ├── colors.ts          # Hex validation, palettes, gradients, themes
│   ├── data/
│   │   ├── gradients.json
│   │   ├── palette.json
│   │   └── themes.json
│   ├── index.ts           # Public renderSvg() and generator options
│   ├── model.ts           # CapsuleModel base class and color resolution
│   ├── models/
│   │   ├── animated-shapes.ts
│   │   ├── base.ts
│   │   ├── index.ts
│   │   └── shapes.ts
│   ├── query.ts           # Query value parsing helpers
│   ├── style.ts           # CSS, animation, rotation, footer rules
│   ├── text.ts            # Text, description, text background
│   ├── types.ts           # Shared types and defaults
│   └── xml.ts             # XML escaping and control-character stripping
├── server/
│   ├── handler.ts         # HTTP routing and response construction
│   └── vite-plugin.ts     # Vite dev and preview middleware
├── src/
│   ├── components/
│   │   ├── GeneratorControls.tsx
│   │   └── PreviewPanel.tsx
│   ├── generator/
│   │   ├── config.ts      # Defaults and field definitions
│   │   ├── query.ts       # Query string and public URL builders
│   │   └── types.ts
│   ├── hooks/
│   │   └── useDebouncedValue.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── tests/
│   ├── api.test.ts
│   └── engine.test.ts
├── Docs/
├── PLAN.md
├── README.md
├── vercel.json
├── vite.config.ts
└── vitest.config.ts
```

## 4. Request Flows

### 4.1 Static page load

1. Vercel serves `dist/index.html`.
2. The inline theme bootstrap reads `capsule-render-theme` from `localStorage` or falls back to `prefers-color-scheme`. It sets `document.documentElement.dataset.theme` before React mounts, avoiding a theme flash.
3. The hashed JS and CSS assets load with immutable caching through `vercel.json`.
4. `App` mounts with `DEFAULT_QUERY`, then requests `/api/options`.
5. If `/api/options` fails, the UI keeps its compile-time fallback lists. The generator remains usable, but the preview image still depends on `/api`.

### 4.2 Preview render

1. A control change updates React state.
2. `createQueryString` drops empty values and serializes the rest with `URLSearchParams`.
3. The `color` field uses a `Select` dropdown. The API presets `gradient`, `auto`, `timeAuto`, `timeGradient`, and `random` are snapshotted to an explicit hex color or explicit gradient stops in the generated query string. `Random` maps to `random`, which is converted before the URL is emitted.
4. The same stable query string drives both the preview `<img>` and the public image URL. The preview uses `/api?...`, debounced by 350 ms; the copied URL uses `window.location.origin`.
5. The browser requests the image from the same deployment.
6. Vercel invokes the function, parses the query, renders SVG, and returns it with CORS and cache headers.
7. `onLoad` or `onError` updates the status badge.

### 4.3 Copyable outputs

`createPublicImageUrl` combines `window.location.origin` with the query string. A deployment on `https://example.vercel.app` produces URLs on that origin. A local preview on `http://localhost:4173` produces local URLs. No production domain is hardcoded.

`createCopyableOutputs(publicUrl)` returns `{ url, markdown, html }`. The `HTML`, `Markdown`, and `URL` blocks are shown in `PreviewPanel`. `Copy HTML`, `Copy Markdown`, `Copy URL`, and `Open image` all use that exact public URL. Markdown is `![Capsule Render](URL)`. HTML is `<img src="URL" alt="Capsule Render" />`, with `&`, `<`, `>`, and `"` escaped in `src`. `Copy Markdown` is suitable for GitHub `README.md`.

### 4.4 API render

```text
GET /api?type=waving&height=300&color=0:667EEA,100:764BA2&text=Hello
  |
  v
readQuery(url.search)              -> Query object
  |
  v
renderSvg(query)
  |-- normalizeType("waving")      -> "waving"
  |-- MODELS["waving"]             -> Waving class
  |-- new Waving(query).render()
  |     |-- constructor           -> parse fields, resolve colors
  |     |-- drawStyle()            -> <style> with animation and sizing
  |     |-- drawGradient()         -> optional <defs>
  |     |-- content()              -> shape-specific SVG
  |     |-- drawText()             -> text and optional text background
  |     `-- drawDesc()             -> optional description
  |
  v
image/svg+xml; charset=utf-8
```

## 5. Engine Design

### 5.1 Class hierarchy

`CapsuleModel` is the shared base class. It parses every query field in its constructor and owns:

- Fixed width of 854 px.
- Height and numeric clamps.
- Section, reversal, rotation, animation, theme.
- Color resolution and gradient state.
- Text, description, stroke, and background state.
- `drawGradient()`, `drawText()`, `drawDesc()`, and `drawStyle()`.

Two rendering bases extend it:

- `NormalModel` wraps shape content in a nested SVG and appends text and description. Used by the 10 static shapes.
- `AnimationModel` returns a single SVG with animation markup. Used by the 5 animated shapes.

Each concrete model implements `content()` and inherits `render()`.

### 5.2 Shape models

| Model | Base | Category |
|-------|------|----------|
| `Wave` | `NormalModel` | Static |
| `Egg` | `NormalModel` | Static |
| `Shark` | `NormalModel` | Static |
| `Slice` | `NormalModel` | Static |
| `Rect` | `NormalModel` | Static |
| `Soft` | `NormalModel` | Static |
| `Rounded` | `NormalModel` | Static |
| `Cylinder` | `NormalModel` | Static |
| `Transparent` | `NormalModel` | Static, gradient only |
| `Speech` | `NormalModel` | Static |
| `Waving` | `AnimationModel` | Animated paths |
| `Venom` | `AnimationModel` | Animated path morph |
| `Blur` | `AnimationModel` | Animated blurred circles |
| `Pulse` | `AnimationModel` | Animated glow |
| `Checkered` | `AnimationModel` | Animated pattern cells |

`MODELS` in `engine/models/index.ts` is the single registry. `MODEL_TYPES` is derived from its keys, so `/api/options` and the test suite stay in sync with the registry.

### 5.3 Color resolution

Color handling follows the upstream order:

1. A recognized `theme` overrides the shape color, font color, text background color, and description color. The description color uses the theme's `textBg` value, matching live behavior.
2. Otherwise, `color=auto` or `color=gradient` selects a palette or gradient entry. `customColorList` can restrict selection to palette indices.
3. `color=timeAuto` or `color=timeGradient` selects an entry based on the current minute relative to a fixed build date.
4. Any other color is checked for gradient syntax. A value containing commas and colons becomes a stop map, for example `0:FF0000,100:0000FF`.
5. `color=random` generates a random six-digit hex value on each request.
6. Plain hex values are normalized and validated. Invalid values fall back to the default `B897FF`.

The resolved color is either a flat hex string or `url(#linear)` when a gradient is present.

### 5.4 Text and description

- Text supports `-nl-` line breaks.
- `fontAlign` and `fontAlignY` accept comma-separated percentages. Extra values map to additional lines.
- When a line has no explicit vertical alignment, it uses a `1.2em` offset.
- Description text also supports `-nl-`, but uses fixed `1em` offsets for additional lines.
- The text background is a rounded rectangle sized from the first line's character count and the font size.
- Query `descColor` is intentionally ignored. The description color is derived from `fontColor`, or from the theme's `textBg`, matching upstream output.

### 5.5 Styles and animation

`buildStyle` emits a `<style>` block with:

- `.text` font size, weight, and family.
- `.desc` font size, weight, and family.
- Optional rotation for `.text` and `.desc`.
- Footer rotation for `path` elements.
- Keyframes for `fadeIn`, `scaleIn`, `blink`, `blinking`, or `twinkling`.

An empty `animation` value becomes `fadeIn` inside the engine, while the UI keeps the empty option as its default selection.

### 5.6 Query parsing

- Repeated query keys are joined with commas.
- `numberOr` treats `0` and invalid numbers as the fallback, matching upstream behavior for `height=0` and `fontSize=0`.
- `numberList` filters non-numeric entries and defaults to `[50]`.
- `normalizeType` lowercases the value and removes non-letter characters before registry lookup.
- The API defaults a missing or empty `type` to `wave`.

## 6. HTTP Layer

`server/handler.ts` implements:

| Path | Methods | Behavior |
|------|---------|----------|
| `/api` | GET, HEAD, OPTIONS | Render SVG from query parameters |
| `/api/render` | GET, HEAD, OPTIONS | Alias for `/api` |
| `/api/options` | GET, HEAD, OPTIONS | Return types, animations, and color presets |
| `/api/health` | GET, HEAD, OPTIONS | Return service status, version, timestamp, and uptime |
| Unknown `/api/*` | GET, HEAD, OPTIONS | 404 JSON |
| Any path | Other methods | 405 with `Allow` header |

Shared headers:

- `Access-Control-Allow-Origin: *`
- `X-Content-Type-Options: nosniff`
- `ETag` derived from SHA-1 of the response body
- `Content-Length`
- `Cache-Control` selected per query

SVG responses also receive:

```text
Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src data:
```

`HEAD` returns the same headers and no body. `OPTIONS` returns 204 with a one-day preflight cache. Conditional requests return 304 only for long-lived deterministic responses.

## 7. Caching Model

| Query class | Example | Cache-Control |
|-------------|---------|---------------|
| Deterministic | `color=AABBCC`, explicit gradient stops, theme | `public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800` |
| Random | `color=random`, `color=auto`, `color=gradient` | `no-store` |
| Time-based | `color=timeAuto`, `color=timeGradient` | `public, max-age=0, s-maxage=30, stale-while-revalidate=60` |
| Options | `/api/options` | `public, max-age=3600` |
| Health | `/api/health` | `no-store` |
| Errors | invalid type, 404, 405, 500 | `no-store` |

Deterministic responses can be cached by the Vercel edge and by GitHub's image proxy. Random presets are deliberately not cached because their output changes per request. Explicit hex values and explicit gradient stops are the recommended choice for README images.

## 8. Security Choices

- All user text and description content passes through `escapeText`.
- Gradient offsets pass through `escapeAttribute`.
- Control characters are stripped from text and description lines.
- Numeric fields are clamped: height 1 to 100,000; font size 1 to 10,000; description size 1 to 10,000; stroke width 0 to 1,000.
- Hex colors are validated against 3, 4, 6, or 8 digit forms; invalid values fall back.
- Custom font families remove `<`, `>`, `&`, `;`, `{`, and `}`.
- The API only allows GET, HEAD, and OPTIONS.
- SVG responses use a restrictive content security policy.
- The application stores no secrets and has no authentication surface.
- `X-Frame-Options`, `Referrer-Policy`, and `X-Content-Type-Options` are set on the HTML entry by `vercel.json`.

## 9. Statelessness and Availability

The deployment has no mutable server state:

- No database.
- No session or cookie storage.
- No user accounts.
- No in-memory cache that must survive a request.
- No background worker that must stay alive.

The static shell is served from the CDN even if no function is running. A function cold start adds latency to the first image request after idle, but it does not make the site unavailable. The daily cron and optional GitHub Actions keep-alive are operational conveniences, not correctness requirements.

## 10. Version Pinning and Visual Parity

The UI depends on a specific combination:

- `bmates-ui` 1.1.5
- `vite` 7.1.7
- `@vitejs/plugin-react` 5.0.4
- React 19.3.1

`bmates-ui` 1.1.6 changes the CSS architecture and does not reproduce the live stylesheet. The lockfile and exact versions are part of the visual contract. The compiled CSS is checked by hash against the live `app.css`; see [UI-PARITY.md](UI-PARITY.md).

## 11. Intentional Differences from Upstream

| Difference | Reason |
|------------|--------|
| No Google Tag Manager, gtag, or AdSense | Not part of the product UI; avoids third-party tracking and scripts |
| Image URL uses `window.location.origin` | Generated URLs must work on the operator's deployment |
| Repository link can be changed with `VITE_REPOSITORY_URL` | Supports forks and organization deployments |
| Missing `type` defaults to `wave` | Upstream surfaces an internal error; a default is safer for public use |
| XML escaping and numeric clamping | Prevents malformed SVG and limits abuse |
| Longer cache lifetimes for deterministic renders | Reduces function invocations on the free tier |
| `/api/health` and `/api/render` | Operational visibility and an explicit render alias |
| `/api/options` served from the engine registry | Keeps options and rendering in sync |

These differences do not affect the generator UI or normal image output.

## 12. Extension Points

- Add a shape: create a class in `engine/models/`, implement `content()`, and register it in `MODELS`.
- Add a theme: append an entry to `engine/data/themes.json`.
- Add a palette or gradient: append an entry to the corresponding JSON file.
- Add a user-facing field: extend `GeneratorQuery` and `DEFAULT_QUERY`, add a `FieldConfig`, and read the parameter in `CapsuleModel`.
- Add a server route: extend `handleNodeRequest` and add a Vercel entry file if the route needs its own function.
- Change caching: update `cacheControl` in `server/handler.ts` and the tests that assert the headers.
