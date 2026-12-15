# Release notes — Book My Tech Mechanic

Newest first. Each entry is what testers see in TestFlight ("What to test")
and Google Play (internal testing release notes), so it is written for them:
plain British English, no internal jargon. Play allows 500 characters per
release, so the **Store text** block must stay under that. When the two
stores' previous builds differ, the store text covers everything new since
the OLDER one.


## 1.0.0 (28): Android only, built 2026-12-15, auto-submitted to Play

Turns on Android code shrinking (R8 minify and resource shrinking), which Play asked for ("DEX code optimization below threshold", fix by Feb 2027). No change to what the app does. iOS stays on 26. Build 27 failed (customer) or was cancelled (mechanic).

Tested on an Android 14 emulator before release: sign-in, reg lookup, live prices, booking steps, Stripe card form, bookings and messages (customer); jobs, technical data, start journey with the location notification and live position, arrive (mechanic).

**Store text:**

> Smaller, faster download.

## 1.0.0 (26): built 2026-12-15, auto-submitted to TestFlight and Play

No changes from 25. Built alongside the customer app's build 26 so both apps keep the same build number; this is the mechanic app's first production release.

**Store text:**

> First release of Book My Tech Mechanic.

## 1.0.0 (25): built 2026-12-15, auto-submitted to TestFlight and Play (24 was cancelled so both apps share build 25)

Fixes the technical data rows (capacities and specifications on a job): a long value could squeeze the name next to it to a sliver or run off the screen. A long value now wraps within the row.

**Store text:**

> Fixes long values in a job's technical data squashing the name beside them.

## 1.0.0 (23) — built 2026-12-14, auto-submitted to TestFlight and Play

Adds a minimum-version check. On launch and when it comes back to the foreground, the app asks the server whether its version is still supported, and shows a full-screen "Time to update" with a store link if not. It carries on as normal if the check can't be made. Nothing changes for testers until a minimum is set on the server. The point is that every public build has it from day one: builds already installed can't gain it later.

iPhone only: iPad support is switched off (`supportsTablet: false`), so no iPad screenshots are needed. iPads can still install it and run it in iPhone mode.

The app now asks for notification permission as soon as it opens (once the splash screen lifts), instead of only from the cards on later screens. Signed out, it just asks; the phone is registered for notifications when the person signs in.

Store text:

> The app now asks to send you notifications when you first open it, and can tell you when an update is needed. Please delete and reinstall to see the notification prompt, allow it, sign in, and check a notification arrives.

## 1.0.0 — 14 Dec 2026 (iOS build 22 · Android build 22)

Store text:

> No changes from build 21. This build keeps the customer and mechanic apps on the same build number.

## 1.0.0 — 14 Dec 2026 (iOS build 21 · Android build 21)

Store text:

> No changes from build 20. This build keeps the customer and mechanic apps on the same build number.

## 1.0.0 — 10 Dec 2026 (iOS build 20 · Android build 20)

Built with Apple's newest tools (iOS 27 SDK, Xcode 27), which the App Store will require from April 2027. Expo updated from 57.0.23 to 57.0.34 (React Native 0.86.3), the latest SDK 57 release with Expo's Xcode 27 fixes, and the app now uses iOS's scene lifecycle. Builds 18 and 19 failed or were cancelled and never reached testers.

Store text:

> No new features. This build uses Apple's latest tools, so it's ready for iOS 27. Please check the basics still work: signing in, going online, accepting a job, sharing your location on the way, opening the app from a notification, and Stripe payouts setup.

## 1.0.0 — 8 Dec 2026 (iOS build 17 · Android build 17)

Store text:

> New: warranty claims. Customers can now claim under the 12-month warranty on a past job. A claim shows on the job as "View warranty claim", with what's gone wrong, when they noticed it and the car's mileage. It works like a dispute: reply in the thread, and Book My Tech steps in after 48 hours.
>
> New: a past customer can ask for you by name. The offer says so, and only you have it for up to 2 hours before it goes to other mechanics.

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
