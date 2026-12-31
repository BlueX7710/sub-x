# Sub-X: notes for Claude

Sub-X is a speedcubing timer and CFOP/Roux trainer that runs as a website, an Android app and a
claude.ai page. It's the owner's own project; `README.md` lists everything it does.

## How the code is laid out

- `docs/index.html` is the website and the main copy: make changes here first. GitHub Pages serves
  `docs/` from `main` at the old github.io address. subxcubing.com, which the Android app loads, is on Cloudflare since 30 Dec 2026
  (Vercel's free plan is non-commercial): it updates only with `wrangler deploy` from `cloudflare/` (`cloudflare/README.md`; headers in
  `docs/_headers`, visitors with `cloudflare/visits.sh`). Never take card details on the site itself: Cloudflare's free terms forbid it, so
  Subscribe opens RevenueCat's hosted payment page (`PAY.page`, pay.rev.cat), which returns buyers to `/?paid=1#account` (`proPaid`).
- `android-app/www/index.html` is an exact copy of the website (for the app's offline start).
- `claude-ai/sub-x-cube-timer.html` is the claude.ai page, https://claude.ai/artifact/SBNFEGir43uePASXE5h3N9.
  It has no camera, smart cube or Recordings, and no `<html>` skeleton.
- Files use LF line endings. Each copy is one HTML file with no build step.
- To ship a change, use `/effortless` (`.claude/skills/effortless/SKILL.md`): `tools/sync.sh` copies
  the change into the other two copies, `tools/smoke.js` tests a copy in a browser, then commit,
  push and republish the claude.ai page.
- Android APK for GitHub Releases: `bash tools/build-github-apk.sh` (it marks the user agent `SubXGitHub`, so Sub-X Pro is
  bought on the website: Play Billing only works in the Play copy). Plain build: `cd android-app && npx cap sync android && cd android && gradlew.bat assembleDebug`. On the
  owner's PC, Java and the Android SDK are in `%LOCALAPPDATA%\SubXBuild` (set `JAVA_HOME` and `ANDROID_HOME`
  to them), and `npm ci` in `android-app` first if `node_modules` is missing. Keep the same debug key, so a
  new APK installs over the old one.
- Play Store: `gradlew.bat bundleRelease` signs with the upload key in `%LOCALAPPDATA%\SubXBuild\release\`
  (`subx-upload.jks` and `keystore.properties`, not in git: never print or commit the password). Listing text,
  the owner's steps and Data safety answers are in `android-app/store/listing.md`; the privacy policy is
  `docs/privacy.html`.
- The Stackmat reader is website and app only (the claude.ai page has no microphone), like the camera and
  smart cube: `tools/sync.sh` rejects those hunks for the claude.ai copy on purpose.
- Pro (US $4.99 a month or $49.99 a year, euro countries €4.99; capped 10 Dec 2026 so no country pays more than about $4.99, Indonesia Rp50,000, Netflix-shaped regional prices in `REGION_PRICES` (set 5 Dec 2026), a free week, discount codes from "Have a code?" (`PROMO`, each a Play offer); RevenueCat with Google Play Billing in the Play app and Paddle
  on the web (card, PayPal, Apple Pay); setup in `android-app/store/payments.md`): `PRO_LIVE` turns on once `PAY` has a key, and then Pro
  comes only from the store (`proStoreActive`), never from `db`. Each copy checks its own key: the Play app 1.8+
  uses `PAY.android`; the website, the GitHub APK and older apps use `PAY.web`. So the Android key alone locks Pro
  only in the Play app. `PAY.android` and `PAY.web` (`pdl_`, the live Paddle setup since 31 Dec 2026; the sandbox setup stays for tests) are both filled in; the
  status list is at the top of `payments.md`. `PRO_OPEN_UNTIL` (a date) keeps every Pro feature free for everyone
  until then. On the website it stays `Infinity` (free, nothing on sale) until Paddle approves pay.rev.cat and one real purchase by the owner unlocks Pro: then give it a date. The free period and Pro's end follow the real time, not the phone's (`proNow`, `PRO_CLOCK`: `proClock` reads our server's `Date` header; offline it never goes back past the last time seen). The claude.ai copy has no paywall or payments:
  drop the "Pro payments" block when syncing (it needs sign-in).
- **Always free:** the timer, every event, times and history, averages and the trend chart, sync, streaks,
  and the whole coach, "Must practice" included. The paywall and `docs/terms.html` promise that everything
  not listed as Pro stays free, so never move a free feature into Pro without asking me.
- **Pro:** what is in `PRO_FEATS`: the solve review and daily plan (`renderReview`, box `#reviewPanel`; the plan is kept per day and device in `subx-review`), smart-cube step and case breakdowns, the OLL, PLL, COLL and ZBLL trainers,
  Full OLL, COLL and ZBLL cases past the 10 free picks, memorizing, and the X-cross trainer.
- Daily face-off (website and app only, like the camera: `tools/sync.sh` rejects its hunks for the claude.ai copy, so leave them out): off until the Play Store launch. Turn it on with `FACEOFF_LIVE = true` in the page, after publishing `server/firestore.rules` (it adds `faceoff/{day}/results/{uid}`) in the Firebase console. `?fotest=1` turns it on for one device to test.
- Daily solve (website and app only, like the face-off; leave its hunks out of the claude.ai copy): the trophy button in the middle of the
  phone's bottom bar (a Daily tab on computers). One 3×3 scramble a day (it changes at 00.00 Jakarta time, UTC+7, for everyone), one try, a live board (`daily/{day}/results/{uid}`,
  Firestore `onSnapshot`, polling as a fallback). Smart cube only until `DS_SMART_END` (27 Dec 2026), enforced in the page and the
  rules. Times under 5 seconds (`DS_MIN`, and the rules) aren't counted, shown or posted, and don't use the try. From `DS_SPLIT` (30 Dec 2026) there are two boards ranked apart, Verified (`smart: true`, checked by `dsVerified`: started from today's scramble, ended solved) and Casual (by hand), split in the page and not in the query (that would need an index), and the made-up times (`dsBots`) are gone; they stay only for judging older days. `DS_PROF` (off since 22 Dec 2026, too few real players) lets you open anyone's profile from the Everyone board. The owner's "Real" marks show only on boards before `DS_SPLIT`: `db.own` holds a private key (from an `#own=<key>` link, synced by `mergeMe`), checked against `OWN_HASH`; never print or commit the key. Tapping the cuber count hides the marks. The "Daily top 10" achievement is given by `dsJudge` once the day is over.
  Needs `server/firestore.rules` published in the Firebase console, or the board stays "Offline".
  Friends (the Friends box `#frPanel` on the Me page; `#friends` links open it there; the Inbox, `#inBtn` at the top with the `#frDot` count, opens `#inSheet` (`inDraw`): requests to add back, a battle invite, add by code; the Daily board keeps a Friends view): `friendCodes/{code}` maps a 6-character
  code to a uid and name; the list itself is `db.friends` (synced, `st` 'out' until they add you back, then 'ok'). `mergeMe` (called by `syncNow`) merges name, profile, friends and duels between devices: newest edit wins (`nameE`, `profE`), removals are remembered in `friendGone`, and `db.meUid` keeps two Google accounts on one device apart. A new per-account field must be added there or it won't sync. Call `syncFresh` before sending anything public about the user. Friendship is two-way:
  `friendReqs/{to}/from/{from}`, one each way (`frSync` reads your inbox; old one-way friends were turned into requests). Online is
  `profiles/{uid}.on` (`frPing`, every minute). Live battles: `battles/<uid>_<uid>` (room: `by`, round `r`, `seed`, `st` inv/on/end) and
  `battles/<id>/p/{uid}` (status, time, smart-cube facelets `f`, turn count `n`, last turns `mv`), live through Firestore's full SDK
  (`fsLive`, `btWatchAll` listens to each friend's room for invites); the `#btSheet` puts their cube on top and yours at the bottom, and the
  timer runs it through `duelArm` with `live: true`. Battles need a connected smart cube (`btNeedCube`); each player's inspection starts once their own cube is scrambled (no waiting for the other); `btSolved` saves the solve into your 3×3 times (`battle: 1`) and checks for a PB; the sheet is full screen and
  `btMin` shrinks it to a bar (`.bt-min`, not modal) and back; the round's numbers are `sx` in the player doc ("cross,F2L,OLL,last,turns",
  sent alone by `btSx` so the time still gets through if the rules lack `sx`). When the other player leaves (`btGone`), a solve in progress or a result stays (`BT.gone`); two invites at the same moment join each other (`btAccept`). A Daily solve, duel or battle ignores the F2L/own-scramble settings (`oneTry`). Rules are tested with the Firestore emulator (firebase-tools@14 runs on the JDK 21 in
  `SubXBuild`; newer ones need Java 25). The phone's bottom bar is Timer, Learn, Daily, Stats, Me. Links are `?friend=<code>`. Profiles are `profiles/{uid}` (name,
  colour, motto, 3×3 bests, a typed `best`, up to 6 showcase `badges`, a background `bg` (`PC_BG`), up to 6 chosen stats `st` (`PC_ST`), `nb`, duel `dw`/`dl`; sent by `profSend` when they change; the card is `pcHtml`, ranks `RANKS` from the best ao5); a friend's opens in `#pfSheet`. Duels: `duels/<day>_<uid>_<uid>`
  (uids sorted, Jakarta day), `results/{uid}` readable by the other only once theirs exists, `played/{uid}` as the "they've gone" mark;
  your tries are `db.duels`. The Smart cube box is hidden in Progress (`#statBody:not(.hw-more)`) and opens only through the
  Bluetooth popover's "3D cube and more". Rules are deployed with `npx firebase-tools deploy --only firestore:rules --project sub-x-feb6b`
  from a folder holding `firestore.rules` and a `firebase.json` that points at it (the CLI is signed in on the owner's PC).
- App versions: the app adds `SubX/<version>` to its user agent (`appendUserAgent` in
  `capacitor.config.json`). The site gives scrambles that cancel out to apps older than 1.4 (`OLD_APP` in
  the page), so raising the minimum means a new release on GitHub first, then pushing the site. Apps older than 1.8
  (they still open bluex7710.github.io/sub-x) get a card they can't close telling them to install 1.9, and so do Play
  testers still on 1.8 (sent to Google Play; `OLD_APP_MIN` is [1, 9] since 1.9 went live there on 11 Dec 2026). Keep GitHub Pages serving `docs/`: 1.9 fetches old times from it.

- Learn for the other events: the text and cases are `EV_PAGES`, drawn by `renderEvent`; the methods have an `ev` list in `METHODS`, and `learnEv`
  follows the timer's event (`learnTo`). `Poly` is the sticker model for every puzzle but Square-1 (`Sq1`) and Clock (`Clock`); a new case must be checked
  in it first. Shared with the claude.ai copy.

- The path (`#pathSheet`, `PT`, `PATH`): the first visit of someone new only (no solves, never welcomed, not from a shared link): Cubey's hello with the
  Terms tick, the beginner method's seven steps as cards (same ticks as Learn, `db.bgn`), then a first timed solve. `db.path` is 1 while they're on it.
  Everyone else gets the old agree card and never sees it. `?path=1` previews it for anyone and saves nothing. Shared with the claude.ai copy.

- Search pages (website only): `docs/cubing-trainer.html`, `f2l-`, `oll-` and `pll-algorithms.html`, `smart-cube-timer.html`, `what-does-sub-x-mean.html` and `sitemap.xml`
  are made by `node tools/seo-pages.js` from the algorithms and pictures in `docs/index.html`. Never edit them by hand; run it again after changing F2L, OLL or PLL (`--check` says
  if they're out of date). Their buttons open `#learn?set=f2l|oll|pll` (`readHash`).

## Rules the code keeps

- Every algorithm in Learn is checked in the cube model before it goes in (it must keep what it
  should keep, and cases must be distinct). Don't add one that hasn't been checked.
- A smart cube reports moves with white on top and counts M as two face turns (R and L'): scramble
  tracking and turn counts allow for that.
- A cross can be any color: `Solver.crossOf` picks the color whose first two layers were done first, and `scrFor`/`movesFor` rewrite the
  scramble and moves so the white-cross code works on it (`HOLD` has how each is held). Saved moves stay white on top (smart cube) and share
  links white on the bottom. The cross and X-cross trainers use `db.crossCol`; the F2L, OLL and PLL trainers and drills are still white only.
- Hide time while solving (`db.hideTime`): with a smart cube the 3D cube replaces the clock (`.cube-only`), otherwise three dots.
- Text that can wrap stays tidy: facts split by " · " go through `dotted(html)` (no line starts or ends with a
  dot), words with a hyphen through `escNb` or a `.nb` span (sub-20 stays whole), and a label and its number are
  joined with `\u00a0`.

## Where things stand (October 2026)

- Everything is on `main` and live on the website, the app and the claude.ai page: all 41 F2L cases,
  COLL with a ZBLL-cases option, slowest-case drills, the trend chart with ao12 and PBs, csTimer import,
  smart-cube step bars, Daily 5 scrambles, share links, race mode, the `/effortless` skill, and a fix for
  smart-cube tracking in the Roux trainers. `main-idnlw0` has been merged and isn't needed any more.
- Never tested on real hardware: smart cubes (the owner has a GAN cube that needed charging), the
  phone camera, saving to Documents, and the app offline. The best first smart-cube test is
  Timer → Smart cube → Connect, then a Roux LSE case in Learn.
- The old Netlify project `sub-x-cube-timer` only sends people to subxcubing.com since 23 Dec 2026, with the times saved in their browser
  (`#timer?sitemove=`); the old timer is at `/old.html`. Don't delete it: the redirect would stop.
