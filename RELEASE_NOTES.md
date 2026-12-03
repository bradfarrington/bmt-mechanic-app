# Release notes — Book My Tech Mechanic

Newest first. Each entry is what testers see in TestFlight ("What to test")
and Google Play (internal testing release notes), so it is written for them:
plain British English, no internal jargon. Play allows 500 characters per
release, so the **Store text** block must stay under that. When the two
stores' previous builds differ, the store text covers everything new since
the OLDER one.

## 1.0.0 — next build (iOS · Android)

Store text:

> New: warranty claims. Customers can now claim under the 12-month warranty on a past job. A claim shows on the job as "View warranty claim", with what's gone wrong, when they noticed it and the car's mileage. It works like a dispute: reply in the thread, and Book My Tech steps in after 48 hours.
>
> New: a past customer can ask for you by name. The offer says so, and only you have it for up to 2 hours before it goes to other mechanics.

**Ready to build.** The code is on `main`. CRM migrations 0097 (warranty claims) and 0098 (offer to a previous mechanic) were applied on 2026-12-08, and `src/types/database.ts` already matches the live schema (checked with `supabase gen types` that day), so `db:types` isn't needed. Nothing else to do first: build, then fill in the build number and date above. The CRM side is in `bookmytech/docs/tasks/89-warranty-claims.md` and `90-offer-to-a-previous-mechanic.md`.


## 1.0.0 — 3 Dec 2026 (iOS build 16 · Android build 16)

Store text:

> Card fees are no longer estimated. A job's pay no longer shows an estimated Stripe card fee before the customer pays. Once their card is charged, the job shows Stripe's actual card fee and takes it off your earnings.

## 1.0.0 — 2 Dec 2026 (iOS build 15 · Android build 15)

Store text:

> Your pay now shows what actually reaches your bank. Each job's earnings take off Stripe's card fee: an estimate until the customer's card is charged, then the exact fee. Discounts the customer used are shown too. Payout timing now says when Stripe really pays: usually 7 days after the job.

## 1.0.0 — 1 Dec 2026 (iOS build 14 · Android build 14)

Store text:

> No changes from build 13. This build keeps the mechanic and customer apps on the same build number.

## 1.0.0 — 30 Nov 2026 (iOS build 13 · Android build 13)

Store text:

> Customers now pay you directly into your own Stripe account when you complete a job. Book My Tech's fee comes off automatically. If a customer's card hasn't been authorised yet, the job shows a warning with a button to message them. You'll need to set up Stripe again from Payouts before you can take jobs.

## 1.0.0 — 30 Nov 2026 (iOS build 12 · Android build 12)

Store text:

> No changes from build 11. This build keeps the mechanic and customer apps on the same build number.

## 1.0.0 — 27 Nov 2026 (iOS build 11 · Android build 11)

Store text:

> New: when a part comes in different versions for cars with or without air-con, stop-start or an electronic handbrake, the job lists each version with its part number and which one was priced.
>
> If the customer wasn't sure, an amber "Check for … before buying" box asks you to check the car first, so you buy the right belt, pads or other part.

## 1.0.0 — 26 Nov 2026 (iOS build 10 · Android build 10)

Store text:

> No changes from build 9. This build keeps the mechanic and customer apps on the same build number.

## 1.0.0 — 26 Nov 2026 (iOS build 9 · Android build 9)

Store text:

> Photos now upload: job photos, Report an issue, Get help, your profile picture and documents. (They never left the phone before.)
>
> New: a Technical data card on every job, with the manufacturer's repair manuals and technical data for that car, inside the app.
>
> The label under the centre button is no longer cut off. Removed the "My own / BMT-sourced" switch on parts. Postcodes no longer jumble as you type.

## 1.0.0 — 25 Nov 2026 (iOS build 8 · Android build 8)

Store text:

> New: if a customer asks to move a job, you can accept their time or suggest another. Starting the journey keeps the booked time.
>
> Your location is shared while you're on the way, even when you switch to your sat-nav.
>
> Fixed photo uploads. Documents up to 25 MB. Mileage is now needed to complete any job. Removed "Open in Waze".

(Android testers last had build 3, so this covers everything since then;
iOS testers had build 7, which already included the location, photo,
document and mileage changes.)

## 1.0.0 — 25 Nov 2026 (iOS build 7)

- Location is shared in the background while on the way, with a heartbeat so
  a stationary mechanic doesn't drop off the customer's map.
- Photos are shrunk before upload; documents upload straight to storage (up
  to 10 MB in this build).
- Mileage is required to complete every job, and shown in the sign-off.
- "Open in Waze" removed.
