# CRM 2026-12-02: what this app needs (commission and Stripe's card fee)

Backend: `bookmytech` → `docs/HANDOFF.md`, entry for 2026-12-02. Two changes
from Gareth's test jobs 00139/00140:

- **Commission is 15% of what the customer actually pays**, after any
  discount or account credit. This is all on the CRM; the app just shows the
  figures it's given.
- **The mechanic sees their pay after Stripe's card fee** once the card is
  charged, so it matches their bank. Until then pay is shown **before** the
  card fee, with no estimate (changed 2026-12-03, CRM migration 0096: Gareth
  didn't like an estimate that then changed). This comes from the CRM's
  `bookings.mechanic_take_home_pence` column (0095, 0096).

## On the build machine

1. Make sure CRM migrations **0095 and 0096 are applied** first (the app's
   Supabase reads select `mechanic_take_home_pence`, and they fail without it).
2. `git pull`.
3. `npm run db:types`. The 0095 columns (`stripe_fee_pence`,
   `mechanic_take_home_pence`) were added to `src/types/database.ts` by hand,
   so this should produce no diff, or only a reorder. Commit it if it changes.
4. `npx tsc --noEmit`, then the EAS build (iOS + Android, **build 15**).
   Release notes are in `RELEASE_NOTES.md`.

## What changed in the app

- **Job screen earnings card:** "Customer pays (after £X discount)", the
  platform fee, then **"Minus Stripe card fee: When paid"** until the card is
  charged (with a line saying pay is before that fee), then the real fee, and
  "You receive" is what reaches their bank. The offer says the figure is
  before Stripe's card fee.
- **Every pay figure** (today, tomorrow, the recap, job rows, earnings) reads
  `mechanic_take_home_pence` through `jobPayPence` in `src/lib/jobs.ts`,
  falling back to `mechanic_payout_pence`.
- **Payout timing wording:** "24 hours" / "same day" → "Stripe pays it into
  your bank, usually 7 days after the job" (offer, job, payout setup,
  earnings).
- **Types:** `JobExtras.money` gained optional `totalPence`, `discountPence`,
  `creditPence`, `sharePence`, `cardFeePence`, `cardFeeEstimated`. The CRM
  sends `cardFeePence: 0` until the card is charged; `cardFeeEstimated` now
  just means "not charged yet".

## Test once built

Any test card works (4242 is a US card and costs about 3.15% + 20p; the UK
card `4000 0082 6000 0000` costs about 1.5% + 20p).

- [ ] Book with WELCOME10 and accept: the offer and job show pay before the
      card fee, and the job's card fee line says "When paid". No "(estimate)"
      anywhere.
- [ ] Complete it: the card fee line shows Stripe's real fee, and "You
      receive" equals the net amount on the payment in Stripe's dashboard.
- [ ] In Stripe, the Book My Tech fee is 15% of the payment amount.
- [ ] Today, recap and earnings totals show the same take-home.
