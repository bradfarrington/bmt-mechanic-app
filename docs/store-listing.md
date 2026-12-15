# Store listing: mechanic app (Book My Tech Mechanic)

Paste-ready answers for App Store Connect and Play Console. Written 2026-12-15
from the code (`app.json`, `package.json`, `src/`). The location answers and the
App Review location notes are in `docs/store-location-declarations.md`; this
covers everything else. If a feature that collects data is added, update the
privacy answers here and in both consoles.

Bundle / package: `uk.co.thedigicraft.bmt.mechanic`. iPhone only (no iPad).

## Listing text

**Name:** Book My Tech Mechanic
**Subtitle (Apple, 30):** Jobs for mobile mechanics
**Short description (Play, 80):** Get car service and repair jobs near you, and get paid through Book My Tech.
**Promotional text (Apple, 170):** For self-employed mobile mechanics. Set your area and hours, accept jobs near you, and get paid straight to your bank.

**Description:**

> Book My Tech Mechanic is for self-employed mobile mechanics working with
> Book My Tech. Customers book and pay through Book My Tech; you choose the
> jobs you take.
>
> - Apply in the app and upload your documents
> - Set your service area, working hours and days off
> - Get job offers near you and accept the ones you want
> - See your day: jobs, addresses, the car and the parts list
> - Share your location with the customer while you're on the way
> - Run the checklist and add photos of the work
> - Send a revised quote if the car needs something different
> - Message customers about their booking
> - Track your earnings and payouts, paid to your bank by Stripe
>
> You need an approved Book My Tech mechanic account to take jobs. Apply in
> the app or at bookmytech.co.uk/mechanics.

**Keywords (Apple, 100):** mechanic,mobile mechanic,mechanic jobs,garage,car repair,self employed,technician,auto,van,jobs

**Category:** Apple: Business. Play: Business.

## URLs

- Privacy policy: https://bookmytech.co.uk/privacy
- Support URL: https://bookmytech.co.uk/help
- Marketing URL (Apple, optional): https://bookmytech.co.uk/mechanics
- Account deletion (Play → Data safety): https://bookmytech.co.uk/delete-account
- Support email: support@bookmytech.co.uk

## Apple: App Privacy

No tracking: no ads or analytics SDKs. Answer **"No, we do not use data for
tracking"**.

Data collected, all **linked to the user**, none used for tracking:

| Apple category | Data | Purpose |
| --- | --- | --- |
| Contact Info | Name, Email Address, Phone Number, Physical Address (postcode) | App Functionality |
| Location | Precise Location (only while on the way to a job) | App Functionality |
| Financial Info | Other Financial Info (bank sort code and account number on the application; tax reference) | App Functionality |
| User Content | Photos (job photos, documents, profile photo), Other User Content (messages, job notes, quotes) | App Functionality |
| Sensitive Info | Photo ID on the application | App Functionality |
| Identifiers | User ID | App Functionality |

Payouts are set up on Stripe's own website (opened from the app), so Stripe,
not the app, collects the details it needs for identity checks. Not collected:
contacts, browsing or search history, health, diagnostics or crash data,
advertising data.

## Google Play: Data safety

- Does the app collect or share user data? **Yes**
- Is all data encrypted in transit? **Yes**
- Can users request deletion? **Yes**, URL above (also in the app: Account → Delete account)

Collected, not shared (the customer on a job seeing the mechanic's name, photo
and location is app functionality, not sharing):

| Play data type | Required / optional | Purpose |
| --- | --- | --- |
| Location: Precise location | Required | App functionality |
| Personal info: Name, Email address, Phone number, Address, Other info (business details, tax reference, references' contact details) | Required | App functionality, Account management |
| Financial info: Other financial info (bank details) | Required | App functionality |
| Photos and videos: Photos | Required | App functionality |
| Files and docs | Required | App functionality (insurance and qualification documents) |
| Messages: Other in-app messages | Optional | App functionality |
| Device or other IDs (push notification token) | Optional | App functionality |

Data is processed ephemerally? **No** for all of the above.

## Age rating

- Apple: every content question **None**; Unrestricted web access **No**
  (the browser only opens Stripe's onboarding and our own pages). Result 4+.
- Play (IARC questionnaire): category Business/Productivity; no violence,
  sexual content, language, controlled substances or gambling; users can
  interact (messaging with customers) **Yes**; shares location **Yes** (with
  the customer on the job); digital purchases **No**.
- Play target audience: **18 and over**.
- Ads: **No ads**.

## App Review notes and the demo mechanic

Use the notes in `docs/store-location-declarations.md` (they cover location and
end with the demo login). Add this paragraph above them:

> Book My Tech Mechanic is for self-employed mechanics approved by Book My
> Tech. New mechanics can apply in the app, but an application must be
> reviewed by a person before the account can take jobs, so please use the
> demo account below. Accounts can be deleted in the app: Account → Delete
> account.

The demo mechanic must be **approved** with a job it can start a journey on.
Keep it **without Stripe payouts set up**: dispatch only offers jobs to
mechanics whose Stripe account can take payments, so a reviewer going online
can never be offered a real customer's job. Create it just before submitting.
