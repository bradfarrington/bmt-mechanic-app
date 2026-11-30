# CRM Task 88: what this app needs (the mechanic is the seller)

Backend: `bookmytech` → `docs/tasks/88-mechanic-is-the-seller.md`. The code
below is already written and pushed (`a6bdb30`). What's left is on the build
machine.

## On the build machine

1. `git pull`.
2. `npm run db:types`. CRM migration 0094 is applied. Its columns were added to
   `src/types/database.ts` by hand, so this should produce no diff. If it
   does, commit the regenerated file.
3. `npx tsc --noEmit`, then the EAS build (iOS + Android, build 13). Release
   notes are in `RELEASE_NOTES.md`.

## What changed in the app

- **"Card not authorised yet"** on the job screen when
  `bookings.payment_hold_status` is `needs_customer` or `failed`, with a
  **Message the customer** button. It's read on its own in `loadJob`. The job
  stays theirs; completing is refused by the CRM until the card is authorised
  (that sentence comes back as `completeBlocker`).
- **Wording:** customers now pay the mechanic directly into their own Stripe
  account (help, earnings, completion, onboarding).
- **Payout setup** uses the same Stripe-hosted link. New accounts now also ask
  for card payments, so Stripe may ask a few more questions. A mechanic isn't
  offered jobs until Stripe says their account can take card payments.

## Before testing

Existing mechanics were set up under the old model, so they're cleared and
everyone onboards again from Payouts (decision C in the task doc).

## Test once built

- [ ] Onboard through Payouts. Once Stripe has finished, the mechanic can go
      online and gets offers.
- [ ] Accept a job booked with `4000 0027 6000 3184`: the warning shows, and
      Message works. Completing is refused with the "card hasn't been
      authorised" sentence until the customer approves.
- [ ] Complete a normal job: the completion card reads "has gone into your
      Stripe account".
