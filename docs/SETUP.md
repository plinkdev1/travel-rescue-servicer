# 🏗️ B2B Setup — the Servicer (maintenance) app

The Servicer app is your **quality gate**: a servicer works a queue of returned kits, inspects each, sets the
outcome (launder → back to circulation / recycle / dispose / return-to-brand), and earns the servicer fee per
job. It's a **satellite** of `travel-rescue-customer` (which owns the backend) — stand the backend up there first.

> Full standup order: `travel-rescue-customer/docs/SETUP.md`. Rollout cadence: the **30/60/90 Launch
> Playbook** in the `travel-rescue-ecosystem` bundle.

## 0. Prerequisites
- **Node ≥ 20** + **pnpm**.
- Your **backend URL** (local `http://127.0.0.1:3210` for eval, or your production Convex deployment).

## 1. Point it at your backend
```bash
cp .env.example .env
# EXPO_PUBLIC_CONVEX_URL=http://127.0.0.1:3210   (or your production deployment)
```
No third-party keys here — those live encrypted in **Admin → Integrations**.

## 2. Run
```bash
pnpm install
EXPO_PUBLIC_CONVEX_URL=http://127.0.0.1:3210 npx expo start --web --port 8083
# or: npx expo start  → scan the QR with Expo Go
```

## 3. Provision servicers (in Admin)
In **Admin → Users**, create the account with the **`servicer`** RBAC role and the relevant `serviceTypes`
(laundry · repair · replace · recycle). The servicer fee is set in **Admin → Fees & payouts**.

## 4. What they do here
Service queue → **start job** → inspect → set **quality outcome** (laundered-returned / recycled / disposed /
returned-to-brand) → the kit's state updates (back to `available` only if laundered & passed) and the
**servicer payout** is recorded from the origin reservation's rental. Earnings read the payout ledger.

## 5. Deploy
- **Web:** `npx expo export -p web` → host `dist/` on any CDN.
- **Mobile:** EAS build → app stores (set `EXPO_PUBLIC_CONVEX_URL` in the build profile).

## Guardrails
Provisioned accounts + least-privilege RBAC · keys in Admin → Integrations (never in code) · the platform
never custodies funds · privacy by design.
