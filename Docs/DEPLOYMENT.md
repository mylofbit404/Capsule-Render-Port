# Deployment

The project targets Vercel's free Hobby tier:

- Static HTML, JS, and CSS from the CDN.
- Node.js 22 functions for `/api`, `/api/options`, and `/api/health`.
- No database, storage bucket, queue, or external service.
- One daily cron request to `/api/health`.
- Optional GitHub Actions keep-alive for one or more deployments.

## 1. Prerequisites

- A Git repository containing this project.
- A Vercel account.
- Node.js 22.12 or newer for local verification.
- Optional: a GitHub repository if the keep-alive workflow will be used.

## 2. Deploy from the Vercel Dashboard

1. Push the project to GitHub, GitLab, or Bitbucket.
2. In Vercel, open **Add New Project** and import the repository.
3. Set the root directory to the repository root.
4. Keep the framework preset **Vite**. `vercel.json` supplies:
   - Install command: `npm install`
   - Build command: `npm run build`
   - Output directory: `dist`
5. Confirm the Node.js version is **22.x** under project settings if Vercel does not pick it up from `package.json`.
6. Do not add environment variables unless you want to change the repository link. See Section 4.
7. Deploy.

The first build runs TypeScript checking through `npm run build` and then produces `dist/`.

## 3. Deploy from the CLI

```bash
npx vercel login
npx vercel link
npx vercel --prod
```

`vercel link` associates the directory with a Vercel project. `vercel --prod` builds and promotes a production deployment. The CLI reads the same `vercel.json`.

To test a preview deployment:

```bash
npx vercel
```

Preview deployments expose their own function URLs. Generated image URLs use the preview origin, so preview links are self-contained.

## 4. Environment Variables

No environment variable is required.

| Variable | Scope | When to set it |
|----------|-------|----------------|
| `VITE_REPOSITORY_URL` | Vercel build environment | Set it to your fork or organization URL if the header brand and GitHub corner should not point at the upstream repository |
| `VERCEL_TOKEN` | Vercel CLI environment | Optional token for non-interactive CLI deployment. Leave empty in `.env.example`; prefer `npx vercel login`. Never commit a real token. |

`VITE_REPOSITORY_URL` is embedded into the static bundle at build time. After changing it, trigger a new deployment. Setting it only for the Production environment leaves preview deployments on the default upstream link.

`VERCEL_TOKEN` is not read by the web application. `.env.example` includes `VERCEL_TOKEN=` empty. `npx vercel link` may create `.vercel/` and `.env.local`; both are ignored by `.gitignore`. No real `.env` file is required. No `VERCEL_TOKEN`, `API_KEY`, or other API key needs to be committed.

Do not put secrets in `VITE_*` variables. They are exposed to the browser by design.

## 5. Vercel Configuration

`vercel.json` contains:

| Setting | Value | Effect |
|---------|-------|--------|
| `framework` | `vite` | Uses the Vite preset |
| `buildCommand` | `npm run build` | Typecheck and production build |
| `outputDirectory` | `dist` | Static output |
| `installCommand` | `npm install` | Dependency installation |
| `crons` | `/api/health` at `0 4 * * *` | Daily health request |
| `/assets/(.*)` header | `Cache-Control: public, max-age=31536000, immutable` | Hashed assets never change |
| `/` headers | `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` | Baseline browser hardening |

Vercel Hobby cron jobs run at most once per day. The scheduler may execute within the scheduled hour rather than at the exact minute. The cron only runs against a production deployment.

## 6. Post-Deploy Verification

Replace `BASE` with the production origin.

```bash
BASE="https://your-project.vercel.app"

curl -sS -o /dev/null -w 'page: %{http_code} %{content_type}\n' "$BASE/"
curl -sS -o /dev/null -w 'api:  %{http_code} %{content_type}\n' \
  "$BASE/api?type=rect&height=200&color=AABBCC&text=Hello"
curl -sS -o /dev/null -w 'opts: %{http_code} %{content_type}\n' "$BASE/api/options"
curl -sS "$BASE/api/health"
```

Expected results:

- `/` returns 200 `text/html`.
- `/api` returns 200 `image/svg+xml`.
- `/api/options` returns 200 JSON with 15 types.
- `/api/health` returns `{"status":"ok",...}`.

Render checks:

```bash
# Explicit gradient
curl -sS "$BASE/api?type=waving&height=220&color=0:667EEA,100:764BA2&text=Hello" \
  -o /tmp/header.svg
head -c 120 /tmp/header.svg

# Theme
curl -sS "$BASE/api?type=rect&theme=radical&text=Theme&desc=Demo" \
  -o /tmp/theme.svg

# Invalid type, expected HTTP 200 text/html
curl -sS -D - "$BASE/api?type=invalid" -o /tmp/invalid.txt
cat /tmp/invalid.txt
```

The invalid type body must be exactly:

```text
The value of 'type=' is invalid.
```

## 7. GitHub Actions Keep-Alive

The workflow is optional. Vercel functions cold start on demand and do not shut down permanently, so the site works without pings. The workflow is useful for scheduled verification and for keeping a deployment warm.

1. Open the GitHub repository.
2. Go to **Settings > Secrets and variables > Actions > Variables**.
3. Create a repository variable named `KEEP_ALIVE_URLS`.
4. Set it to one or more base URLs, separated by commas or newlines:

```text
https://your-project.vercel.app,https://capsule.example.com
```

5. Enable Actions for the repository if they are disabled.
6. Run **Keep Alive** once with **Run workflow** to verify it.

The workflow:

- Runs daily at 04:17 UTC and on manual dispatch.
- Trims whitespace around each URL.
- Rejects values that do not start with `http://` or `https://`.
- Requests `<base>/api/health` with a 20 second timeout.
- Reports a warning for each failed URL and exits non-zero if any failed.

If `KEEP_ALIVE_URLS` is empty or unset, the workflow exits successfully with a notice. It does not guess a URL.

GitHub can disable scheduled workflows after a period of repository inactivity. Check the Actions tab if the schedule stops running, and re-enable the workflow.

## 8. Multiple Deployments

Each Vercel project has its own origin and its own functions. To monitor several:

```text
KEEP_ALIVE_URLS=https://project-a.vercel.app,https://project-b.vercel.app
```

Generated image URLs automatically use the origin of the deployment that served the page. There is no central domain configuration to update.

## 9. Custom Domain

1. Open the Vercel project.
2. Go to **Settings > Domains**.
3. Add the domain and follow the DNS instructions.
4. Wait for the certificate to be issued.
5. Open the site on the custom domain and copy a fresh image URL.

Vercel issues and renews TLS certificates automatically. Pick one canonical domain for README images so that caches and analytics remain consistent.

## 10. Deployment Protection

Public README images must be reachable without authentication. Do not enable Vercel Authentication, Password Protection, or another deployment protection mode on the production deployment. GitHub's image proxy cannot authenticate.

Preview deployments may be protected without affecting production. Verify production with:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' \
  "https://your-project.vercel.app/api?type=rect&text=Hello"
```

A 401 or 403 means protection is intercepting the request.

## 11. Rollback

Every deployment is immutable. To roll back:

1. Open **Deployments** in the Vercel project.
2. Select the last known-good production deployment.
3. Choose **Promote to Production**.
4. Re-run the post-deploy checks.

The project has no database migrations, so a rollback only changes the deployed code and configuration. If the rollback also needs to revert `vercel.json`, revert that file in Git and redeploy.

## 12. Troubleshooting

### 12.1 `Unavailable`, `The image API is unavailable`, or `FUNCTION_INVOCATION_FAILED`

The preview `<img>` or `/api` request failed.

1. Use the **production** URL, not a protected preview URL.
2. Check `https://YOUR-PROJECT.vercel.app/api/health`. Expected HTTP 200 and `{"status":"ok"}`.
3. Check `https://YOUR-PROJECT.vercel.app/api?type=waving&height=300&color=0:667EEA,100:764BA2&text=Input+text`. Expected HTTP 200 `image/svg+xml`.
4. Check `/api/options`. Expected HTTP 200 JSON.
5. Disable **Deployment Protection** / Vercel Authentication for production and public images. `Protected by Vercel Authentication` and `302` responses are not SVG.
6. Confirm `/api`, `api/`, `server/`, `engine/`, and `engine/data/` are in the deployed repository and not ignored.
7. Open Vercel function logs. `npx vercel link`, then `npx vercel logs <deployment-url> --limit 100`. Also `npx vercel curl <deployment-url>`.
8. Redeploy after fixes with `npx vercel --prod`, or `npx vercel build --yes --environment production && npx vercel deploy --prebuilt --prod`.
9. Run locally: `npm run typecheck`, `npm test`, `npm run build`, `npx vercel build --yes --environment production`.

### 12.2 `ERR_MODULE_NOT_FOUND: Cannot find module '/var/task/server/handler'`

Vercel emits native ESM `.js` output. The project keeps `"type": "module"`. All relative server/engine imports must include `.js`, and JSON imports must use `with { type: "json" }`. `src/generator/query.ts` uses consistent JSON import attributes for the same JSON modules.

Expected imports:

```ts
export { handleNodeRequest as default } from "../server/handler.js";
import { readQuery } from "../engine/query.js";
import { MODEL_TYPES, MODELS } from "./models/index.js";
import gradients from "./data/gradients.json" with { type: "json" };
```

Do not remove the `.js` extension. Local Vite can work without it, but Vercel cannot. Rebuild with `npx vercel build --yes --environment production`. Generated `.vercel/output/functions/api/*/**.js` imports can be checked, but `.vercel/` is not committed.

### 12.3 Non-fatal npm and Vercel warnings

- `Warning: Detected "engines": { "node": ">=22.12.0" } ... automatically upgrade when a new major Node.js Version is released`: not fatal. It means `engines.node` is a minimum, not a pin. Vercel may use Node 26. This project supports Node 22.12+; pin `22.x` in project settings or `engines.node` if strict Node 22 is required.
- `npm warn Unknown env config "cache-dir"`: npm version/environment warning, not project code.
- `npm warn install-scripts ... esbuild postinstall`, `fsevents install`, `allowScripts`: install-script review warning. Build and tests still pass. Approve only official packages if strict npm policy requires no warnings.
- `npm warn install-scripts Run npm install-scripts ls` / `npm install-scripts approve <pkg>`: review command, not a build failure.
- `npm audit` findings: separate security review. Run `npm audit` and `npm audit --omit=dev`. `npm audit fix --force` can upgrade pinned `vite`, `vitest`, or UI packages and break byte-identical UI parity; do not apply automatically. `react-router` via `bmates-ui` currently has no fix. See `TESTING.md`.
- `npm warn Unknown env config` and `npm notice run`: nonfatal.

### 12.4 Common production routing issues

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| `/` works, `/api` returns 404 | Function files were not included in the deployment | Confirm `api/index.ts`, `api/options.ts`, `api/health.ts` exist at repository root and redeploy |
| `FUNCTION_INVOCATION_FAILED` | Build or runtime error | Open Vercel function logs, check `ERR_MODULE_NOT_FOUND`, redeploy |
| `ERR_MODULE_NOT_FOUND /var/task/server/handler` | Extensionless ESM import in Vercel output | Use `.js` imports and JSON `with { type: "json" }`; rebuild |
| `Protected by Vercel Authentication`, `302`, `401`, `403` | Deployment Protection | Disable for production/public images; use production alias; `npx vercel curl` for protected previews |
| `in preview unavailable`, `Unavailable`, `The image API is unavailable` | `/api?...` request failed | Check `/api/health`, generated `/api` URL, logs, protection, production vs temporary preview |
| `The value of 'type=' is invalid.` | Unknown `type` | Use one of 15 registered types; response is HTTP 200 `text/html` |
| `The local API is unavailable. Run project with npm start` | Old message from previous build | Redeploy current source; current message checks `/api/health` |
| GitHub shows broken image, direct URL works | GitHub proxy cannot authenticate | Disable protection; ensure `image/svg+xml`; wait for GitHub cache or change query parameter |
| GitHub shows old image | GitHub proxy or Vercel edge cache | Change query parameter or purge Vercel cache |
| Cron does not run | Hobby daily limit, no production deployment, invalid schedule | Confirm production and root `vercel.json` |
| Keep-alive workflow fails | Bad URL, deployment down, Actions disabled | Check `KEEP_ALIVE_URLS`, `/api/health`, Actions logs |
| Custom domain wrong deployment | Domain assigned to another project | Reassign domain |
| `VITE_REPOSITORY_URL` no effect | Build-time variable changed after build | Redeploy |

## 13. Free-Tier Notes

- Static assets are served from the CDN and do not consume function invocations.
- Deterministic image requests are cached at the edge, reducing function work.
- Random color presets are not cached and invoke the function each time.
- Cron requests count as function invocations.
- Hobby cron scheduling is limited to once per day.
- Vercel plan quotas and terms can change. Check the project dashboard and the current Vercel pricing page before relying on a specific limit.
- Confirm that the intended use fits Vercel's Hobby terms. Commercial use may require a paid plan.

## 14. Related Documents

- [OPERATIONS.md](OPERATIONS.md): monitoring, cache operations, and incident response
- [MULTI-ACCOUNT.md](MULTI-ACCOUNT.md): using one deployment across GitHub accounts
- [API.md](API.md): endpoint and header reference
