<div align="center">

# Travel Rescue — Servicer (Maintenance) App

### Keep rescue kits in circulation — inspect, launder, repair, recycle.

The maintenance side of the Travel Rescue ecosystem: servicers work a queue of **returned kits**,
run the **quality gate**, set the outcome, and earn a fee per completed job.

![Status](https://img.shields.io/badge/status-Phase%2010%20%E2%80%94%20live%20demo-5C1A46)
![Platform](https://img.shields.io/badge/platform-Expo%20%2B%20React%20Native-000020)
![Backend](https://img.shields.io/badge/backend-Convex%20(shared)-4F46E5)
![RBAC](https://img.shields.io/badge/RBAC-server--enforced-1E8A5F)

</div>

> **Satellite app.** A client of the **Convex backend owned by
> [`travel-rescue-customer`](https://github.com/plinkdev1/travel-rescue-customer)** (canonical).
> Every action is RBAC-guarded server-side (`servicing:manage`). White-labelled from `tenants.theme`.

## What it does

When a used kit is returned (often in a different city from where it was collected), it reaches a
**servicer** for the **quality gate**:

- **Laundered & re-bagged** → passes quality, goes back into circulation.
- **Recycled** / **Disposed** → retired.
- **Returned to brand** → consignment items go back to the supplying brand.

Each completed job pays the **servicer fee** (a configurable share of the order rental, set in
Admin → Fees & payouts). See the canonical repo's
[`docs/ECOSYSTEM-FLOWS.md`](https://github.com/plinkdev1/travel-rescue-customer/blob/main/docs/ECOSYSTEM-FLOWS.md).

## Screenshots

| Onboarding | Queue | Inspect | Earnings | Settings |
|:---:|:---:|:---:|:---:|:---:|
| <img src="./docs/screenshots/01-onboarding.png" width="150" alt="Onboarding"> | <img src="./docs/screenshots/02-queue.png" width="150" alt="Service queue"> | <img src="./docs/screenshots/03-job.png" width="150" alt="Inspect & outcome"> | <img src="./docs/screenshots/04-earnings.png" width="150" alt="Earnings"> | <img src="./docs/screenshots/05-settings.png" width="150" alt="Settings"> |

## Tech stack

Expo + Expo Router + React Native Web · Convex (`convex/react`, shared real-time backend) ·
Zustand · TypeScript. Design tokens vendored from `@rebound/ui`.

## Getting started

> **Standing up your quality gate (B2B)?** See [`docs/SETUP.md`](docs/SETUP.md) — point at your backend,
> provision servicers (RBAC + serviceTypes), work the inspect → outcome → payout loop, deploy. Rollout
> cadence: the **30/60/90 Launch Playbook** in the `travel-rescue-ecosystem` bundle.

```bash
# 1) Start the canonical backend (from the travel-rescue-customer repo):
#    CONVEX_AGENT_MODE=anonymous pnpm --filter @rebound/backend dev   # http://127.0.0.1:3210
#    pnpm --filter @rebound/backend seed
# 2) Run this app:
pnpm install
EXPO_PUBLIC_CONVEX_URL=http://127.0.0.1:3210 npx expo start --web
```

Demo-mode resolves the seeded `servicer` user until Convex Auth lands; RBAC behind every action is real.

## License

Proprietary — © 2026. No third-party trademarks or third-party brand IP are used.

## 🎥 Walkthrough

A screen recording of the main flows is committed at
[`docs/videos/servicer-walkthrough.webm`](docs/videos/servicer-walkthrough.webm) (324K). GitHub shows a **View raw**
download for `.webm` files — click through to download and play. _(Optional: host it on YouTube/Loom and paste the
link in the table below for an inline player.)_

| Demo | What it shows | Hosted |
|---|---|---|
| **Servicer (QC inspector) app** | Queue → **Quality control** (open sealed returns at a trusted QC hub → pass / fail) → earnings | _(add link)_ |

## 📄 Ownership & license

Proprietary software. Intellectual property is **retained by [Developer]**; **[Client]** holds a
**perpetual license** to run, modify, and deploy it (see [`LICENSE`](LICENSE)). Your deployment, data,
keys, and branding are yours. The builder's involvement ends at handover; ongoing support is a separate,
optional contract. Full statement: [`docs/OWNERSHIP.md`](docs/OWNERSHIP.md).

## Status & roadmap

**QC inspector app — feature-complete PoC** (v0.8.1). Part of the Travel Rescue ecosystem — the full, canonical status register (what's shipped ecosystem-wide and the standards/hardening backlog) lives in **`travel-rescue-customer/ROADMAP.md`**.

- **Shipped here:** inspection queue for returned sealed kits, quality outcomes (launder / recycle / dispose / return-to-brand), servicing earnings.
- **Ahead (tracked centrally):** real auth, real payment capture, native mobile builds, and the trust/safety/compliance + testing/docs hardening backlog; plus the per-capability earnings preview.
