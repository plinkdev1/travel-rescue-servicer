<div align="center">

<img src="./docs/brand/readme-banner.jpg" alt="Travel Rescue — Checked before it goes out again" width="100%" />

# Travel Rescue · Servicer app

**Inspect, launder, restock and reseal returned kits — or retire what can't be saved — with a record at every step.**

![status](https://img.shields.io/badge/status-proof%20of%20concept-FF5A1F)
![role](https://img.shields.io/badge/role-Satellite%20%C2%B7%20Expo-6B6862)
![backend tests](https://img.shields.io/badge/backend%20tests-279%20tests-1E8A5F)

<a href="#the-idea-in-one-minute">The idea</a> · <a href="#the-storefront">The storefront</a> · <a href="#what-this-repository-is">This repository</a> · <a href="#the-platform">The platform</a> · <a href="#where-it-stands">Where it stands</a> · <a href="#ownership">Ownership</a>

</div>

> [!TIP]
> **Try it**
>
> | | |
> |---|---|
> | **Every prototype on your computer** — Windows and Mac, offline, sample data, demo sign-in | [Travel Rescue Sandbox](https://github.com/plinkdev1/travel-rescue-customer/releases/latest) |

> [!NOTE]
> **This is a proof of concept**, built end to end by one developer to show product and
> engineering range: 8 apps on one real-time backend, white-label from day one, in
> two brand editions. It is not a launched company. Cities, prices, reviews and brands on
> screen are samples; payments are simulated.

## The idea in one minute

**The problem.** Millions of bags go astray every year, and the traveller standing at an
empty carousel has the same problem every time: nothing to wear tonight, nothing to brush
their teeth with, and a day of shopping ahead of them. The cause varies — the airline lost
it, it was stolen while they looked the other way, it went over the side of a boat — the
moment doesn't.

**The answer.** A sealed, ready-packed rescue kit — clothes in their size, new toiletries,
a charger, a bag — waiting at a café, hotel or locker nearby, or delivered, in about twenty
minutes. When the luggage turns up, they reseal the kit and drop it at any point and the
deposit comes back. Or they keep it and pay its full value. Nobody has to decide at the
worst moment of their trip.

**Why it can work.** Brands pay for a place in the kits, tier by tier — a captive,
high-intent customer opening their product at exactly the moment they need it. And the hard
part, a network of lockers and partner shops in every city, already exists: a luggage-storage
network could carry the kits on shelves it already has, for the same travellers.

## The storefront

The Travel Rescue website — how a traveller first meets the product. Four kit tiers, a booking flow
in the commerce style, built for phones first.

| Home | Four kit tiers |
|:---:|:---:|
| <img src="./docs/brand/site-home.png" width="420" alt="Travel Rescue home page" /> | <img src="./docs/brand/site-kits.png" width="420" alt="Travel Rescue kit tiers: Essentials, Comfort, Premium, Luxury" /> |
| **A kit page** | **On a phone** |
| <img src="./docs/brand/site-kit-page.png" width="420" alt="Travel Rescue Luxury Kit page" /> | <img src="./docs/brand/site-phone.png" width="200" alt="Travel Rescue home page on a phone" /> |

## What this repository is

The app for service partners — the people who make a returned kit ready to go out again:

- **A queue of returned kits**, oldest first, each with its custody trail and seal history.
- **Inspect:** check every item against the packing list, note damage, take what's missing.
- **Decide:** launder and restock, repair, or retire an item — every outcome recorded.
- **Reseal** with a new numbered seal and send the kit back into stock at a rescue point.
- Account, security, settings and inbox come from the provider apps' shared layer, copied from
  [travel-rescue-partner](https://github.com/plinkdev1/travel-rescue-partner).

## Screens

Captured from the live app against a local backend by its browser journey (32 of 32 checks).

| Sign in | Service queue | A service job | Quality control | Earnings |
|:---:|:---:|:---:|:---:|:---:|
| <img src="./docs/screenshots/sign-in.png" width="170" alt="Sign in to work" /> | <img src="./docs/screenshots/queue.png" width="170" alt="Queue of returned kits" /> | <img src="./docs/screenshots/job.png" width="170" alt="A job with its outcome" /> | <img src="./docs/screenshots/quality-control.png" width="170" alt="Quality control at the hub" /> | <img src="./docs/screenshots/earnings.png" width="170" alt="Earnings" /> |

## Run it

```bash
npm install
EXPO_PUBLIC_CONVEX_URL=http://127.0.0.1:3210 npm run web    # against a local backend
npm run typecheck
```

The backend runs from [travel-rescue-customer](https://github.com/plinkdev1/travel-rescue-customer);
its `node e2e/live/servicer.cjs` drives this app through sign-in, an inspection and a reseal in
a real browser.

## The platform

One Convex backend, owned by [travel-rescue-customer](https://github.com/plinkdev1/travel-rescue-customer), and the
apps around it. Each app is its own repository and talks to the backend through one typed
API file generated from the backend (261 public functions).

| Repository | For | Built with | What it does |
|---|---|---|---|
| [travel-rescue-customer](https://github.com/plinkdev1/travel-rescue-customer) | Travellers | Expo (iOS · Android · web) | customer app + backend |
| [travel-rescue-partner](https://github.com/plinkdev1/travel-rescue-partner) | Rescue points: spot owners, agents, hosts | Expo (mobile) | rescue points |
| [travel-rescue-driver](https://github.com/plinkdev1/travel-rescue-driver) | Couriers | Expo (mobile) | delivery and returns |
| **travel-rescue-servicer** (this repo) | Service partners | Expo (mobile) | inspection and refurbishment |
| [travel-rescue-admin](https://github.com/plinkdev1/travel-rescue-admin) | Operators and brand partners | Next.js (web) | Admin and brand console |
| [travel-rescue-internal-ops](https://github.com/plinkdev1/travel-rescue-internal-ops) | Platform staff | Vite (web) | Internal operations console |
| [travel-rescue-operator-toolkit](https://github.com/plinkdev1/travel-rescue-operator-toolkit) | New operators | Vite (web) | Operator toolkit |
| [travel-rescue-website](https://github.com/plinkdev1/travel-rescue-website) | Visitors | Vite (web) | two editions |

The same apps ship as a second brand, **Rebound**, in
[rebound-ecosystem-bundle](https://github.com/plinkdev1/rebound-ecosystem-bundle); everything visual comes from the
tenant's theme, so a new edition is configuration, not a fork. The whole family, with a
screenshot tour of every surface, is in [travel-rescue-ecosystem](https://github.com/plinkdev1/travel-rescue-ecosystem).

## Where it stands

What is verified:

- The backend's 279 tests in 58 files run in memory with `convex-test`, and the type
  checker passes in every app.
- Real browser journeys drive the customer, partner, driver, servicer and admin apps against a
  local backend: sign in, invitations, hand-overs, deliveries, inspections, money actions.
- Sign-in is real (Convex Auth): every function finds the caller from the session, never from
  an argument; each app has its own sign-in; staff join by invitation only.

What is not done yet, on purpose and in writing ([audit](https://github.com/plinkdev1/travel-rescue-customer/blob/main/docs/AUDIT-2026-11.md)):

- **Payments are simulated.** Stripe Connect is the proposed provider, pending the owner's
  decision; exactly one provider is ever active per operator.
- **Third-party keys are obfuscated, not encrypted**, in the Integrations table. Real
  encryption comes before any real key is stored.
- Tenant separation and money handling are being hardened in the order the audit sets.

## Ownership

© 2026 [plinkdev1](https://github.com/plinkdev1). All rights reserved. Shared for evaluation as a proof of concept;
no licence to use, copy or deploy it is granted without written permission. Brand names inside
the kits are fictional stand-ins. Payment-scheme and other third-party marks belong to their
owners and appear only to show accepted payment methods.
