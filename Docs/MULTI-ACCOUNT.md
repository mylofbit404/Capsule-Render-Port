# Multiple GitHub Accounts

The deployment has no concept of a GitHub account. There is no OAuth app, no token exchange, no per-user record, no cookie, and no database. One deployment can serve images embedded by any number of GitHub users, organizations, repositories, and profile READMEs.

## 1. What Is Shared and What Is Not

| Shared across all accounts | Not stored per account |
|----------------------------|------------------------|
| The deployed site and API origin | No GitHub username |
| The static application and functions | No per-user settings |
| Bundled themes, palettes, and data tables | No saved generator state |
| Vercel edge cache entries keyed by full URL | No private data |
| One optional `VITE_REPOSITORY_URL` link at build time | No account list or allowlist |

Every generated image is a self-contained GET request. The only things that differ between accounts are the Markdown pasted into GitHub and GitHub's own image proxy caching.

## 2. Using One Deployment from Many Accounts

Assume the production origin is `https://capsule.example.com`.

Any account can add a README header in any repository. The generator's `Copy Markdown` output is ready for READMEs; `Copy HTML` is available for HTML pages, `Copy URL` returns the raw SVG URL, and `Open image` remains available.

```markdown
![Header](https://capsule.example.com/api?type=waving&height=200&color=0:667EEA,100:764BA2&text=Hello)
```

Switching GitHub accounts, opening a repository owned by an organization, or using a profile README named `username/username` requires no change to the image URL. Nothing is bound to the repository it is used in.

Recommended image query for stable multi-account output:

```text
type=waving
height=200
color=0:667EEA,100:764BA2   (explicit stops, or a hex color, or a theme)
text=<label>
```

For raw API URLs, avoid `color=random`, `color=auto`, `color=gradient`, `timeAuto`, and `timeGradient` for images that must render identically everywhere. Those API values intentionally vary. The browser generator snapshots those presets to explicit output, so URLs copied from the UI match its preview. Use `no-store` responses as documented in `API.md`.

## 3. Generated URL Origin

The generator creates URLs with `window.location.origin`.

| Surface | Generated origin |
|---------|------------------|
| `https://capsule.example.com/` | `https://capsule.example.com` |
| `https://your-project.vercel.app/` | `https://your-project.vercel.app` |
| `http://localhost:5173/` | `http://localhost:5173` |
| `http://localhost:4173/` | `http://localhost:4173` |

If a user generates a URL on a preview or local origin, that URL only remains useful while that origin serves the same API. Copy a URL generated on the canonical production origin for sharing across accounts.

Local URLs are not reachable from GitHub. Re-generate on the public deployment before pasting into a README.

## 4. GitHub Image Proxy

GitHub fetches remote images through its own proxy rather than requesting them directly from every reader.

- The proxy needs a public HTTPS URL.
- The response must be `image/svg+xml` or a renderable image type. This API returns `image/svg+xml; charset=utf-8`.
- CORS `*` and no authentication are already provided.
- The proxy may cache images independently of the API's `Cache-Control`.
- A changed image with the same URL can remain stale in GitHub's cache even if Vercel's cache is purged.

For independent renders, change a query parameter such as `text`, `height`, `color`, or a harmless cache-busting value you add to the URL. GitHub still applies its own cache.

## 5. Deployment Protection Must Be Off

If the Vercel production deployment requires authentication, GitHub's image proxy cannot fetch the SVG. The README shows a broken image while an authenticated browser may work.

Disable Vercel Authentication, Password Protection, and similar protection on the production deployment used for README images. Protecting preview deployments only is fine.

## 6. Per-Account Forks and Separate Deployments

A shared deployment is not required. Each account can also:

1. Fork the repository into their own GitHub account.
2. Import that fork into their own Vercel project.
3. Optionally set `VITE_REPOSITORY_URL` to their fork URL.
4. Use their own Vercel domain or custom domain.

Because the image URL uses the current origin, forks and separate deployments do not interfere. Nothing needs to be registered in this project.

### 6.1 Branding links

Only the header brand and GitHub corner link are configurable, with `VITE_REPOSITORY_URL`. The default is `https://github.com/mylofbit404/Capsule-Render-Port`. The image API is unaffected. The variable is read at build time and requires a redeploy after change.

## 7. Private Repositories

Images in private repository READMEs are still fetched by GitHub's image proxy. The image API itself does not check the requesting repository's visibility. The deployment must still be publicly reachable. Contents placed in `text` or `desc` are sent to the image server as query parameters.

## 8. Multiple Keep-Alive URLs

The optional GitHub Actions workflow can monitor several deployments. This list belongs to a repository and is independent of image consumers.

```text
KEEP_ALIVE_URLS=https://project-a.vercel.app,https://project-b.vercel.app,https://capsule.example.com
```

See `DEPLOYMENT.md`. Multiple consumers do not need to add anything to this list.

## 9. Shared Resource Usage

One deployment means shared infrastructure.

- All consumers share Vercel bandwidth and function invocation quotas for the project.
- Cached deterministic URLs reduce duplicate rendering.
- Random presets bypass caching.
- Heavy multi-account use may require a paid plan or a higher-cache canonical domain.
- There are no application-level per-account limits. Platform-level protection, if enabled on Vercel, applies to all traffic.

## 10. Security and Privacy

- No GitHub token is needed to render images.
- No account identity is read from GitHub.
- No request body is accepted.
- Only query parameters are used.
- Avoid embedding secrets or personal data in `text`, `desc`, or custom gradient values. Those strings travel in URLs and may appear in server logs.
- CORS is `*` because GitHub and arbitrary accounts embed images from the same public origin.

## 11. Account Switching Checklist

- Confirm the pasted URL starts with the canonical production origin.
- Confirm the deployment is public.
- Confirm `/api/health` returns 200 on the same origin.
- Confirm `/api?type=rect&color=AABBCC&text=Hello` returns SVG.
- Use stable colors and explicit gradient stops for permanent READMEs.
- If GitHub shows a cached old image, change a query parameter.
- No token, sign-in, or per-account configuration is required.
