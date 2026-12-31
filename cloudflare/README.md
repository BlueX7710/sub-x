# Sub-X on Cloudflare

subxcubing.com moved here from Vercel on 30 Dec 2026, because Vercel's free plan is for non-commercial use only.

- `wrangler.jsonc`, `worker.js`: the site. Files in `docs/` are served as they are; the Worker only answers sign-in
  (`/__/auth/`), share links (`/s/<id>`), the country for prices (`/geo`), the visit counter and missing pages.
- `counter.txt`: the counter's script for the page. `visits.sh` reads the numbers. (The page still loads it from Vercel's
  old address, `/_vercel/insights/`, which the Worker answers.)
- `www/`: sends www.subxcubing.com to subxcubing.com.
- `docs/_headers`: security and cache headers.

Run from this folder (`npx wrangler@4.177.0 login` once per computer):

    npx wrangler@4.177.0 dev        # try it on this computer
    npx wrangler@4.177.0 deploy     # put docs/ live on subxcubing.com
    bash visits.sh                  # visitors per day and group, last 14 days

The domain is registered at Hostinger, with Cloudflare's nameservers (langston and rose.ns.cloudflare.com). Cloudflare's
automatic Web Analytics (Speed -> Real user monitoring) and "Share site and page insights" (Agent Readiness) are off: the
privacy page says only Sub-X's own counter runs. Always Use HTTPS is on. The A records and `www` must stay proxied (orange
cloud): the Worker routes need it.

## Going back to Vercel

In Cloudflare's DNS, turn the clouds of the two A records and `www` grey (DNS only): they still point to Vercel, and the
Worker routes do nothing without the orange cloud. Then `vercel deploy --prod --yes` from the repo folder. `vercel.json` is kept for
this: change it together with `docs/_headers`. Vercel's old visitor numbers are in the owner's `marketing/learn/vercel-visits`.

## Card payments

Cloudflare's terms (2.2.1 h) don't allow collecting card details on a site using its free services. So the
website has no checkout of its own: Subscribe opens RevenueCat's payment page (`PAY.page` in `docs/index.html`, on
pay.rev.cat), which sends buyers back to https://subxcubing.com/?paid=1#account. Never embed a card form here. What is
still to do before selling is at the top of `android-app/store/payments.md`.
