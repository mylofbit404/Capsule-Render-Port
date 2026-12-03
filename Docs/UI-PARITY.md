# UI Parity

## 1. Claim and Scope

This port reproduces the live Capsule Render generator's interface and generated SVG output. The claim is bounded to the reference snapshot below. It is not a guarantee that a future upstream release will match byte for byte.

## 2. Reference Baseline

| Item | Value |
|------|-------|
| Live site | `https://capsule-render.vercel.app/` |
| Upstream repository | `kyechan99/capsule-render` |
| Upstream commit | `050f139e07d2c85ddcdcf8897d38fdd1c62897b8` |
| Commit date | 2026-11-09 |
| Reference snapshot | 2026-12-03 |
| Title | `Capsule Render Generator` |
| Language attribute | `<html lang="ko">` |
| Description | `Create and copy a Capsule Render image URL in real time.` |
| Theme key | `capsule-render-theme` |

## 3. Component Stack

The live production bundle and this project use the same versions that produce the same CSS architecture:

| Package | Live | This project |
|---------|------|--------------|
| React | 19.x | 19.3.1 |
| react-dom | 19.x | 19.3.1 |
| bmates-ui | 1.1.5 | 1.1.5 |
| Vite | 7.1.7 | 7.1.7 |
| @vitejs/plugin-react | 5.0.4 | 5.0.4 |

`bmates-ui@1.1.6` was inspected and rejected: it changes CSS architecture and does not produce the live stylesheet. `src/styles.css` retains the upstream stylesheet and adds `.copyable-outputs` / `.copyable-output` rules. `bmates-ui/style.css` is imported first and upstream overrides are applied afterward.

## 4. Visual Verification

### 4.1 Compiled stylesheet baseline

| Metric | Live `app.css` | Original baseline snapshot |
|--------|----------------|----------------------------|
| Bytes | 44,731 | 44,731 |
| MD5 | `2b39f2d1c42e77fb3622703f0e6608a5` | `2b39f2d1c42e77fb3622703f0e6608a5` |
| Compare | Content, not hashed filename | Byte-identical at baseline |

The original baseline was byte-identical. Current output is not byte-identical because `src/styles.css` adds `.copyable-outputs` and `.copyable-output` for `HTML`, `Markdown`, and `URL`, and the preview adds copy buttons. Upstream CSS snapshot parity remains historical evidence, not a current byte-for-byte output claim.

### 4.2 Rendered DOM

A headless Chrome dump of both pages was compared. Scripts and comments were removed, whitespace was normalized, and origins were normalized. The result is equal except for the removed analytics `noscript` block on the live page. Component class names, section order, labels, switch markup, buttons, image stage, URL block, and GitHub corner match.

### 4.3 Screenshot diff

Method:

- Browser: Chrome 158 headless.
- Viewport: 1440 x 1100, full-page output 1440 x 1506, device scale factor 1.
- Color schemes: light and dark, forced with `localStorage`.
- State: `type=rect`, `color=0:667EEA,100:764BA2`, default text, wait for image load.
- Wait: `document.fonts.ready`, preview image `complete`, `naturalWidth > 0`, settle time.
- Animations disabled for capture.
- Compare pixel-by-pixel with PIL.
- Mask only `.url-block` because the origin intentionally differs.

Results:

| Mode | Size | Differing pixels outside URL block |
|------|------|------------------------------------|
| dark | 1440 x 1506 | 0 |
| light | 1440 x 1506 | 0 |

Raw differences are confined to the `.url-block` region: `https://capsule-render.vercel.app/api` on live versus `http://localhost:4173/api` locally.

### 4.4 Mobile

- Viewport 390 x 844.
- `innerWidth=390`.
- `document.documentElement.scrollWidth=390`.
- `document.body.scrollWidth=390`.
- Controls and preview stack without horizontal overflow.
- Mobile screenshot: `Docs/assets/generator-mobile.png`.

## 5. Screenshots

| File | What it shows |
|------|---------------|
| `Docs/assets/generator-desktop.png` | Desktop generator, dark theme, gradient header preview |
| `Docs/assets/generator-mobile.png` | Mobile generator, no horizontal overflow |

![Desktop](assets/generator-desktop.png)

![Mobile](assets/generator-mobile.png)

## 6. Interaction Parity

| Behavior | Result |
|----------|--------|
| Theme bootstrap | `localStorage`, then `prefers-color-scheme`, sets `data-theme` before React |
| Theme toggle | Switches light/dark and persists `capsule-render-theme` |
| Reset all | Restores `DEFAULT_QUERY` |
| Shape type select | Uses `/api/options`, falls back to compile-time list |
| Color pick | `Select` dropdown with color presets and `Random`; no manual-only `datalist` input |
| Stable preview and output | `Random`, `gradient`, `auto`, `timeAuto`, and `timeGradient` are snapshotted to explicit output; preview and generated public URL share the same query string |
| Range inputs | Percentage values with numeric output |
| Reverse direction | `reversal` query flag |
| Text background | `textBg` toggle |
| Description | Three fields plus alignment |
| Preview debounce | 350 ms |
| Preview status | `Updating`, `Ready`, `Unavailable` |
| Copy HTML | Copies `<img src="URL" alt="Capsule Render" />` with escaped `&`, `<`, `>`, `"` in `src`; `navigator.clipboard` with `execCommand` fallback |
| Copy Markdown | Copies `![Capsule Render](URL)` for README usage; `navigator.clipboard` with `execCommand` fallback |
| Copy URL | Copies raw public URL; `navigator.clipboard` with `execCommand` fallback |
| Copyable outputs | `HTML`, `Markdown`, and `URL` are shown and copyable; URL remains clickable |
| Open image | New tab |
| GitHub corner | `VITE_REPOSITORY_URL` or upstream default |

## 7. Generated-Image Parity

The engine was compared against the live API with 164 queries after normalization. All matched. The parity set includes every type, defaults, colors, gradients, palette presets, time presets, themes, typography, alignment, multiline content, descriptions, sections, reversal, animations, rotation, stroke, and invalid type. See `TESTING.md`.

SVG structure and attributes match. There are intentional security and robustness improvements that only affect malformed input:

- XML escaping.
- Control-character removal.
- Numeric clamps.
- Invalid hex fallback.
- Sanitized font families.
- A missing `type` renders `wave` instead of exposing an internal error.

## 8. Intentional Non-Visual Differences

| Difference | Notes |
|------------|-------|
| No Google Tag Manager, gtag, or AdSense | Keeps the port independent and does not load third-party scripts |
| Color uses a `Select` dropdown instead of a manual-only text input | User-requested control improvement. `Random` and random presets are snapshotted to explicit output; the raw API still accepts `random` and other presets. |
| No `noscript` analytics fallback | Nothing to fall back to |
| Dynamic image URL origin | Uses the current deployment instead of hardcoded `capsule-render.vercel.app` |
| `VITE_REPOSITORY_URL` | Build-time brand link target; default is upstream |
| `/api/health`, `/api/render` | Additional endpoints; no visual effect |
| API `descColor` ignored | Same as upstream output |
| `/api/options` order | Same 15 names and presets as upstream |
| Cache headers | Deterministic output cached longer; `no-store` for random presets |

## 9. Reproduce

```bash
npm install
npm test
npm run build
npm run preview -- --port 4173
```

Open `http://localhost:4173` and compare with `https://capsule-render.vercel.app/`. Use the same theme, type, color, viewport, font availability, and generator state. Compare compiled CSS by content hash. See `TESTING.md` for the full procedure.

## 10. Limitations

- Exact pixel equality was verified at 1440 px in light and dark mode with a mobile 390 px check. Other browsers, fonts, zoom levels, and dynamic states can differ.
- Animated shapes require SMIL animation support. Screenshot comparison disabled animations.
- `color=random`, `color=auto`, `color=gradient`, `timeAuto`, and `timeGradient` are intentionally non-deterministic.
- GitHub's image proxy may cache images independently.
- Upstream can change after the snapshot. Re-run parity before claiming parity against a newer upstream.
