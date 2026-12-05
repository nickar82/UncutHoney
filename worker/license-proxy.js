// UncutHoney license server (for later, when Pro is switched on) - Cloudflare Worker, free plan is enough.
//
// Lemon Squeezy doesn't allow adult products, so UncutHoney keeps its own license keys.
// The adult payment company (CCBill, Segpay or Verotel) calls /postback when someone joins,
// renews or cancels; this worker makes a key, stores it in Cloudflare KV, and the site checks it.
// It answers the site in the same shape as Lemon Squeezy's License API, so js/app.js needs no change.
//
// Setup:
// 1. Cloudflare dashboard > Workers & Pages > Create > Worker > paste this file > Deploy.
// 2. Storage & Databases > KV > create a namespace "UNCUT_LICENSES"; in the worker's Settings > Bindings
//    add a KV binding named LICENSES pointing to it.
// 3. Settings > Variables: add a secret POSTBACK_SECRET (any long random text). Give the payment company
//    the postback URL  https://<worker>.workers.dev/postback?secret=<POSTBACK_SECRET>
// 4. Put the worker URL in PRO.LICENSE_API in js/config.js, and set PRO.ENABLED to true.
// 5. The member gets their key by email: set up the email in your payment company's "approval" message
//    with a link to https://<worker>.workers.dev/key?sub=<subscription id>, which shows the key once.
//
// NOTE: each company names its postback fields differently. The FIELDS list below covers the usual names
// (CCBill: subscription_id / eventType, Segpay: purchaseid / action, Verotel: saleID / event); check them
// against your account's documentation before going live.

const ALLOWED = ["https://uncuthoney.com", "https://www.uncuthoney.com", "https://nickar82.github.io"];
const LIMIT = 5; // browsers per key

const FIELDS = {
  sub: ["subscription_id", "subscriptionId", "purchaseid", "purchaseId", "saleID", "saleId", "sub"],
  email: ["email", "customer_email", "Email", "emailAddress"],
  plan: ["plan", "formName", "productid", "priceID", "shopID", "description"],
  event: ["eventType", "event", "action", "trans_type", "type"]
};
const pick = (o, names) => { for (const n of names) if (o[n]) return String(o[n]); return ""; };
const json = (data, status, cors) => new Response(JSON.stringify(data), { status: status || 200, headers: { ...cors, "Content-Type": "application/json" } });
const newKey = () => { const b = crypto.getRandomValues(new Uint8Array(16)); const h = [...b].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase(); return `UH-${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0], "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Accept, Content-Type", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const path = url.pathname.replace(/\/$/, "");

    // ---- from the payment company ----
    if (path.endsWith("/postback")) {
      if (!env.POSTBACK_SECRET || url.searchParams.get("secret") !== env.POSTBACK_SECRET) return new Response("Forbidden", { status: 403 });
      const body = Object.fromEntries(new URLSearchParams(req.method === "POST" ? await req.text() : url.search));
      const sub = pick(body, FIELDS.sub), ev = pick(body, FIELDS.event).toLowerCase();
      if (!sub) return new Response("missing subscription id", { status: 400 });
      let rec = await env.LICENSES.get("sub:" + sub, "json");
      if (/cancel|expire|chargeback|refund|void|termination|rebill.?fail|decline/.test(ev)) {
        if (rec) { rec.status = "expired"; await env.LICENSES.put("key:" + rec.key, JSON.stringify(rec)); await env.LICENSES.put("sub:" + sub, JSON.stringify(rec)); }
      } else {
        if (!rec) rec = { key: newKey(), sub, instances: [], created: Date.now(), shown: false };
        rec.status = "active"; rec.email = pick(body, FIELDS.email) || rec.email || ""; rec.plan = pick(body, FIELDS.plan) || rec.plan || "UncutHoney Pro"; rec.updated = Date.now();
        await env.LICENSES.put("key:" + rec.key, JSON.stringify(rec)); await env.LICENSES.put("sub:" + sub, JSON.stringify(rec));
      }
      return new Response("OK");
    }

    // ---- the member's link from the approval email: shows the key once ----
    if (path.endsWith("/key") && req.method === "GET") {
      const rec = await env.LICENSES.get("sub:" + (url.searchParams.get("sub") || ""), "json");
      if (!rec) return new Response("Your membership is being set up. Refresh this page in a minute.", { status: 404 });
      const page = rec.shown ? "This key was already shown. If you lost it, email support with your receipt."
        : `Your UncutHoney Pro license key:\n\n${rec.key}\n\nOpen UncutHoney > Pro and paste it. Keep it safe.`;
      if (!rec.shown) { rec.shown = true; await env.LICENSES.put("sub:" + rec.sub, JSON.stringify(rec)); await env.LICENSES.put("key:" + rec.key, JSON.stringify(rec)); }
      return new Response(page, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
    }

    // ---- from the site: activate / validate / deactivate (Lemon Squeezy-shaped answers) ----
    const action = path.match(/(activate|validate|deactivate)$/);
    if (req.method !== "POST" || !action) return new Response("Not found", { status: 404, headers: cors });
    const p = Object.fromEntries(new URLSearchParams(await req.text()));
    const rec = await env.LICENSES.get("key:" + String(p.license_key || "").trim().toUpperCase(), "json");
    if (!rec) return json({ activated: false, valid: false, deactivated: false, error: "license key not found" }, 404, cors);
    const lk = { status: rec.status }, meta = { variant_name: rec.plan, customer_email: rec.email };
    const save = () => Promise.all([env.LICENSES.put("key:" + rec.key, JSON.stringify(rec)), env.LICENSES.put("sub:" + rec.sub, JSON.stringify(rec))]);
    if (action[1] === "activate") {
      if (rec.status !== "active") return json({ activated: false, error: "this membership is not active" }, 400, cors);
      if (rec.instances.length >= LIMIT) return json({ activated: false, error: `this key is already used on ${LIMIT} browsers` }, 400, cors);
      const id = crypto.randomUUID(); rec.instances.push({ id, name: String(p.instance_name || "").slice(0, 60), at: Date.now() }); await save();
      return json({ activated: true, instance: { id }, license_key: lk, meta }, 200, cors);
    }
    if (action[1] === "validate") return json({ valid: rec.status === "active" && (!p.instance_id || rec.instances.some(i => i.id === p.instance_id)), license_key: lk, meta }, 200, cors);
    rec.instances = rec.instances.filter(i => i.id !== p.instance_id); await save();
    return json({ deactivated: true, license_key: lk, meta }, 200, cors);
  }
};
