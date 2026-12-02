# CRM 2026-12-02: what this app needs (commission and Stripe's card fee)

Backend: `bookmytech` → `docs/HANDOFF.md`, entry for 2026-12-02. Two changes
from Gareth's test jobs 00139/00140:

- **Commission is 15% of what the customer actually pays**, after any
  discount or account credit. This is all on the CRM; the app just shows the
  figures it's given.
- **The mechanic sees their pay after Stripe's card fee**, so it matches
  their bank: an estimate (1.5% + 20p) until the card is charged, then
  Stripe's real fee. This comes from the CRM's new
  `bookings.mechanic_take_home_pence` column (migration 0095).

## On the build machine

1. Make sure CRM migration **0095 is applied** first (the app's Supabase reads
   select `mechanic_take_home_pence`, and they fail without it).
2. `git pull`.
3. `npm run db:types`. The 0095 columns (`stripe_fee_pence`,
   `mechanic_take_home_pence`) were added to `src/types/database.ts` by hand,
   so this should produce no diff, or only a reorder. Commit it if it changes.
4. `npx tsc --noEmit`, then the EAS build (iOS + Android, **build 15**).
   Release notes are in `RELEASE_NOTES.md`.

## What changed in the app

- **Job screen earnings card:** "Customer pays (after £X discount)", the
  platform fee, then **"Minus Stripe card fee (estimate)"** (or the real fee
  once charged), and "You receive" is what reaches their bank.
- **Every pay figure** (today, tomorrow, the recap, job rows, earnings) reads
  `mechanic_take_home_pence` through `jobPayPence` in `src/lib/jobs.ts`,
  falling back to `mechanic_payout_pence`.
- **Payout timing wording:** "24 hours" / "same day" → "Stripe pays it into
  your bank, usually 7 days after the job" (offer, job, payout setup,
  earnings).
- **Types:** `JobExtras.money` gained optional `totalPence`, `discountPence`,
  `creditPence`, `sharePence`, `cardFeePence`, `cardFeeEstimated`.

## Test once built

Use Stripe's UK test card `4000 0082 6000 0000`, so the estimate and the real
fee match (4242 is a US card and costs about 3.15% + 20p).

- [ ] Book with WELCOME10 and accept: the offer and job show the take-home
      after an estimated card fee, and the card says "(estimate)".
- [ ] Complete it: the card fee line loses "(estimate)", and "You receive"
      equals the net amount on the payment in Stripe's dashboard.
- [ ] In Stripe, the Book My Tech fee is 15% of the payment amount.
- [ ] Today, recap and earnings totals show the same take-home.
