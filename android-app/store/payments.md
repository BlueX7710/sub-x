# Sub-X Pro: setting up payments

## Website payments status (31 Dec 2026)

- **RevenueCat has two Paddle setups:** "Sub-X (Padde Live)" (app id `appe39d90f3c4`, spelled that way) is connected to the
  live Paddle account. "Sub-X (Paddle)" is the sandbox one, kept for tests. `PAY.web` is the live setup's public key.
- **Live prices:** `pri_01m97wenasa9wekvjy8c36d0wg` ($4.99 monthly) and `pri_01m97wtf1fxnsy1sjfs9db0c95` ($49.99 yearly), each
  with a 7-day free trial. Both unlock `pro` and are in the `default` offering.
- **Paying happens on RevenueCat's page, not on our site:** Cloudflare's free terms (2.2.1 h) forbid collecting card details there.
  Subscribe opens `PAY.page` (`https://pay.rev.cat/...`; RevenueCat → Funnels → Purchase Links → "Sub-X Pro website"). It sends
  buyers back to `https://subxcubing.com/?paid=1#account`, where `proPaid()` waits for Pro to turn on.
- **Paddle live:** subxcubing.com is approved, the default payment link is `https://subxcubing.com/`, and checkout recovery is off.
  `pay.rev.cat` was submitted in Website approval on 31 Dec and is "In review". Until it's approved, its card form shows
  "Something went wrong".
- **Nothing is on sale on the website yet:** `PRO_OPEN_UNTIL` stays `Infinity` there (Pro is free, Subscribe is hidden), by the owner's decision.

- **Play app tested by the owner on 1 Jan 2027** with Google's test card: free week, change to paid monthly and a renewal all worked. Switching to
  yearly is not confirmed: the owner saw it work, but neither Google's order list nor RevenueCat showed a yearly plan minutes later. Google
  shortens test times (trial 3 minutes, month 5, year 30); real buyers get 7 days, a month and a year.
- **Test purchases unlock Pro only for the owner's main account** (RevenueCat → Project settings → Sandbox testing access, since 1 Jan 2027).
  Before testing with another account, add its App User ID there, or Pro won't turn on.

Still to do, in order:
1. Done 31 Dec 2026: the live key and `?paid=1` handling are on subxcubing.com.
2. Paddle approves `pay.rev.cat`.
3. The owner makes one real purchase, to confirm that Pro unlocks. Subscribe is hidden while `PRO_OPEN_UNTIL` is `Infinity`, so open
   the link by hand: `PAY.page` + the owner's Firebase user ID + `?package_id=$rc_monthly`.
4. Give `PRO_OPEN_UNTIL` an end date for the website. That puts Pro on sale there.

## Prices and codes

**Prices now (12 Dec 2026): US $4.99 / $49.99, euro €4.99 / €49.99. A year costs about ten months ("save 16%") in every country; the yearly figures further down this file are the old ones, `REGION_PRICES` has the current table. Monthly: UK £3.99, Canada C$6.99, Australia A$7.49, New Zealand NZ$8.49, Singapore S$6.48; the countries in `REGION_PRICES` are all about $4.99 or less. Everything cheaper is unchanged from "Regional prices (5 Dec 2026)" below (Indonesia Rp50,000). **Play Console: done 12 Dec 2026** for those countries, monthly and yearly (edit each row: the bulk "Set price" box adds VAT on top). Still above $4.99 in Play, waiting for the owner to pick prices: Switzerland, Liechtenstein, Denmark, Norway, Sweden, Israel, Qatar, UAE, Saudi Arabia, Macao, Gibraltar, and the US-dollar ones at $5.99 (Bahrain, Bermuda, British Virgin Islands, Cayman Islands, Kuwait, Oman, Turks & Caicos). **Paddle live and sandbox: done 12 Dec 2026** (base $4.99 / $49.99 and 33 countries; where Paddle lacks the currency the yearly price is in US dollars: Malaysia $54.99 (still $5.49 a month), Philippines $39.99, Indonesia and Argentina $29.99, Pakistan $16.99, Egypt $13.99, Nigeria $12.99). The website reads the live Paddle prices since 31 Dec 2026. The $7.49 figures below are the old prices. The $2.99 figures in the older notes here are out of date.** 26 Nov 2026 notes: $2.99 a month or $31.99 a year, plus discount codes. Yearly is 10% off twelve months ($35.88 → $32.29,
rounded down to $31.99), and the paywall has a "Have a code?" box for the monthly plan. Nothing about this turns payments on: every Pro feature stays
free through `PRO_OPEN_UNTIL` (Play app: 31 Dec 2026, your own time, paid from 1 Jan 2027. Website and GitHub app: no end date until a real website purchase has worked).

- **The codes** are in `PROMO` in `docs/index.html`: `{ CODE: { off: percent, months: how many, offer: Play offer id } }`.
  Now: `CUBE20` = 20% off the first 3 months ($2.39, then $2.99). Typing a code shows the lower price on the paywall.
- **Owner steps before codes can be bought with** (Play app):
  1. Play Console → Monetize → Subscriptions → `pro` → base plan `monthly` → **Add offer**: offer id = the code's
     `offer` (e.g. `cube20`), eligibility **Developer determined**, one phase: discounted price for the number of
     months (e.g. $2.39 × 3 months). Activate it. RevenueCat sees it as the subscription option `monthly:cube20`.
  2. Yearly price: base plan `yearly` → change the price from $29.99 to **$31.99** (Play asks whether existing
     subscribers keep the old price: keep it).
- Go Pro with a code buys that offer through Play. If the offer isn't set up, it says "this code isn't set up in
  Google Play yet" and charges nothing. On the website the code box says codes only work in the Google Play app for now, so nobody sees a price they won't get.
- **Not yet tried with a real Play offer.**

## Google Play status (checked 12 Dec 2026)

- 1.9 (version code 12) is **public in production** since 11 Dec. The description with the new prices went live on 12 Dec.
- Ready: `monthly` and `yearly` active in 175 countries, each with an active `trial-7d`; RevenueCat hands the Play app both plans.
- RevenueCat: Play credentials valid. Two monthly free weeks were started through Play about 26 Nov and ended unpaid, so
  trials work; no paid charge has gone through yet.
- Real-time developer notifications: on and tested 12 Dec (topic `projects/sub-x-feb6b/topics/Play-Store-Notifications`;
  Google Play's notification account has Pub/Sub Publisher on that topic only).
- Left for the owner: choose a **payout method** (Play Console → Payments profile → How you get paid), and confirm the
  RevenueCat email address. `cube20` offer: not set up, and the owner doesn't need it for now (the "Have a code?" box stays).

## Launch checklist (7 Dec 2026)

Code is ready: the paywall shows "First 7 days free" from what each store says, Go Pro asks for 18+ or a parent's OK,
and the Play app buys the free-week offer (`trial-7d`) or the full-price plan, never a discount offer without its code.
The Play bundle is built: 1.9, version code 12 (`android-app/android/app/build/outputs/bundle/release/app-release.aab`).

Owner steps, in order:
1. **Ownership:** the owner is an adult (confirmed 7 Dec 2026) and owns the Play developer, Paddle and RevenueCat
   accounts directly; no parent or guardian is needed.
2. **Paddle:** both prices have a **7-day free trial** (Trials on, 7 days) and the regional price overrides from
   `REGION_PRICES`. Play Console: the same regional prices on `monthly` and `yearly`; `trial-7d` stays active on both.
3. **RevenueCat:** done. `PAY.web` has the live Paddle setup's public key since 31 Dec 2026 (the sandbox one from 7 Dec). Paddle **sandbox** prices set 7 Dec 2026: monthly `pri_01m811yh7k7d11xnfnq5yb0w76` $7.49 and yearly `pri_01m8120e2fwt1wwgg90kvrfgb5` $79.99, each with a 7-day free trial and 33 country prices from `REGION_PRICES`. Paddle has no MYR, IDR, PHP, PKR, EGP or NGN, so those countries pay in US dollars: Malaysia $5.49 / $58.99, Indonesia $2.99 / $31.99, Philippines $3.99 / $41.99, Pakistan $1.69 / $17.99, Egypt $1.39 / $14.99, Nigeria $1.29 / $13.99 (Argentina $2.99 / $31.99 as before). Russia is left out (Paddle doesn't sell there). Paddle **live** set the same way 7 Dec 2026: product `pro_01m97w8the2pj26y4vnn854kge`, monthly `pri_01m97wenasa9wekvjy8c36d0wg` and yearly `pri_01m97wtf1fxnsy1sjfs9db0c95`, now $4.99 and $49.99 (Includes tax, 7-day free trial, the same 33 country prices). subxcubing.com is approved in Paddle live and is the default payment link. **RevenueCat is connected to the live Paddle account, and these two prices are in the `default` offering. `pay.rev.cat` still waits for Paddle's approval (status at the top).**
4. **Test** with sandbox keys and a license tester: start the free week on the website and in the app, check Pro
   unlocks, cancel, Restore purchases.
5. **Play:** upload the version code 12 bundle to the closed test; once 12 testers have been opted in for 14 days,
   release to production. Change the Data safety account-deletion link to https://subxcubing.com/privacy#delete-account.
6. **Pick the end of the free period:** `PRO_OPEN_UNTIL` is the end of 31 Dec 2026 in the Play app, in each device's own time. The website and the GitHub app stay free with no end date (`Infinity`) until Paddle has approved `pay.rev.cat` and one real purchase has unlocked Pro: then set a date for them.

## What's free and what's Pro

| Free | Pro |
| --- | --- |
| Timer, inspection and every WCA event | Everything free, plus: |
| ao5, ao12 and the trend chart | Smart-cube splits and stats |
| Sync across devices, connecting a smart cube | Full OLL, PLL, COLL and ZBLL with their trainers |
| Beginner method, 2-look OLL and PLL | Memorizing and the X-cross trainer |

(The list is `PRO_ROWS` and `PRO_PAGES` in the code.) Before payments are live, `?protest=1` gives a testing switch on
the Account page and a pretend Go Pro. The claude.ai page has no paywall: it can't take payments.

## Prices

What similar apps charge (November 2026):

- **Last Cube X** (cube timer): $1.99 a month, $19.99 a year in one listing, and $3.99 and $39.99 in another
  (different dates or regions).
- **Cube Coach** (cube trainer): $0.99 a month, but that only removes ads.
- **Most cube timers** (csTimer, Twisty Timer, Cube Timer, SpeedCube Timer) are free with one-time unlocks or ads,
  and don't publish a subscription price.
- **Education apps generally** (Adapty's 2026 benchmark): median $12.99 a month and $38.42 a year.

That's only a few cubing apps, so it isn't a true average. It puts cubing subscriptions at about **$1–4 a
month**. Sub-X teaches a lot more than a timer does, so $2.99 sits in the middle of that range.

| Plan | Price | Free trial |
| --- | --- | --- |
| Monthly | **$2.99 a month** | 7 days |
| Yearly | **$31.99 a year** (12 × $2.99 = $35.88, less 10% = $32.29, rounded down to .99) | 7 days |

It's easy to change later: set a new price in Play Console and RevenueCat; the code doesn't need to change.
The app shows whatever the store says, including local prices in other countries and the % saved.

## How it works

- **RevenueCat** keeps the subscriptions for both places. It's free to start and takes a small share above a
  revenue threshold: check revenuecat.com/pricing for the current figures.
- **Android app:** Google requires **Google Play Billing** for subscriptions sold inside an app. The app uses
  RevenueCat's Capacitor plugin (`@revenuecat/purchases-capacitor` 13.8.0), new in **app 1.8**.
- **Website:** **Paddle**, on RevenueCat's hosted payment page (`PAY.page`), never on our own site. RevenueCat's web library
  (`@revenuecat/purchases-js` 1.73.2, loaded from jsDelivr only when needed) reads the prices and whether Pro is on. Paddle takes cards, **PayPal** and Apple Pay, and as the seller of record it charges and pays
  the sales tax/VAT in each buyer's country. It takes about 5% + $0.50 a sale (check paddle.com/pricing).
- Prices on the website: Paddle adds the buyer's sales tax on top of $2.99/$29.99 (in Indonesia that showed as
  $3.32 a month). To make the price include tax instead, change each Paddle price's tax setting to "Tax inclusive".
- Buying needs **Sign in with Google** (the same sign-in as sync). The subscription is stored against the
  Firebase account id, so one subscription works on the website and in the app.
- The GitHub APK pays on the website instead (see below). Apps older than 1.8 can't sell Pro. They still unlock it for people who subscribed on the website, and they
  say "Update the app to subscribe" to everyone else.
- Whether Pro is on is never saved in the backup or synced data, so a backup or restore can't turn it on.

## Where it stood (23 November 2026)

Older notes: the website's status now is at the top of this file.

Done:
- **Play Console** (developer account Blue_X, app Sub-X `app.subx.cubetimer`): store listing with text, icon,
  feature graphic and 7 screenshots; category Sports; contact email and website; every App content form
  (content rating Everyone / PEGI 3, target age 13+, Data safety, sign-in details, trader status).
- **Payments:** merchant profile (linked to the account's payments profile, statement name SUBX), the 15% service fee (account
  group Blue_X), subscription `pro` with base plans `monthly` $2.99 and `yearly` $29.99, each with an active
  `trial-7d` offer (7 days free, new subscribers only).
- **Testing:** email list "Sub-X testers" (the owner's Gmail) used for license testing, the internal test
  (1.8, version code 9, live: https://play.google.com/apps/internaltest/4700828412526386314) and the closed test
  "Closed testing - Alpha" (all countries; sent for Google's review on 23 Nov). Testers join the closed test at
  https://play.google.com/apps/testing/app.subx.cubetimer. Production needs 12 testers opted in for 14 days.

- **Google Cloud** (project "Sub-x", `sub-x-feb6b`): terms accepted; Google Play Android Developer API, Google Play
  Developer Reporting API and Pub/Sub API on; service account `revenuecat@sub-x-feb6b.iam.gserviceaccount.com`
  (roles Pub/Sub Editor, Monitoring Viewer), invited in Play Console with the four permissions RevenueCat needs.
- **Decisions:** Paddle prices include tax; Pro is free for everyone for two weeks after the website launch
  (`PRO_OPEN_UNTIL`, see "Existing users"); the Android key may go live on its own first.
- **RevenueCat:** Play Store app "Sub-X (Play Store)" (`app.subx.cubetimer`); products `pro:monthly` (backwards
  compatible) and `pro:yearly`, both on the `pro` entitlement and in the `default` offering's Monthly and Annual
  packages next to the Paddle prices. Its public key (`goog_fYSKnpIDBinoOSmAHGDRkElpRPB`) is live on `main` again since RevenueCat accepted the service-account key (23 Nov). Pro locks only
  in the Play app (internal/closed testers so far); the website, the GitHub APK and older apps stay free until
  `PAY.web` gets the Paddle setup's `pdl_` public key. Purchases only validate once the service-account key is
  uploaded (below).
- **Before the production release:** rebuild the bundle as version code 10 so its offline copy also has the key
  (version code 9's offline copy has `android: ''`, so Pro is open in the Play app when it starts offline).

- **Google sign-in in the Play app** needs every Play signing key in Firebase (Project settings → Android app): the
  upload key 49:35:39…, Play's current key E3:E5:77…, its post-quantum key 69:40:C7… and the previous key
  4A:D5:BF… that signed version code 9 (missing it gave "[16] Account reauth failed" / error 10). Added 23–24 Nov.

Waiting on the owner:
- Sign in to RevenueCat and Paddle (both logged out), add 11+ more testers to "Sub-X testers". (The Paddle
  live account is done.)
- The service account's key (step 3.5 below): create it and upload it to RevenueCat yourself; it's a credential.

## Your steps (in this order)

### 1. Google Play

1. Play Console → **Setup → Payments profile**: create a payments (merchant) profile and fill in your tax
   and bank details. This is required before you can sell anything.
2. Build and upload **app 1.8** (`gradlew.bat bundleRelease`, see `listing.md`) to the closed test track.
   Play only lets you create subscriptions after a version with the billing permission is uploaded.
3. **Monetize → Products → Subscriptions → Create subscription**: product id `pro`, name "Sub-X Pro".
   - Base plan `monthly`: auto-renewing, billing period 1 month, price **$2.99** (let Play fill other countries).
   - Base plan `yearly`: auto-renewing, billing period 1 year, price **$29.99**.
   - On each base plan, **Add offer → Free trial**: offer id `trial-7d`, eligibility "New customer acquisition"
     (people who never had this subscription), phase: free trial, **7 days**.
   - Activate both base plans and offers.
4. **Setup → License testing**: add your Google account, so test purchases are free.

### 2. Paddle (for the website)

Paddle keeps test ("sandbox", sandbox-vendors.paddle.com) and live (vendors.paddle.com) as separate accounts.
Both are set up (31 Dec 2026); only the approval of `pay.rev.cat` in step 3 is still open:

1. **Catalog → Products → New product** "Sub-X Pro", with two prices: **$2.99 monthly** and **$29.99 yearly**,
   each with a **7-day free trial** (Trials on, "Free trial", 7 days). Tax mode **included in price** (decided
   23 Nov 2026: buyers pay $2.99 / $29.99 everywhere, like Google Play's prices, and Paddle takes the tax out of it).
2. **Checkout → Checkout settings**: Payment methods: **PayPal** and Apple Pay on (Google Pay needs Paddle's extra
   check first); Default payment link **https://subxcubing.com/** on live (**https://pay.rev.cat** in sandbox); Recovery (abandoned checkout emails) **off**.
3. **Checkout → Website approval** (live only): `subxcubing.com` (approved) and `pay.rev.cat` (submitted 31 Dec 2026, in review).
4. **Developer tools → Authentication → New API key** for RevenueCat, set to **never expire**. Copy the secret
   (`pdl_live_...`, or `pdl_sdbx_...` in sandbox) from the pop-up straight after saving: Paddle shows it once.
   RevenueCat lists the permissions it needs; read for everything plus write for client-side tokens, customer
   portal sessions and transactions. (The sandbox key has write on everything, set while finding a paste problem;
   trim it to that list.)

### 3. RevenueCat

What the code needs is fixed: an entitlement called `pro`, and a current offering with a **Monthly** and an
**Annual** package. Done: project "Sub-X", entitlement `pro`, offering `default`, and two Paddle setups:
"Sub-X (Padde Live)" for real payments and "Sub-X (Paddle)" for the sandbox. (An earlier Stripe setup, "Sub-X (RevenueCat Billing)", is still there but unused:
RevenueCat won't delete it because it has an old test purchase. Its products were taken out of the `default`
offering on 23 Nov, so it isn't offered anywhere.)

1. **Web → New web provider → Paddle**: names "Sub-X (Paddle)" / "Sub-X", paste the Paddle API key with **Set
   secret**, keep Automatic tracking and autogenerated user IDs, **Connect to Paddle**.
2. **Product catalog → Products → Sub-X (Paddle) → Import** both Paddle prices.
3. Attach them to the `pro` entitlement, and add them to the `default` offering's Monthly and Annual packages.
4. The live Paddle setup's **Public API Key** (starts with `pdl_`) is what goes in `PAY.web`.
5. **Add app → Google Play**: package `app.subx.cubetimer`. Copy the **public API key** (starts with `goog_`) for
   `PAY.android`, and attach the Play products (`pro:monthly`, `pro:yearly`) to `pro` and the offering's packages.
   Then give RevenueCat a Google Cloud service account (RevenueCat's checklist, read 23 Nov 2026):
   - Google Cloud project "Sub-x" (`sub-x-feb6b`): enable **Google Play Android Developer API**, **Google Play
     Developer Reporting API** and **Pub/Sub API**.
   - **IAM → Service accounts → Create**, e.g. `revenuecat`, with roles **Pub/Sub Editor** and **Monitoring Viewer**.
   - Play Console → **Users and permissions → Invite new users**: the service account's email; add the app; account
     permissions **View app information and download bulk reports**, **View financial data, orders, and
     cancellation survey responses**, **Manage orders and subscriptions**, **Manage store presence**.
   - Service account → **Keys → Add key → Create new key → JSON**; upload it in RevenueCat under the Play app's
     **Service Account Credentials JSON**, save, and delete the downloaded file. It can take up to 36 hours to
     validate (errors 503/521 until then).
   - After that: RevenueCat → Play app → **Connect to Google** (it can create the Pub/Sub topic), paste the topic in
     Play Console → **Monetize with Play → Monetization setup** (Real-time developer notifications, "Subscriptions,
     voided purchases, and all one-time products"), then **Send test notification**.

### 4. Turn it on

Both keys are in the code since 31 Dec 2026. For the website, follow "Still to do" at the top of this file.

1. Send Claude the two **public** keys (they're meant to be public; never send the secret Paddle or RevenueCat keys). They go in `PAY.web` and `PAY.android` in `docs/index.html`.
2. Test with the sandbox keys and a license-tester account (Paddle test card 4242 4242 4242 4242, any future
   date, CVV 100): start a trial on the website and in the app, check
   both unlock, cancel, and check Restore purchases in the app.
3. Release **app 1.8** to production first, then push the site with the real keys. (The site update reaches
   the app at once; older apps show "Update the app to subscribe".)

### 5. Play Console forms to update

- **Data safety:** see `listing.md` (it now declares purchase history, user ids and synced data).
- **Content rating:** answer yes to "digital purchases".
- **Account deletion:** done: Data safety links to https://bluex7710.github.io/sub-x/privacy.html#delete-account.
  When someone asks, delete their Firestore document, their Firebase sign-in record and their RevenueCat customer.
- **Store listing:** the description now says "Free to start" and lists Pro (in `listing.md`).

## Google Play and the GitHub APK

Both stay. Google Play Billing only works in the copy installed from Google Play, so:

- **Google Play app:** subscribes with Google Play Billing, as above.
- **GitHub APK:** built with `bash tools/build-github-apk.sh`, which adds `SubXGitHub/<version>` to its user agent.
  In that copy the Pro card says **Subscribe on the website** and opens the Sub-X website with the card already
  open. People sign in there with the same Google account and pay with Paddle (card, PayPal or Apple Pay). Back in the app, Pro turns on
  (it re-checks within 10 minutes, or straight away when they open the card). This is allowed because that copy
  isn't distributed through Google Play. Attach `android-app/Sub-X.apk` to the GitHub release as before.
- Always build the GitHub APK with the script, never plain `assembleDebug`, or its buy button would try Google
  Play and fail.

## Existing users

The website key is in, and Pro stays free there with no end date until a real purchase has worked (see the top of this file).
Decided 23 Nov 2026: every Pro feature then stays free for **everyone for two weeks**. Set
`PRO_OPEN_UNTIL` near the top of the Pro section in `docs/index.html` to the end of the free period, e.g.
`Date.parse('2027-01-14T00:00:00Z')`. Until then nothing locks; the plan card and the paywall say "Every Pro feature
is free for everyone until <date>", and each device shows that once as a message. It's a date in the code, not saved
data, so nobody can extend it. `0` turns it off (the Android-only launch uses `0`: nobody has the Play app yet).

## Testing without real payments

`localhost` pages can load a pretend store: set `window.SUBX_PRO_TEST` before the page script runs, with
`user`, `signIn()`, `info()`, `plans()`, `buy(plan)` and `restore()`. This was used to test signed out, free,
free week, paid, cancelled, expired, a failed price load, a cancelled checkout, locked drills, keys and
smart-cube moves on locked trainers, and Memorize. **Not tested:** real purchases, and the Android billing
plugin running on a phone (app 1.8 builds, but it has not been run).

## Regional prices (5 Dec 2026)

Shaped like Netflix's regional prices: **Indonesia Rp50,000 a month (Rp539,000 a year)**, and every other country pays
what Netflix charges there compared with Indonesia. That makes the US **$7.49 a month / $79.99 a year**, the UK
£5.49, the euro countries €5.99, India ₹219 and so on. Yearly was about 10% off twelve months then (16% since 12 Dec 2026). The full table is
`REGION_PRICES` in `docs/index.html` (the paywall shows it by the device's language region until the store's own
prices load). The discount code CUBE20 takes 20% off whatever the local monthly price is.

**Owner steps:** Play Console → Monetize → Subscriptions → `pro` → base plans `monthly` and `yearly` → Edit prices →
set each country from `REGION_PRICES` (any country not listed: let Play convert from USD). On Paddle, add the same as
price overrides by country on both prices. Then the discount codes (offers) follow the local base price.
