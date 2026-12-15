# Store declarations: location (mechanic app)

Paste-ready text for the two stores. Written 2026-12-14 from the code
(`src/lib/location.ts`, `src/hooks/use-journey-sharing.ts`, `app.json`).

## What the app actually does

- Asks for location **While Using the App** only. It never asks for "Always"
  (iOS) or `ACCESS_BACKGROUND_LOCATION` (Android).
- Starts sharing only when the mechanic taps **Start journey → Set off** on a
  job, with the app open.
- Keeps sharing while they follow their sat-nav: iOS uses the `location`
  background mode with the blue location indicator showing; Android runs a
  location foreground service with the notification "Sharing your location".
- Stops when the job is no longer en route (they arrive, or it's cancelled), on
  sign-out, or when the app is swiped away (iOS).
- Stores one row: the latest position, not a trail. Only the customer on that
  booking can read it, and only while the booking is en route.

## Apple: App Review notes (App Store Connect → the version → App Review Information → Notes)

> Book My Tech Mechanic is for self-employed mobile mechanics. When a mechanic
> sets off to a customer's booking (Job → Start journey → Set off), the app
> shares their live location with that one customer, so the customer can see
> them on a map and know when they'll arrive, like a taxi or delivery app.
>
> The app requests "While Using the App" permission only. Sharing starts from
> that button while the app is open, and uses the location background mode so
> it carries on while the mechanic follows their sat-nav; the blue location
> indicator is shown the whole time. It stops automatically when they arrive,
> when the job is cancelled, or when they sign out. We keep only their latest
> position, visible only to that customer while the mechanic is on the way.
>
> Demo account: [mechanic email] / [password]. It has a test job ready to start
> a journey on.

Apple will want a demo mechanic account with a job it can set off on. Make one
before submitting (after the test-data clean-up, so it isn't deleted).

## Google Play: Foreground service declaration (Play Console → App content → Foreground service permissions)

- **Permission:** `FOREGROUND_SERVICE_LOCATION`
- **Task type:** Location sharing / Navigation (user-initiated, ongoing)
- **Description:**

> When a mechanic taps "Start journey" on a booked job, the app shares their
> live location with that job's customer while the mechanic drives there,
> following their sat-nav. The foreground service keeps this going while
> another app (the sat-nav) is on screen, and shows the notification "Sharing
> your location" the whole time. It stops automatically when the mechanic
> arrives, the job is cancelled, or they sign out. Deferring or interrupting it
> would leave the customer's map frozen while the mechanic is on the way.

- **Video (required):** a short screen recording, uploaded to YouTube as
  *Unlisted*, showing: open a job → Start journey → Set off → the location
  permission prompt (While using the app) → switch to Google Maps → the
  "Sharing your location" notification is still there → the customer's map
  updating (second phone or the customer app) → tap Arrived → notification
  gone. 30 to 60 seconds is plenty.

**Recorded 2026-12-15** (Android 14 emulator, build 25, demo mechanic, demo job BMT-00151), 66 s. Hosted in the
Supabase Storage bucket `store-review` (public, video/mp4 only, not listable), not YouTube:
https://yktmdqffjwamusdwtyju.supabase.co/storage/v1/object/public/store-review/mechanic-location-sharing-06a0b9b20671442d.mp4
Keep it there while the app is on sale: Play can re-check the declaration at any time.

No **Location permissions** (background location) declaration is needed: the
app does not request `ACCESS_BACKGROUND_LOCATION`.

## Both stores: privacy forms

- **Apple App Privacy:** Location → Precise Location → used for App
  Functionality, linked to the user, not used for tracking.
- **Google Data safety:** Location → Precise location → collected, not shared
  with third parties (shown only to the customer on the job, which counts as
  app functionality), required, for App functionality.
