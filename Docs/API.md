# API Reference

Base URL: the origin where the project is deployed.

```text
https://your-project.vercel.app
```

All image parameters are passed as query string values. Unknown parameters are ignored.

## 1. Endpoints

| Method | Path | Response | Purpose |
|--------|------|----------|---------|
| GET, HEAD | `/api` | `image/svg+xml` | Render an image |
| GET, HEAD | `/api/render` | `image/svg+xml` | Alias for `/api` |
| OPTIONS | `/api`, `/api/render` | 204 | CORS preflight |
| GET, HEAD | `/api/options` | `application/json` | List generator options |
| GET, HEAD | `/api/health` | `application/json` | Service health |
| GET, HEAD | any other `/api/*` | `application/json` | 404 response |

Non-GET, non-HEAD, and non-OPTIONS requests receive `405 Method Not Allowed` with `Allow: GET, HEAD, OPTIONS`.

## 2. Image Parameters

| Parameter | Type | Default | Notes |
|-----------|------|---------|-------|
| `type` | string | `wave` | One of the 15 registered shape names. The value is lowercased and stripped of non-letter characters before lookup. |
| `height` | integer | `120` | Clamped to 1 through 100,000. The width is fixed at 854. The UI sends `300` by default. |
| `color` | string | `B897FF` | Hex color, preset, `random`, or gradient stop list. The UI sends `gradient` by default. |
| `customColorList` | string | empty | Comma-separated palette indices used by `auto` and `gradient`. Ignored when the preset is not selected. |
| `theme` | string | `none` | Named theme. Overrides shape, font, text background, and description colors. |
| `section` | string | `header` | `header` or `footer`. Footer rotates shape paths 180 degrees. |
| `reversal` | boolean | `false` | `true` applies `scale(-1, 1)` to the shape. |
| `text` | string | empty | Main label. `-nl-` inserts a line break. |
| `textBg` | boolean | `false` | `true` draws a rounded background behind the first text line. |
| `textBgColor` | hex | `000000` | Background color. Theme values override it. |
| `fontColor` | hex | `000000` | Text color. An explicitly empty value produces an empty fill, matching upstream. |
| `fontSize` | integer | `70` | Clamped to 1 through 10,000. |
| `fontFamily` | string | system stack | Custom family. Characters `<`, `>`, `&`, `;`, `{`, and `}` are removed. |
| `fontAlign` | number list | `50` | Horizontal percentage. Comma-separated values map to lines. |
| `fontAlignY` | number list | `50` | Vertical percentage. Comma-separated values map to lines. |
| `animation` | string | `fadeIn` | `fadeIn`, `scaleIn`, `blink`, `blinking`, `twinkling`, or empty. Empty becomes `fadeIn`. |
| `rotate` | number | `0` | Rotates text and description around their center. |
| `stroke` | hex or `none` | `none` | Outline color. Use `none` to disable. |
| `strokeWidth` | number | `1`, or `0` with `stroke=none` | Clamped to 0 through 1,000. A value of `0` falls back to 1 when a visible stroke color is active. |
| `desc` | string | empty | Description label. `-nl-` inserts a line break. |
| `descSize` | integer | `20` | Clamped to 1 through 10,000. |
| `descAlign` | number | `50` | Horizontal percentage. |
| `descAlignY` | number | `60` | Vertical percentage. |
| `descColor` | string | ignored | Present for compatibility. The rendered description color is derived from `fontColor` or the theme. |

Boolean parameters are enabled only by the exact string `true`. Any other value is false.

### 2.1 Shape types

| Type | Animation | Description |
|------|-----------|-------------|
| `wave` | No | Single flowing wave path |
| `egg` | No | Curved egg profile |
| `shark` | No | Repeated curved fin profile |
| `slice` | No | Diagonal slice |
| `rect` | No | Full rectangle |
| `soft` | No | Rectangle with small corner radius |
| `rounded` | No | Large rounded rectangle |
| `cylinder` | No | Rounded cylinder ends |
| `waving` | Yes | Two overlapping animated waves |
| `venom` | Yes | Path morph between three blob shapes |
| `speech` | No | Speech bubble with a tail |
| `transparent` | No | Gradient-only transparent background |
| `blur` | Yes | Three drifting blurred circles |
| `pulse` | Yes | Pulsing central glow |
| `checkered` | Yes | Animated checker pattern |

The authoritative order is returned by `/api/options`.

### 2.2 Color presets

| Value | Behavior |
|-------|----------|
| `gradient` | Random gradient from the bundled gradient table |
| `auto` | Random flat color from the bundled palette |
| `timeAuto` | Palette entry selected by the current minute |
| `timeGradient` | Gradient entry selected by the current minute |
| `random` | Random six-digit hex generated per request |

A literal gradient is written as comma-separated `offset:hex` pairs:

```text
color=0:667EEA,100:764BA2
```

An explicit gradient is deterministic and cacheable, unlike the `gradient` preset.

### 2.3 Themes

| Theme | Shape | Text | Text background | Description |
|-------|-------|------|-----------------|-------------|
| `default` | `fffefe` | `4f94ef` | `434d58` | `434d58` |
| `dark` | `151515` | `dadada` | `9f9f9f` | `9f9f9f` |
| `radical` | `141321` | `d83a7c` | `a9fef7` | `a9fef7` |
| `merko` | `0a0f0b` | `90b302` | `68b587` | `68b587` |
| `gruvbox` | `282828` | `d8a52d` | `8ec07c` | `8ec07c` |
| `gruvbox_light` | `fbf1c7` | `bf8930` | `427b58` | `427b58` |
| `tokyonight` | `1a1b27` | `628fda` | `38bdae` | `38bdae` |
| `onedark` | `282c34` | `c6a76e` | `df6d74` | `df6d74` |
| `cobalt` | `193549` | `c576c1` | `75eeb2` | `75eeb2` |

Unknown theme names are ignored and normal color handling continues.

## 3. Examples

### 3.1 Minimal image

```text
GET /api
```

Returns the default `wave` shape at 854 x 120.

### 3.2 Header with an explicit gradient

```text
GET /api?type=waving&height=200&color=0:667EEA,100:764BA2&text=Hello
```

### 3.3 Themed card

```text
GET /api?type=rect&height=220&theme=radical&text=Capsule&desc=Theme%20demo
```

### 3.4 Footer with a description and reversed shape

```text
GET /api?type=wave&section=footer&reversal=true&height=180&color=151515&fontColor=FFFFFF&text=Footer&desc=Reversed
```

### 3.5 Text background

```text
GET /api?type=rect&color=282828&fontColor=FFFFFF&text=Hello&textBg=true&textBgColor=FF6600
```

### 3.6 Multiline text and alignment

```text
GET /api?type=rect&color=193549&fontColor=FFFFFF&text=Line%20one-nl-Line%20two&fontAlign=30,70&fontAlignY=35,65
```

### 3.7 Time-based gradient

```text
GET /api?type=waving&color=timeGradient&text=Changing
```

The response is intentionally short-lived because the selected gradient changes over time.

## 4. Response Headers

SVG responses:

```http
Content-Type: image/svg+xml; charset=utf-8
Cache-Control: public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800
ETag: "..."
X-Content-Type-Options: nosniff
Access-Control-Allow-Origin: *
Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src data:
```

The exact `Cache-Control` value depends on the query; see Section 6.

JSON responses use `application/json; charset=utf-8` and `Cache-Control: no-store`, except `/api/options`, which uses `public, max-age=3600`.

`HEAD` returns the same headers and `Content-Length` with an empty body. `OPTIONS` returns 204, `Access-Control-Allow-Methods: GET, HEAD, OPTIONS`, and `Access-Control-Max-Age: 86400`.

## 5. Status Codes and Errors

| Status | Condition | Body |
|--------|-----------|------|
| 200 | Successful render | SVG |
| 200 | Invalid `type` | `text/html`: `The value of 'type=' is invalid.` |
| 200 | Successful options or health | JSON |
| 204 | OPTIONS preflight | Empty |
| 304 | `If-None-Match` matches a long-lived deterministic response | Empty |
| 404 | Unknown `/api/*` path | `{"error":"Not Found"}` |
| 405 | Unsupported method | `Method Not Allowed` |
| 500 | Unexpected render failure | `Internal Server Error` |

The invalid-type response mirrors the live API: HTTP 200, `text/html`, and the exact message above. This is intentionally not a 400.

A request with no `type` parameter, or an empty `type`, renders `wave`. The upstream deployment returns an internal error for that case; defaulting is an intentional robustness difference.

## 6. Caching

| Query class | Example | Cache-Control |
|-------------|---------|---------------|
| Deterministic | `color=AABBCC` | `public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800` |
| Deterministic explicit gradient | `color=0:667EEA,100:764BA2` | `public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800` |
| Theme | `theme=radical` | `public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800` |
| Random | `color=random`, `color=auto`, `color=gradient` | `no-store` |
| Time-based | `color=timeAuto`, `color=timeGradient` | `public, max-age=0, s-maxage=30, stale-while-revalidate=60` |

ETag validation is available for responses with long-lived caching. The ETag is a quoted SHA-1 hash of the response body. A matching `If-None-Match` returns 304 with the same ETag and cache header.

## 7. Options Endpoint

```http
GET /api/options
```

```json
{
  "types": [
    "cylinder",
    "egg",
    "rect",
    "rounded",
    "shark",
    "slice",
    "soft",
    "wave",
    "transparent",
    "speech",
    "venom",
    "waving",
    "blur",
    "pulse",
    "checkered"
  ],
  "animations": ["fadeIn", "scaleIn", "blink", "blinking", "twinkling"],
  "colorPresets": ["gradient", "auto", "timeAuto", "timeGradient"]
}
```

The UI uses this response to populate selects. Fallback lists in `src/generator/config.ts` keep the form usable if the request fails.

## 8. Health Endpoint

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

`uptime` is the Node process uptime in seconds. It resets on a cold start and is not a deployment uptime measurement. Use the HTTP status and `status` field for health checks.

## 9. Compatibility Notes

- `descColor` is accepted but ignored. The description color is derived from `fontColor` or the theme's `textBg` value.
- Text and description values are XML-escaped. Raw markup is not injected.
- Invalid numeric values fall back to defaults. Out-of-range numbers are clamped.
- Hex colors are validated. Invalid colors fall back to the default.
- `fontColor=` with an empty value produces an empty fill, preserving the live quirk.
- `customColorList` affects `auto` and `gradient`, not the time-based presets.
- `/api/health` is an addition and is not present on the upstream deployment.
- The API is stateless. There are no API keys, cookies, or per-user limits in the application itself. Vercel platform limits still apply.
