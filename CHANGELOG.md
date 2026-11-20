# Changelog

All notable changes to **Travel Rescue — Servicer**. Format follows
[Keep a Changelog](https://keepachangelog.com/); versioning is [SemVer](https://semver.org/).

## [0.8.4] — 2026-11-20

Header — fits every phone width for any brand name (brand and role on one line → stacked → role only → mark only) with 44pt labelled tabs; the last tabs were off-screen at 390pt. The notification badge (and, in the partner app, the inbox) now follow the signed-in user instead of the seeded demo account. Verified in a browser at 390, 360 and 320pt. See the canonical repo's `docs/AUDIT-2026-11.md` for the full review of this app.

## [0.8.3] — 2026-11-20

Security — pnpm overrides tightened to patched, same-major releases of vulnerable build-tool dependencies (`tar`, `shell-quote`, `undici`, `node-forge`, `js-yaml`, `@xmldom/xmldom`, `brace-expansion`, `fast-uri`, `compression`, `postcss`, `nanoid`, `browserslist`, `source-map-js`). `pnpm audit`: ~100 advisories (2 critical, ~60 high) → **0 critical, 3–4 high**; what remains (`image-size`, `decode-uri-component`, `glob`, `minimatch`) needs major-version bumps that arrive with the planned Expo SDK upgrade. Typecheck, web export and a browser smoke test verified.

## [0.8.0] — 2026-06-15

Licensing & ownership: proprietary **LICENSE** (vendor-retained IP + perpetual client license), **docs/OWNERSHIP.md** handover statement, and a README “Ownership & license” section. Placeholders ([Developer]/[Client]) to fill at handover.

## [0.7.1] — 2026-06-15

R11: README screenshot gallery — standardized image sizing (fixed-width `<img>`, short headers).

## [0.7.0] — 2026-06-15

Revision v2 — Phase R11: walkthrough video (`docs/videos/servicer-walkthrough.webm`) + README section.

## [0.6.0] — 2026-06-15

Revision v2 — Phase R11: servicer = QC inspector.

### Added
- **`app/qc.tsx`** — a Quality Control console for the trusted-hub QC role. Resolves the inspector's home node
  via `fulfilment.nodeContext`; only a **trusted `qc_hub`** may open sealed returns (a non-QC node is told so).
  Surfaces sealed returns to **open at QC** (`qcOpen`) and inspected kits to **pass → release deposit / fail →
  flag damage** (`qcComplete`), straight from the canonical backend.
- "QC" tab in the header nav. Typecheck + web export clean.

## [0.5.3] — 2026-06-14

Phase H — dependency pass (zeroed).

### Changed
- Added uuid override (>=11.1.1) — Expo tree now **0 advisories** (verified via web-export Metro bundle on the shared Expo SDK).

## [0.5.2] — 2026-06-14

Phase H — dependency security pass.

### Changed
- pnpm overrides (@xmldom/xmldom, tar, postcss, esbuild). 15→2 advisories (residual: uuid, an Expo-tree transitive only fixed by a breaking uuid@11 major).

## [0.5.1] — 2026-06-14

Phase H — B2B setup guide.

### Added
- **`docs/SETUP.md`** — quality-gate standup guide (point at backend → provision servicers with RBAC +
  serviceTypes → inspect → outcome → payout → deploy) + **`.env.example`** (`EXPO_PUBLIC_CONVEX_URL`).
  Linked from the README.

## [0.5.0] — 2026-06-14

De-brand to Travel Rescue.

### Changed
- Renamed to **Travel Rescue** across app strings, the 16-locale catalogue, theme, `app.json` and README;
  swept third-party/competitor brand names to generic descriptors; demo email → `@travelrescue.app`.

## [0.4.0] — 2026-06-14

Real session sign-in (Convex Auth groundfloor).

### Added
- A branded **sign-in gate** — one-tap **demo servicer** (`auth.signInDemo` role=servicer) or **provider
  email** (`auth.signInStaff`, existing accounts only — no self-signup) issues a real session; `useMe()`
  resolves the servicer via `auth.currentUser` (token persisted), falling back to the demo servicer
  pre-sign-in. **Sign out** from Settings invalidates the session server-side. Queue / job / earnings /
  notifications run as the signed-in servicer.

## [0.3.0] — 2026-06-14

Notifications centre.

### Added
- A **Notifications** inbox (service requested / payout, with type icons, unread state and time-ago) plus a
  **header bell with an unread badge** — backed by `notifications.*` against the canonical backend.
  Mark-one / mark-all read.

## [0.2.0] — 2026-06-13

i18n — 16 languages (vendored `@rebound/i18n`) + a language switcher in Settings; queue / earnings
/ settings titles translate live. Locale persists per device.

## [0.1.0] — 2026-06-13

First live servicer app (Phase 10) against the canonical Convex backend.

### Added
- Expo + Expo Router + RN-Web app, white-labelled from `tenants.theme`; demo-mode servicer.
- Onboarding (content-driven), **service queue** (returned kits awaiting servicing), **inspect &
  complete** flow (quality pass + outcome: laundered/recycle/dispose/return-to-brand) that pays the
  servicer fee and updates the kit's state, **earnings**, settings.
- Backed by `servicer.*` (queue/getJob/startJob/completeJob/earnings) in the canonical repo.
