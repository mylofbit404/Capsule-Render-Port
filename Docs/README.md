# Documentation

This directory contains the project-specific documentation for the Capsule Render port. The root [README](../README.md) covers installation and basic use. [PLAN.md](../PLAN.md) records scope, decisions, and delivery status.

| Document | Purpose |
|----------|---------|
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design, request flow, engine internals, and security choices |
| [API.md](API.md) | Endpoints, query parameters, response headers, caching, and examples |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Vercel project setup, cron, keep-alive, custom domains, and rollback |
| [MULTI-ACCOUNT.md](MULTI-ACCOUNT.md) | Using one deployment across multiple GitHub accounts and forks |
| [OPERATIONS.md](OPERATIONS.md) | Availability model, monitoring, cache operations, and incident response |
| [TESTING.md](TESTING.md) | Automated test commands, coverage, and parity methodology |
| [UI-PARITY.md](UI-PARITY.md) | DOM, stylesheet, and screenshot comparison evidence |
| [ATTRIBUTION.md](ATTRIBUTION.md) | Upstream license, copied work, and modification record |

Recommended reading order for a new maintainer:

1. `ARCHITECTURE.md`
2. `API.md`
3. `DEPLOYMENT.md`
4. `TESTING.md`
5. `OPERATIONS.md`

The screenshots in `assets/` are referenced by the root README and `UI-PARITY.md`.
