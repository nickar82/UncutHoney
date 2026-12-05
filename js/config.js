// UncutHoney settings (adults-only video wiki). Project by NK82.
// You can paste your token here, OR leave it empty and enter it in the
// site's Settings window (it is then saved in that browser only).
//
// ThePornDB token (free): sign up at https://theporndb.net, then profile > API Tokens.
//
// NOTE: when the site is public, anyone can read a token put in this file.
// Use a token made only for this site (you can delete and remake it any time),
// or move the calls to a small server later.

window.UNCUTHONEY_CONFIG = {
  TPDB_KEY: "uImXQMHjrid75McHRjU6HdJmEwMpeNl0nI3zGyhJ92b732d3",
  API: "https://api.theporndb.net",
  SITE_HOST: "uncuthoney.com",                               // shown on the Wrapped image
  AGE_DAYS: 30,                                              // ask the 18+ question again after this many days

  // ---- Ads (adult ad network: ExoClick, TrafficJunky or JuicyAds) ----
  // Paste the ad code the network gives you for each zone (the whole <script>/<ins> snippet,
  // as one string). Empty slots stay hidden. Pro members never see ads.
  ADS: {
    NETWORK: "",          // just a note for you, e.g. "exoclick"
    SLOTS: {
      home: "",           // wide banner under Discover (728x90 or responsive)
      grid: "",           // in-feed tile between scenes (300x250)
      movie: "",          // on each scene / movie page (728x90 or 300x250)
      footer: ""          // above the footer (728x90)
    }
  },

  // ---- UncutHoney Pro ----
  // Built but SWITCHED OFF: Lemon Squeezy does not allow adult products.
  // When you pick CCBill, Segpay or Verotel: put their checkout (join) links below,
  // deploy worker/license-proxy.js (it gives out and checks license keys), set
  // LICENSE_API to the worker URL, then set ENABLED to true.
  // Owner mode (Pro on your own browser) works even while this is off; see README.
  PRO: {
    ENABLED: false,
    PROVIDER: "",                    // "CCBill", "Segpay" or "Verotel" (shown under the plans)
    PRICE_MONTHLY: "$1.99",
    PRICE_YEARLY: "$19.90",          // 10 x 1.99 = 2 months free
    PRICE_LIFETIME: "$39.99",        // "" hides this plan
    MONTHLY_URL: "",
    YEARLY_URL: "",
    LIFETIME_URL: "",
    LICENSE_API: ""                  // e.g. "https://uncuthoney-license.<you>.workers.dev"
  }
};
