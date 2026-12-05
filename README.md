# UncutHoney

Adults-only (18+) video wiki: scenes, movies, performers and studios, with trending, discover + spin, tags,
filters, lists (To watch / Watched, Liked, Disliked) and sharing. Project by NK82.
Same design and code structure as the other Honey sites: black and yellow, Anton + Inter, honeycomb style.

Plain HTML/CSS/JS: `index.html`, `css/style.css`, `js/app.js`, `js/config.js`, `worker/license-proxy.js`.
All settings are in `js/config.js`. All user data stays in the browser's localStorage
(`uncuthoney.db.v1`, `uncuthoney.pro.v1`, `uncuthoney.settings.v1`, `uncuthoney.age.v1`).

## Adults only
- **18+ entry screen** before anything shows. Nothing is loaded from ThePornDB until it's answered, the page
  behind it stays hidden and all pictures are blurred. The answer is remembered for `AGE_DAYS` (30) days.
  "Leave" goes to Google.
- **Not in search engines**: `noindex, nofollow, noarchive` meta tags on every page, plus `robots.txt`
  (it works once the site is on uncuthoney.com). The page also carries the **RTA label** so parental-control
  filters block it.
- **Safe mode** (◐ button, or ⚙ Settings): pictures stay blurred until you point at them.
- The site hosts no videos. Watch buttons open the official studio pages.

## Data: ThePornDB
1. Sign up at [theporndb.net](https://theporndb.net), open your profile → **API Tokens**, create a token.
2. Paste it in `TPDB_KEY` in `js/config.js` (or in the site's ⚙ Settings, saved in that browser only).

Calls go straight from the browser to `api.theporndb.net` with `Authorization: Bearer <token>` (tested: it
allows calls from GitHub Pages). A token in `config.js` is readable by anyone, so make one only for this site.
Check ThePornDB's terms and rate limits before the site gets busy. The footer credits ThePornDB.

## Speed (same as LevelHoney)
- Pages show at once and fill in: the main info first, then performers, pictures, "more like this".
- Saved copies of API answers (Cache Storage `uncuthoney-tpdb-v1`): pages you've seen open instantly and are
  refreshed quietly in the background.
- Prefetch on hover: resting the pointer on a scene, movie, performer or studio link starts loading it.
- Versioned script links (`?v=1`). **Raise the number in `index.html`** each time you change the CSS/JS so
  visitors get the new files.
- **More like this** combines ThePornDB's own "similar" list with scenes that share the most telling tags and
  the same performers, then scores each one: tags that are rare among the candidates count much more than
  common ones, plus bonus points for the same performers, the same studio and ThePornDB's "similar".

## Free
Trending (new releases of the last 3 weeks, best rated first; ThePornDB has no popularity list), discover +
spin, moods, browse by tag, filters (scenes/movies, tag, studio, decade → year, order), search (scenes,
performers and studios), scene and movie pages (trailer, official links, performers, pictures, chapters,
movie ↔ scenes, details), performer pages (bio, facts, scenes, movies, similar performers), studio pages,
performers & studios A–Z, like/dislike, To watch / Watched, share, backup/restore.

## Pro (built, switched OFF)
No ads, custom + shareable lists, diary (rating 1–10, watched on, rewatches, notes), stats, UncutHoney Wrapped
image, advanced filters (must-have tags, hide tags, performers, length, hide watched/disliked), smart spin
(To-watch, followed performers/studios, quick ones), follow performers & studios, CSV import/export, themes.

While `PRO.ENABLED` is `false` the Pro window says "coming soon", there are no prices or key box, and the
empty ad slots stay hidden.

**Owner mode** (Pro on your own browser, works even while Pro is off): open the site, press F12 → Console, run
`localStorage.setItem("uncuthoney.pro.v1", JSON.stringify({key:"OWNER",ok:true,owner:true,plan:"Owner",checked:Date.now()})); location.reload();`

### Switching Pro on later (CCBill, Segpay or Verotel)
Lemon Squeezy doesn't allow adult products, so UncutHoney gives out its own keys with
`worker/license-proxy.js` (Cloudflare Worker + KV, steps at the top of the file):
1. Make the plans at the payment company: Monthly $1.99, Yearly $19.90, Lifetime $39.99.
2. Deploy the worker, give the company its postback URL, and put the member's key link in the approval email.
3. In `js/config.js`: `PRO.PROVIDER`, the three join links (`MONTHLY_URL`, `YEARLY_URL`, `LIFETIME_URL`),
   `PRO.LICENSE_API` = the worker URL, then `PRO.ENABLED: true`.
Check the postback field names against your company's documentation (the worker lists the usual ones).

## Ads (adult networks: ExoClick, TrafficJunky or JuicyAds)
AdSense doesn't allow adult content. Make zones at the network, then paste each zone's full ad code (the
`<script>`/`<ins>` snippet) as a string in `ADS.SLOTS` in `js/config.js`:
`home` (banner under Discover), `grid` (tile every 12 scenes, 300×250), `movie` (on scene, movie, performer and
studio pages), `footer`. Empty slots stay hidden. Pro members see no ads.
Most networks also want an `ads.txt` file in the repo root; add the line they give you.

## Import
Any CSV with a `Title` column works (Stash exports, spreadsheets, UncutHoney's own export). Optional columns:
Studio / Site, Date, Status, Rating (out of 5, 10 or 100), Watched on, Liked, Notes, ThePornDB ID, Type.

## Hosting (GitHub Pages) and uncuthoney.com
1. Repo **Settings > Pages**: Source "Deploy from a branch", branch `main`, folder `/ (root)`.
   Until the domain is set, the site is at https://nickar82.github.io/UncutHoney/
2. At Porkbun, DNS for uncuthoney.com:
   - four `A` records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - a `CNAME` record for `www` pointing to `nickar82.github.io`
3. Back in **Settings > Pages**, Custom domain: `uncuthoney.com`, Save, wait for the check, then tick
   **Enforce HTTPS**. (GitHub adds the `CNAME` file to the repo by itself.)

## Sign in (Google and social) with sync
Visitors can sign in to keep their UncutHoney lists, diary, ratings, settings and Pro on every browser and device.
UncutHoney uses its **own** Firebase project, so its accounts are independent of the other sites. Free Spark plan is enough.
The code is `js/account.js` (the same file on every site); the settings are `HONEY_SITE` in `js/config.js`.
Until `AUTH.FIREBASE.apiKey` is filled, the Sign in button doesn't show.

1. console.firebase.google.com → **Add project** (e.g. "UncutHoney"), Analytics off.
2. **Build → Authentication → Get started → Sign-in method**: turn on **Google** (public name "UncutHoney", your support email).
   Others (Facebook, Microsoft, Apple, GitHub, X) need an app at that company first; Firebase shows the steps for each.
3. **Authentication → Settings → Authorized domains**: add `uncuthoney.com`, `www.uncuthoney.com` and `nickar82.github.io`.
4. **Build → Firestore Database → Create database** (production mode, a European location), then **Rules**: paste
   `firestore.rules` from this repo and **Publish**.
5. **Project settings → Your apps → Web (</>)** → register "UncutHoney web" → copy `apiKey`, `authDomain`, `projectId`, `appId`
   into `AUTH.FIREBASE` in `js/config.js`. (These values are meant to be public; the rules keep each person's data private.)
6. Add more providers to `AUTH.PROVIDERS` after switching them on in step 2.

How sync works: one private document per person (`users/<their id>`) holds this site's saved lists and Pro. When two devices
changed things, the changes are merged item by item. Signing out keeps the copy in that browser. "Delete account" removes
the account and the synced copy.
