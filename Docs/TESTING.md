# Testing

## 1. Automated Commands

```bash
npm test            # Vitest once
npm run test:watch  # Vitest watch mode
npm run typecheck   # TypeScript, no emit
npm run build       # typecheck + Vite production build
```

`npm test` runs `vitest run` with `tests/**/*.test.ts`, a Node environment, and strict TypeScript. The test suite is separate from `vite.config.ts`; `vitest.config.ts` declares the test includes.

For CI, run:

```bash
npm ci
npm test
npm run build
```

## 2. Test Suites

### `tests/engine.test.ts`

| Test | Verifies |
|------|----------|
| renders every supported type | All 15 models produce SVG, height, and text |
| uses the live defaults for height and font size | `height=120`, `font-size=70`, `font-size=20` |
| applies theme colors to shape, text, and description | `radical` theme values |
| keeps an explicitly empty font color empty | `fill:#;` for `fontColor=""` |
| positions multiline text per line | `-nl-`, per-line `x`, `dy` |
| escapes XML in text and descriptions | `&lt;`, `&gt;`, `&amp;` |
| builds gradients and references them from the shape | `url(#linear)`, stops, order |
| draws stroke only when a stroke width is active | stroke attributes, `paint-order`, `stroke=none` |
| applies the wave benchmark offset | `wave` height adjustment |
| applies footer rotation and text background | footer CSS, `textBgColor`, sizing |
| rejects unknown types | `InvalidTypeError`, exact message |

### `tests/api.test.ts`

| Test | Verifies |
|------|----------|
| renders SVG with long-lived caching for deterministic colors | 200, `image/svg+xml`, `s-maxage=86400`, `fill` |
| does not cache random colors | `color=gradient`, `no-store` |
| returns the live invalid-type response | 200 `text/html`, exact body |
| publishes generator options | 15 types, animations, 4 presets |
| reports health | `status`, `service`, `version` |
| answers CORS preflight and rejects unsupported methods | 204, `*`, 405, `Allow` |
| supports HEAD requests | `Content-Length`, empty body |
| returns 304 for a matching ETag on deterministic renders | `If-None-Match` |
| returns JSON for unknown API paths | 404 `{"error":"Not Found"}` |

### `tests/generator-query.test.ts`

| Test | Verifies |
|------|----------|
| creates a stable explicit color for random presets | `gradient`, `auto`, `random`, `timeAuto`, and `timeGradient` are snapshotted to explicit output instead of being sent raw |
| omits empty optional values and keeps boolean false flags | `fontColor`, empty `stroke`, `reversal=false`, `textBg=false` |
| builds a public image URL on the current origin | `createPublicImageUrl`, trimming trailing slash, empty query |

The API tests start a real `node:http` server on an ephemeral port and exercise `handleNodeRequest`, not a mocked handler. This also verifies header names and body lengths.

## 3. Parity Verification

### 3.1 Reference baseline

| Reference | Value |
|-----------|-------|
| Live site | `https://capsule-render.vercel.app/` |
| Upstream repository | `kyechan99/capsule-render`, commit `050f139e07d2c85ddcdcf8897d38fdd1c62897b8` |
| Snapshot date | 2026-12-03 |
| Browser | Google Chrome 158 headless |
| Local target | `npm run preview`, `http://localhost:4173` |

### 3.2 API parity

A 164-query harness was run against both the live `/api` endpoint and the local `/api` endpoint. The harness covers:

- All 15 types.
- Default and explicit heights.
- Flat hex colors.
- The four color presets.
- Custom literal gradient stops.
- All named themes.
- `fontColor`, `fontSize`, `fontFamily`, `fontAlign`, `fontAlignY`.
- `textBg`, `textBgColor`.
- `-nl-` multiline text and description.
- `desc`, `descSize`, `descAlign`, `descAlignY`.
- `section=header` and `section=footer`.
- `reversal`.
- All animation names.
- `rotate`.
- `stroke`, `strokeWidth`, `stroke=none`.
- Omitted values.
- Invalid type handling.

Responses are compared after canonical normalization of insignificant output. Result on 2026-12-03:

```text
checked 164/164; failures 0
```

### 3.3 Compiled CSS parity baseline

The original baseline build emits `dist/assets/index-CsjJolAe.css`.

```text
44,731 bytes
MD5 2b39f2d1c42e77fb3622703f0e6608a5
```

The live `app.css` has the same size and hash. The stylesheet is byte-identical at the original baseline. `bmates-ui@1.1.5` and `vite@7.1.7` are part of this contract. `bmates-ui@1.1.6` changes the CSS architecture and does not match. Current output is no longer byte-identical because `src/styles.css` adds `.copyable-outputs` / `.copyable-output` and the preview has `HTML`, `Markdown`, `URL`, `Copy HTML`, `Copy Markdown`, `Copy URL`, and `Open image`. Current compiled CSS name and hash are Vite-generated.

### 3.4 DOM parity

The live page and local production build were rendered in Chrome. Script tags and comments were removed, whitespace was normalized, and origins were normalized. The remaining DOM is equal except:

- The removed Google Tag Manager `noscript` block on the live site.
- No analytics scripts on the local page.
- Local Vite reload scripts in development mode, which are absent in a production preview.

### 3.5 Screenshot parity

Full-page screenshots were captured at 1440 x 1506 pixels in light and dark mode. Both pages were driven to identical state:

- `type=rect`
- `color=0:667EEA,100:764BA2`
- Same text, fonts, and viewport.
- Preview image loaded.
- Animations disabled.
- Theme stored in `localStorage`.

Comparison excluded only the intentional image URL block, which differs because live links to `https://capsule-render.vercel.app/api` and local links to `http://localhost:4173/api`. Result:

```text
dark mode:  0 differing pixels outside the URL block
light mode: 0 differing pixels outside the URL block
```

Screenshots of the reproducible local UI are in `Docs/assets/generator-desktop.png`.

### 3.6 Mobile and interaction checks

- 390 x 844 viewport: `innerWidth=390`, `scrollWidth=390`, `bodyScrollWidth=390`, no horizontal overflow.
- Cards fill available width without clipping.
- Theme toggle switches `data-theme`.
- Theme value is stored as `capsule-render-theme` in `localStorage`.
- Theme survives reload.
- Reset all restores `DEFAULT_QUERY`.
- Changing type or color updates the preview `src` after debounce.
- Preview image loads.
- `HTML`, `Markdown`, and `URL` are shown and copyable.
- `Copy Markdown` copies `![Capsule Render](public-url)`.
- `Copy HTML` copies `<img src="..." alt="Capsule Render" />`.
- `Copy URL`, `Copy Markdown`, and `Copy HTML` copy the generated output; `Open image` remains available.
- `Open image` opens the public URL.
- `/api/options` failure leaves fallback options in place.

Screenshot: `Docs/assets/generator-mobile.png`.

## 4. Re-Running Visual Parity

1. Start the local production preview:

```bash
npm run build
npm run preview -- --port 4173
```

2. Capture the live page and local page in the same browser, viewport, color scheme, and font environment.
3. Drive both pages to the same generator state.
4. Wait for `document.fonts.ready`, the preview image `onLoad`, and preview animations to settle.
5. Disable animations for screenshot comparison.
6. Mask only the origin-specific image URL block if exact pixels are being compared.
7. Compare screenshots and DOM separately.

For stylesheet parity, compare `dist/assets/*.css` with the live stylesheet by content hash, not by hashed filename. Re-run `npm test` after any change.

## 5. Security Audit

Run:

```bash
npm audit
npm audit --omit=dev
```

Known result on this pinned version: full audit reports 7 issues; production-only reports 3 transitive `react-router` issues via `bmates-ui`. No safe automatic fix exists without upgrading pinned UI packages. `npm audit fix --force` is not applied because it can break UI parity. A passing typecheck, 24/24 tests, production build, and Vercel build do not imply zero advisories. See `Docs/DEPLOYMENT.md`.

## 6. Intentional Differences

The following are not regressions. See `API.md` and `ARCHITECTURE.md`.

| Difference | Reason |
|------------|--------|
| Analytics scripts are absent | Not part of the product UI |
| Image URL uses `window.location.origin` | Self-hosted deployments generate self-contained URLs |
| Repository link can be configured | Forks and organization accounts |
| Missing `type` defaults to `wave` | Avoids an internal error on public input |
| XML escaping, numeric clamps, and hex validation | Safer SVG output |
| Longer caching for deterministic responses | Fewer function invocations |
| `/api/health` and `/api/render` | Operations and explicit render alias |
| `/api/options` is registry-driven | Single source of truth |

## 7. Manual Checklist

```text
[ ] npm install completes on Node 22
[ ] npm test passes
[ ] npm run typecheck passes
[ ] npm run build passes
[ ] npx vercel build --yes --environment production passes
[ ] npm run preview serves / and /api
[ ] Localhost generated URL uses localhost origin
[ ] Production generated URL uses production origin
[ ] Light and dark themes match after reload
[ ] Mobile width has no horizontal overflow
[ ] Gradient, theme, footer, reversal, animation, stroke, and description output match
[ ] Invalid type returns exact message
[ ] /api/health returns 200
[ ] /api/options returns 15 types
```
