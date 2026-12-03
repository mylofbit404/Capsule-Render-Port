# Attribution

## 1. Upstream Project

This project is a port of **Capsule Render** by **Ye-Chan Kang (kyechan99)**.

| Field | Value |
|-------|-------|
| Upstream name | Capsule Render |
| Upstream repository | `kyechan99/capsule-render` |
| This port repository | `https://github.com/mylofbit404/Capsule-Render-Port` |
| Live upstream | `https://capsule-render.vercel.app/` |
| Original copyright | (c) 2020 Ye-Chan Kang |
| License | MIT |
| Reference commit | `050f139e07d2c85ddcdcf8897d38fdd1c62897b8` |
| Reference snapshot | 2026-12-03 |

This port is an independent derivative work. It is not an official release from the upstream author and does not imply endorsement.

## 2. What Was Taken from Upstream

The upstream MIT-licensed material used in this project includes:

- The original React generator UI markup and structure.
- The upstream stylesheet and component class names.
- The pinned production combination of bmates-ui 1.1.5, React 19, and Vite 7.1.7.
- The original SVG shape models and their exact output.
- The original query semantics, defaults, animation names, and color resolution order.
- The bundled palette, gradient, and theme JSON data.
- Text, description, stroke, rotation, reversal, and section behavior.
- The inline theme bootstrap and `capsule-render-theme` storage key.
- The original MIT license notice, retained unchanged.

## 3. What This Port Adds or Changes

The derivative changes are documented in `ARCHITECTURE.md`, `API.md`, and `UI-PARITY.md`. In short:

- Rewritten as a clean TypeScript project with separated engine, server, and UI layers.
- The engine is framework-independent and tested directly.
- A shared HTTP handler serves Vercel functions and Vite development middleware.
- Generated image URLs use the current deployment origin instead of a hardcoded domain.
- The optional repository link can be changed with `VITE_REPOSITORY_URL`.
- Google Tag Manager, gtag, AdSense, and `noscript` analytics fallback are removed.
- A missing `type` renders `wave` instead of surfacing an internal error.
- XML escaping, control-character removal, numeric clamps, color validation, and font sanitization are added.
- Cache headers, ETag, 304 handling, CORS, `HEAD`, `OPTIONS`, CSP, and `nosniff` are implemented.
- `/api/health` is added for monitoring and cron.
- `/api/render` is added as an explicit alias.
- `/api/options` is generated from the model registry.
- Vercel deployment configuration, a daily health cron, `.gitignore`, and a multi-URL GitHub Actions keep-alive workflow are added.
- Unit and HTTP tests are added with Vitest.
- Project documentation, this attribution, and the `MIT` license for this port are added.

No visual redesign is intended. Parity evidence is in `UI-PARITY.md` and `TESTING.md`.

## 4. Dependency Licenses

The application depends on the following packages, which carry their own licenses. The full text is in each package under `node_modules/`.

| Package | License |
|---------|---------|
| bmates-ui 1.1.5 | MIT |
| React 19.3.1 / react-dom | MIT |
| Vite 7.1.7 | MIT |
| @vitejs/plugin-react 5.0.4 | MIT |
| TypeScript 5.9.3 | Apache-2.0 |
| Vitest 3.2.4 | MIT |

## 5. MIT License

This project is distributed under the MIT License. The root `LICENSE` file retains the upstream notice and adds a copyright line for this port. Upstream license text:

```text
MIT License

Copyright (c) 2020 Ye-Chan Kang

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The project-specific `LICENSE` is:

```text
MIT License

Copyright (c) 2020 Ye-Chan Kang
Copyright (c) 2026 Capsule Render Port contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 6. Names

"Capsule Render" refers to the original upstream project. This port uses the name "Capsule Render Port" to identify itself. No trademark rights are asserted. If deploying publicly, confirm that the chosen deployment name does not imply endorsement by the upstream author.
