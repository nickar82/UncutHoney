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
    PRICE_MONTHLY: "$2.99",
    PRICE_YEARLY: "$29.90",          // 10 x 2.99 = 2 months free
    PRICE_LIFETIME: "$49.90",        // "" hides this plan
    MONTHLY_URL: "",
    YEARLY_URL: "",
    LIFETIME_URL: "",
    LICENSE_API: ""                  // e.g. "https://uncuthoney-license.<you>.workers.dev"
  }
};

// ---- Sign in + sync across devices (Firebase, free plan is enough) ----
// UncutHoney has its OWN Firebase project, so its accounts are separate from the other sites.
// Leave apiKey empty and the Sign in button stays hidden. Setup steps: README → "Sign in".
window.HONEY_SITE = {
  OWNERS: ["3b2be53a9e6e30ea2503122f492b3c54ef5cd0a1285cd491bd7096efbeb0d52f"],   // site owner: Pro on every device once signed in (SHA-256 of "google.com:<Google account ID>")
  GA_ID: "G-HS432JPFP0",                             // Google Analytics 4 measurement ID (G-XXXXXXXXXX); empty = off. Only loads after the visitor accepts.
  ID: "uncuthoney",
  NAME: "UncutHoney",
  DB_KEY: "uncuthoney.db.v1",            // what gets synced: lists, diary, ratings, settings
  LIC_KEY: "uncuthoney.pro.v1",          // and Pro
  AUTH: {
    FIREBASE: {                      // Firebase console → Project settings → Your apps → Web app → config
      apiKey: "AIzaSyDN4D-QtnFR4QltbaluS2XoK799GSy-PfM",
      authDomain: "uncuthoney-5dd0c.firebaseapp.com",
      projectId: "uncuthoney-5dd0c",
      appId: "1:7111054416:web:d4ee058c61aa741523ad55"
    },
    PROVIDERS: ["google"]           // add "facebook", "microsoft", "apple", "github", "twitter" once switched on in Firebase
  }
};
