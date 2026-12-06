/* UncutHoney — adults-only video wiki on ThePornDB data. Project by NK82. */
(() => {
"use strict";

/* ---------- settings ---------- */
const SKEY = "uncuthoney.settings.v1", DBKEY = "uncuthoney.db.v1", LKEY = "uncuthoney.pro.v1", AGEKEY = "uncuthoney.age.v1";
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const base = window.UNCUTHONEY_CONFIG || {};
const cfg = Object.assign({ TPDB_KEY: "", API: "https://api.theporndb.net", SITE_HOST: "uncuthoney.com", AGE_DAYS: 30 }, base);
const saved = store.get(SKEY, {});

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => ymd(new Date());
const daysAgo = n => ymd(new Date(Date.now() - n * 864e5));
const year = d => (d || "").slice(0, 4);
const THIS_YEAR = new Date().getFullYear();
const rnd = n => Math.floor(Math.random() * n);
const fmtNum = n => Number(n || 0).toLocaleString("en-US");
const stripHtml = s => String(s || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\n{3,}/g, "\n\n").trim();
const dur = s => { s = +s || 0; if (!s) return ""; const h = Math.floor(s / 3600), m = Math.round(s % 3600 / 60); return h ? `${h}h ${pad(m)}m` : `${m} min`; };
const longDate = s => { if (!s) return ""; const [y, mo, d] = s.slice(0, 10).split("-").map(Number); return new Date(y, mo - 1, d || 1).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); };
const shortDate = s => { if (!s) return ""; const [y, mo, d] = s.slice(0, 10).split("-").map(Number); return new Date(y, mo - 1, d || 1).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); };
const ICON = {
  up: '<svg class="i" viewBox="0 0 24 24"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>',
  down: '<svg class="i" viewBox="0 0 24 24" style="transform:rotate(180deg)"><path d="M2 21h4V9H2v12zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10a2 2 0 0 0 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z"/></svg>',
  to: '<svg class="i" viewBox="0 0 24 24"><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z"/></svg>',
  seen: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5C6.5 5 2.7 8.6 1 12c1.7 3.4 5.5 7 11 7s9.3-3.6 11-7c-1.7-3.4-5.5-7-11-7zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/></svg>',
  share: '<svg class="i" viewBox="0 0 24 24"><path d="M18 16a3 3 0 0 0-2.2 1l-7-4.1a3 3 0 0 0 0-1.8l7-4A3 3 0 1 0 15 5.1l-7 4.1a3 3 0 1 0 0 5.6l7 4.1A3 3 0 1 0 18 16z"/></svg>',
  list: '<svg class="i" viewBox="0 0 24 24"><path d="M3 6h12v2H3zm0 5h12v2H3zm0 5h8v2H3zm14-2v-3h2v3h3v2h-3v3h-2v-3h-3v-2z"/></svg>',
  lock: '<svg class="i" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M17 9V7A5 5 0 0 0 7 7v2H5v13h14V9zM9 7a3 3 0 0 1 6 0v2H9z"/></svg>',
  check: '<svg class="i" viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>',
  stats: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4V10H4zm6 0h4V4h-4zm6 0h4v-7h-4z"/></svg>',
  cal: '<svg class="i" viewBox="0 0 24 24"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zM5 9h14v11H5z"/></svg>',
  user: '<svg class="i" viewBox="0 0 24 24"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-9 2.2-9 5v3h18v-3c0-2.8-4.6-5-9-5z"/></svg>',
  gift: '<svg class="i" viewBox="0 0 24 24"><path d="M20 7h-2.2A3 3 0 0 0 12 3.5 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3h8V7h2v4h8V8a1 1 0 0 0-1-1zM9 7a1 1 0 1 1 1-1v1zm5 0V6a1 1 0 1 1 1 1zM4 13v7a1 1 0 0 0 1 1h6v-8zm9 8h6a1 1 0 0 0 1-1v-7h-7z"/></svg>',
  star: '<svg class="i" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M12 17.3l6.2 3.7-1.6-7 5.4-4.7-7.2-.6L12 2 9.2 8.7 2 9.3l5.4 4.7-1.6 7z"/></svg>',
  clock: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.6 3.5 2-1 1.7L11 13V6h2z"/></svg>',
  play: '<svg class="i" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  out: '<svg class="i" viewBox="0 0 24 24"><path d="M14 3v2h3.6l-9.8 9.8 1.4 1.4L19 6.4V10h2V3zM5 5v14h14v-7h-2v5H7V7h5V5z"/></svg>'
};

let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 1800); }

/* ---------- 18+ entry screen ---------- */
const ageOk = () => { const a = store.get(AGEKEY, null); return !!(a && a.at && Date.now() - a.at < (cfg.AGE_DAYS || 30) * 864e5); };
function enter() { document.body.classList.add("adult-ok"); $("#ageGate").hidden = true; }
$("#ageYes").onclick = () => { store.set(AGEKEY, { at: Date.now() }); enter(); start(); };
$("#ageNo").onclick = () => { location.replace("https://www.google.com"); };

/* ---------- safe mode (blur pictures until hover) ---------- */
function applySafe() { const on = !!saved.safe; document.body.classList.toggle("safe", on); $("#safeBtn").setAttribute("aria-pressed", on); }
$("#safeBtn").onclick = () => { saved.safe = !saved.safe; store.set(SKEY, saved); applySafe(); toast(saved.safe ? "Safe mode on: pictures blurred" : "Safe mode off"); };
applySafe();

/* ---------- API (ThePornDB) ---------- */
const cache = new Map();
// Saved copies of API answers (browser Cache Storage), so pages you've seen open instantly.
// An old copy is shown at once and quietly refreshed in the background for next time.
const CNAME = "uncuthoney-tpdb-v1";
const ttlFor = path => /^\/tags/.test(path) ? 7 * 864e5 : /^\/(scenes|movies)\/[\w-]+$/.test(path) ? 864e5 : /^\/(performers|sites)\/[\w-]+$/.test(path) ? 3 * 864e5 : 3 * 36e5;
async function fetchJSON(url) {
  const r = await fetch(url, { headers: { Accept: "application/json", Authorization: "Bearer " + cfg.TPDB_KEY } });
  if (!r.ok) { const e = new Error("ThePornDB " + r.status); e.status = r.status; throw e; }
  return r.json();
}
async function fromCache(key, path) {
  if (!("caches" in window)) return null;
  try {
    const c = await caches.open(CNAME), hit = await c.match(key); if (!hit) return null;
    const age = Date.now() - +(hit.headers.get("x-at") || 0), data = await hit.json();
    if (age > ttlFor(path)) fetchJSON(key).then(d => toCache(key, d)).catch(() => {});
    return data;
  } catch { return null; }
}
function toCache(key, data) {
  if (!("caches" in window)) return;
  caches.open(CNAME).then(c => c.put(key, new Response(JSON.stringify(data), { headers: { "content-type": "application/json", "x-at": String(Date.now()) } }))).catch(() => {});
}
// params: plain values, arrays (name[]=a) or objects (name[key]=value, e.g. tags[70]=Anal)
function tp(path, params = {}) {
  const u = new URL(cfg.API.replace(/\/$/, "") + path);
  for (const [k, v] of Object.entries(params)) {
    if (v === "" || v == null || v === false) continue;
    if (Array.isArray(v)) v.forEach(x => u.searchParams.append(k + "[]", x));
    else if (typeof v === "object") for (const [a, b] of Object.entries(v)) u.searchParams.append(`${k}[${a}]`, b);
    else u.searchParams.set(k, v === true ? "1" : v);
  }
  const key = u.toString();
  if (cache.has(key)) return cache.get(key);
  const pr = fromCache(key, path).then(d => d || fetchJSON(key).then(d2 => { toCache(key, d2); return d2; }));
  cache.set(key, pr);
  pr.catch(() => cache.delete(key));
  return pr;
}
const soft = pr => pr.catch(() => ({ data: [] }));
const list = d => Array.isArray(d?.data) ? d.data : [];
const lastPage = d => d?.meta?.last || d?.meta?.last_page || 1;
const total = d => d?.meta?.total ?? list(d).length;
// start loading a page when the pointer rests on its link
let hoverT;
document.addEventListener("pointerover", e => {
  const a = e.target.closest && e.target.closest('a[href^="#scene/"],a[href^="#movie/"],a[href^="#performer/"],a[href^="#studio/"]'); clearTimeout(hoverT); if (!a || !cfg.TPDB_KEY || !ageOk()) return;
  hoverT = setTimeout(() => {
    const [kind, id] = a.getAttribute("href").slice(1).split("/");
    if (kind === "scene") tp(`/scenes/${id}`).catch(() => {});
    if (kind === "movie") tp(`/movies/${id}`).catch(() => {});
    if (kind === "performer") { tp(`/performers/${id}`).catch(() => {}); tp(`/performers/${id}/scenes`, { page: 1, per_page: 24 }).catch(() => {}); }
    if (kind === "studio") { tp(`/sites/${id}`).catch(() => {}); tp(`/sites/${id}/scenes`, { page: 1, per_page: 24 }).catch(() => {}); }
  }, 120);
});

/* ---------- pictures ---------- */
const sceneImg = (m, size = "medium") => m ? (m.background?.[size] || m.background?.large || m.background?.full || m.image || m.posters?.[size] || m.poster || "") : "";
const coverImg = m => m ? (m.posters?.large || m.posters?.medium || m.poster || m.image || sceneImg(m, "large")) : "";
const pfImg = p => p ? (p.image || p.thumbnail || p.face || p.parent?.image || p.parent?.thumbnail || "") : "";
const faceImg = p => p ? (p.face || p.parent?.face || p.thumbnail || p.image || p.parent?.image || "") : "";
const IMGA = `loading="lazy" decoding="async"`;

/* ---------- my lists database (saved in this browser) ---------- */
// db.items[id] = { id, k: "s" scene | "m" movie, t: title, p: picture, d: date, du: seconds, st: studio, sid: studio id,
//   pf: performer names, pfi: performer ids, g: tags, w: "to" | "seen", v: 1 / -1, my: { rating, date, rew, notes } }
let db = store.get(DBKEY, { items: {} });
if (!db.items) db = { items: {} };
if (!db.lists) db.lists = {};
if (!db.people) db.people = {};
if (!db.prefs) db.prefs = { theme: "honey", oled: false, compact: false };
const saveDb = () => store.set(DBKEY, db);
const kindOf = m => m.k || (String(m.type || "").toLowerCase() === "movie" ? "m" : "s");
const hrefOf = m => `#${kindOf(m) === "m" ? "movie" : "scene"}/${m.id}`;
const pfList = m => (m.performers || []).map(p => ({ id: p.parent?.id || p.id, _id: p.parent ? p.parent._id : p._id, n: p.parent?.name || p.name, img: faceImg(p) })).filter(p => p.n);
const MOV = new Map(); // id -> saved info for things seen on screen, so buttons can save them
const remember = m => {
  if (!m || !m.id) return;
  if (m.title === undefined) { MOV.set(String(m.id), Object.assign(MOV.get(String(m.id)) || {}, m)); return; } // already a saved record
  const k = kindOf(m), pf = pfList(m);
  const info = { k, t: m.title, p: k === "m" ? coverImg(m) : sceneImg(m), d: (m.date || "").slice(0, 10), du: m.duration || undefined,
    st: m.site?.name, sid: m.site?.id, pf: pf.length ? pf.map(p => p.n) : undefined, pfi: pf.length ? pf.map(p => p.id) : undefined,
    g: (m.tags || []).length ? m.tags.map(t => t.name) : undefined };
  const old = MOV.get(String(m.id)) || {};
  for (const x in info) if (info[x] === undefined || info[x] === null || info[x] === "") delete info[x];
  MOV.set(String(m.id), Object.assign(old, info));
};
const inLists = id => Object.values(db.lists).some(l => l.ids.includes(String(id)));
const st = id => db.items[id] || {};
function setState(id, patch) {
  id = String(id);
  const info = MOV.get(id) || {};
  const cur = Object.assign({ id }, db.items[id] || {}, info, patch, { at: Date.now() });
  if (cur.my && !Object.values(cur.my).some(v => v !== undefined && v !== "" && v !== 0)) delete cur.my;
  if (!cur.v && !cur.w && !cur.my && !inLists(id)) delete db.items[id]; else db.items[id] = cur;
  saveDb(); syncButtons(id); counts();
  if (!$("#home").hidden) renderList();
}
const WMSG = { to: ["Added to To watch", "Removed from To watch"], seen: ["Marked as watched", "Unmarked as watched"] };
function act(id, a) {
  const s = st(id);
  if (a === "up" || a === "down") {
    const v = a === "up" ? 1 : -1, nv = s.v === v ? 0 : v;
    setState(id, { v: nv }); toast(nv === 1 ? "Liked" : nv === -1 ? "Disliked" : "Rating removed");
  } else {
    const nw = s.w === a ? "" : a;
    setState(id, { w: nw }); toast(WMSG[a][nw ? 0 : 1]);
  }
}
function pressed(id, a) { const s = st(id); return a === "up" ? s.v === 1 : a === "down" ? s.v === -1 : s.w === a; }
function syncButtons(id) {
  $$(`[data-act][data-id="${CSS.escape(id)}"]`).forEach(b => b.setAttribute("aria-pressed", pressed(id, b.dataset.act)));
  $$(`.card[data-mid="${CSS.escape(id)}"] .flag`).forEach(f => f.remove());
  const w = st(id).w;
  if (w) $$(`.card[data-mid="${CSS.escape(id)}"] .poster`).forEach(p => p.insertAdjacentHTML("beforeend", flag(w)));
}
const FLAG = { seen: "Watched", to: "To watch" };
const flag = w => w ? `<span class="flag${w === "to" ? " onf" : ""}">${FLAG[w]}</span>` : "";
function counts() { $("#toCount").textContent = Object.values(db.items).filter(m => m.w === "to").length; }

/* ---------- cards ---------- */
const LABEL = { up: "Like", down: "Dislike", to: "To watch", seen: "Watched" };
function card(m, rmList) {
  remember(m);
  const id = String(m.id), i = MOV.get(id) || {}, k = i.k || kindOf(m), t = i.t || m.title || "";
  const p = i.p || "", d = i.d || "", btns = ["up", "down", "to", "seen"].map(a => `<button class="vb ${a}" data-act="${a}" data-id="${esc(id)}" aria-pressed="${pressed(id, a)}" aria-label="${LABEL[a]}" title="${LABEL[a]}">${ICON[a]}</button>`).join("");
  const sub = [d ? shortDate(d) : "", i.st].filter(Boolean).map(esc).join(" · ");
  return `<a class="card${k === "m" ? " mv" : ""}" href="${k === "m" ? "#movie/" : "#scene/"}${esc(id)}" data-mid="${esc(id)}"><div class="poster">${p ? `<img src="${esc(p)}" alt="" ${IMGA}>` : `<div class="noimg">${esc(t)}</div>`}${i.du ? `<span class="badge du">${ICON.clock}${dur(i.du)}</span>` : ""}${flag(st(id).w)}<div class="votes">${btns}</div>${rmList ? `<button class="rm" data-rm="${esc(id)}" data-list="${rmList}" aria-label="Remove from list" title="Remove from list">✕</button>` : ""}</div><h3>${esc(t)}</h3><span class="yr">${sub}</span>${(i.pf || []).length ? `<span class="pfn">${esc(i.pf.slice(0, 3).join(", "))}${i.pf.length > 3 ? ` +${i.pf.length - 3}` : ""}</span>` : ""}</a>`;
}
// performer card (portrait) and studio card (logo)
function pcard(p) {
  const id = p.parent?.id || p.id, n = p.parent?.name || p.name, img = pfImg(p.parent || p), x = (p.parent || p).extras || {};
  const age = ageFrom(x.birthday);
  return `<a class="card pf" href="#performer/${esc(id)}"><div class="poster">${img ? `<img src="${esc(img)}" alt="" ${IMGA}>` : `<div class="noimg">${esc(n)}</div>`}</div><h3>${esc(n)}</h3><span class="yr">${[age ? age + " years" : "", x.nationality || x.birthplace || ""].filter(Boolean).map(esc).join(" · ")}</span></a>`;
}
function scard(s) {
  const id = s.id ?? s.uuid, logo = s.logo || s.poster || s.favicon;
  return `<a class="card st" href="#studio/${esc(id)}"><div class="poster">${logo ? `<img src="${esc(logo)}" alt="" ${IMGA}>` : `<div class="noimg">${esc(s.name)}</div>`}</div><h3>${esc(s.name)}</h3><span class="yr">${esc(s.network && s.network.name !== s.name ? s.network.name : s.parent && s.parent.name !== s.name ? s.parent.name : "")}</span></a>`;
}
function ageFrom(b) { if (!b) return 0; const d = new Date(b); if (isNaN(d)) return 0; const n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a > 0 && a < 110 ? a : 0; }
const skeletons = n => Array.from({ length: n }, () => `<div><div class="skel"></div></div>`).join("");
const errBox = e => `<div class="empty">${e && (e.status === 401 || e.status === 403) ? "ThePornDB didn't accept your API token. Please try again later." : e && e.status === 429 ? "Too many requests to ThePornDB right now. Wait a minute and try again." : e && e.status === 404 ? "Not found on ThePornDB." : "Couldn't load. Check your internet connection and try again."}</div>`;

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (b) { e.preventDefault(); e.stopPropagation(); act(b.dataset.id, b.dataset.act); }
}, true);

/* ---------- tags ---------- */
// a hand-picked list for chips; ThePornDB has 2,600+ tags, so the tag box searches them live
const TAG_LIST = ["Amateur", "Anal", "Asian", "Blonde", "Blowjob", "Brunette", "Couples", "Creampie", "Cumshot", "Ebony", "Fetish", "Gangbang", "Hardcore", "Interracial", "Kissing", "Latina", "Lesbian", "Lingerie", "MILF", "Massage", "Masturbation", "Outdoors", "POV", "Petite", "Redhead", "Romantic", "Solo", "Squirting", "Stockings", "Threesome", "Toys", "Vintage"];
let TAGS = TAG_LIST.map(name => ({ id: null, name }));
const TAGID = store.get("uncuthoney.tagids.v1", {}); // name (lower case) -> id, saved so each tag is looked up once
async function tagId(name) {
  const k = String(name || "").trim().toLowerCase(); if (!k) return null;
  if (k in TAGID) return TAGID[k];
  try {
    const t = list(await tp("/tags", { q: name })).find(x => String(x.name || "").trim().toLowerCase() === k);
    TAGID[k] = t ? t.id : null; store.set("uncuthoney.tagids.v1", TAGID);
    return TAGID[k];
  } catch { return null; }
}
// ThePornDB filters tags as tags[<id>]=<name>; names it doesn't know fall back to text search
async function tagParams(names, p) {
  const obj = {}, miss = [];
  for (const n of names) { const id = await tagId(n); if (id != null) obj[id] = n; else if (n) miss.push(n); }
  if (Object.keys(obj).length) p.tags = obj;
  if (miss.length) p.q = [p.q, ...miss].filter(Boolean).join(" ");
  return p;
}
let tagTok = 0;
async function showTagChips() {
  const f = $("#tagFilter").value.trim(), tok = ++tagTok;
  let tags = TAGS;
  if (f.length >= 2) {
    try { tags = list(await tp("/tags", { q: f })).map(t => ({ id: t.id, name: String(t.name).trim() })); } catch { tags = TAGS.filter(t => t.name.toLowerCase().includes(f.toLowerCase())); }
    if (tok !== tagTok) return;
    tags.forEach(t => { TAGID[t.name.toLowerCase()] = t.id; });
  }
  $("#genreChips").innerHTML = tags.slice(0, 80).map(t => `<button class="chip" data-tag="${esc(t.name)}">${esc(t.name)}</button>`).join("") || `<p class="mut">No tag found.</p>`;
  $("#tagList").innerHTML = tags.slice(0, 80).map(t => `<option value="${esc(t.name)}">`).join("");
}
let tfT; $("#tagFilter").oninput = () => { clearTimeout(tfT); tfT = setTimeout(showTagChips, 350); };
let ftT; $("#fTag").oninput = () => { clearTimeout(ftT); const v = $("#fTag").value.trim(); if (v.length >= 2) ftT = setTimeout(async () => { try { const t = list(await tp("/tags", { q: v })); $("#tagList").innerHTML = t.slice(0, 40).map(x => `<option value="${esc(String(x.name).trim())}">`).join(""); } catch {} }, 300); };
$("#genreChips").onclick = e => { const b = e.target.closest("[data-tag]"); if (b) { $("#fTag").value = b.dataset.tag; $("#q").value = ""; browse(true); $("#browse").scrollIntoView(); } };

/* ---------- hero ---------- */
let heroTimer, heroScenes = [];
async function loadHero() {
  const rail = $("#heroRail");
  try {
    // ThePornDB has no "trending" list: new releases from the last 3 weeks, best rated first
    const d = await tp("/scenes", { orderBy: "recently_released", date: todayStr(), date_operation: "<=", per_page: 24 });
    const recent = list(d).filter(m => (m.date || "") >= daysAgo(21));
    heroScenes = recent.length >= 8 ? recent : list(d);
    const pick = heroScenes.filter(m => sceneImg(m, "large")).sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 8);
    pick.forEach(remember);
    rail.innerHTML = pick.map((m, i) => { const pf = pfList(m); return `<a class="slide" href="#scene/${esc(m.id)}"><img src="${esc(sceneImg(m, "large"))}" alt="" ${i ? 'loading="lazy"' : ""}><div class="in solo"><div><div class="rank">#${i + 1} trending now</div><h1>${esc(m.title)}</h1><div class="facts">${[m.date ? shortDate(m.date) : "", dur(m.duration), m.site?.name].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}</div>${pf.length ? `<div class="hpf">${pf.slice(0, 4).map(p => `<span>${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : ""}${esc(p.n)}</span>`).join("")}</div>` : ""}</div></div></a>`; }).join("") || `<div class="slide"><div class="in solo"><div><h1>UncutHoney</h1><p>No new scenes found.</p></div></div></div>`;
    if (ptab === "performers" && !letter) showPeople(true);
  } catch (e) { rail.innerHTML = `<div class="slide"><div class="in solo"><div><h1>UncutHoney</h1><p>${e.status === 401 || e.status === 403 ? "Couldn't load scenes right now. Please try again later." : "Couldn't load trending scenes."}</p></div></div></div>`; }
  const step = d => { const w = rail.clientWidth, i = Math.round(rail.scrollLeft / w), n = rail.children.length; rail.scrollTo({ left: ((i + d + n) % n) * w, behavior: "smooth" }); };
  $("#heroPrev").onclick = () => step(-1);
  $("#heroNext").onclick = () => step(1);
  rail.onkeydown = e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
  clearInterval(heroTimer);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let paused = false;
    $(".hero").onmouseenter = () => paused = true; $(".hero").onmouseleave = () => paused = false;
    heroTimer = setInterval(() => { if (!paused && !$("#home").hidden && document.visibilityState === "visible") step(1); }, 8000);
  }
}

/* ---------- discover ---------- */
let spinSrc = "pop";
/* fake slot-machine spin: flicks through posters already on the page, slowing down, then lands on the pick */
function spinReel(box) {
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const srcs = [...new Set([...document.querySelectorAll("#grid .poster img, .row .poster img, .card .poster img")]
    .map(i => i.currentSrc || i.src).filter(s => s && !s.startsWith("data:")))].sort(() => Math.random() - .5).slice(0, 16);
  if (srcs.length < 4) return Promise.resolve();
  srcs.forEach(s => { new Image().src = s; });
  box.classList.remove("landed"); box.classList.add("spinning");
  box.innerHTML = `<div class="spinreel"><div class="poster"><img alt=""></div></div><div><p class="small" style="margin:0">Spinning…</p><h3 class="reel-t">?</h3><div class="reel-bar"><i></i></div></div>`;
  const img = box.querySelector(".spinreel img"), fr = img.parentElement, t = box.querySelector(".reel-t");
  return (async () => {
    let d = 55;
    for (let i = 0; i < srcs.length; i++) {
      img.src = srcs[i]; fr.classList.remove("tick"); void fr.offsetWidth; fr.classList.add("tick");
      t.textContent = "?".repeat(1 + (i % 3));
      await new Promise(r => setTimeout(r, d)); d = Math.min(d * 1.17, 340);
    }
    box.classList.remove("spinning"); box.classList.add("landed");
  })();
}
async function spin() {
  window.honeyTrack?.("spin");
  const box = $("#spin"), src = isPro() ? spinSrc : "pop", lk = isPro() ? "" : " (Pro)";
  const reel = spinReel(box);
  const sel = `<label class="spinsrc">Pick from <select id="spinSrc"><option value="pop" ${src === "pop" ? "selected" : ""}>All scenes</option><option value="to" ${src === "to" ? "selected" : ""}>My To-watch list${lk}</option><option value="perf" ${src === "perf" ? "selected" : ""}>Performers I follow${lk}</option><option value="studio" ${src === "studio" ? "selected" : ""}>Studios I follow${lk}</option><option value="short" ${src === "short" ? "selected" : ""}>Quick ones, under 20 minutes${lk}</option></select></label>`;
  try {
    let m;
    if (src === "to") {
      const pool = Object.values(db.items).filter(x => x.w === "to");
      if (!pool.length) throw { msg: "Your To-watch list is empty. Add scenes with the bookmark button first." };
      m = pool[rnd(pool.length)];
    } else {
      let d;
      if (src === "perf" || src === "studio") {
        const fol = Object.entries(db.people).filter(([c]) => c.startsWith(src === "perf" ? "p:" : "s:"));
        if (!fol.length) throw { msg: src === "perf" ? "Follow some performers first (Follow button on their page)." : "Follow some studios first (Follow button on their page)." };
        const [code, x] = fol[rnd(fol.length)], q = src === "perf" ? (x.nid ? { performer_id: x.nid } : null) : { site_id: code.slice(2) };
        const path = q ? "/scenes" : `/performers/${code.slice(2)}/scenes`, base2 = Object.assign({ per_page: 24, date: todayStr(), date_operation: "<=" }, q || {});
        d = await tp(path, Object.assign({ page: 1 }, base2));
        if (lastPage(d) > 1) d = await tp(path, Object.assign({ page: 1 + rnd(Math.min(lastPage(d), 10)) }, base2));
      } else {
        const p = { orderBy: "recently_released", date: todayStr(), date_operation: "<=", per_page: 24, page: 1 + rnd(src === "short" ? 10 : 60) };
        d = await tp("/scenes", p);
        if (!list(d).length && p.page > 1) { p.page = 1; d = await tp("/scenes", p); }
      }
      let pool = list(d).filter(x => sceneImg(x));
      if (src === "short") pool = pool.filter(x => x.duration > 0 && x.duration < 1200);
      if (!pool.length) throw { msg: "Nothing found. Spin again." };
      m = pool[rnd(pool.length)];
    }
    remember(m);
    const i = MOV.get(String(m.id)) || m;
    await reel;
    box.innerHTML = `<a class="card${i.k === "m" ? " mv" : ""}" href="${hrefOf(i)}" data-mid="${esc(m.id)}"><div class="poster">${i.p ? `<img src="${esc(i.p)}" alt="">` : `<div class="noimg">${esc(i.t)}</div>`}</div></a><div><p class="small" style="margin:0">Your pick</p><h3>${esc(i.t)}</h3><span class="mut">${[i.d ? shortDate(i.d) : "", i.st, dur(i.du)].filter(Boolean).map(esc).join(" · ")}</span>${(i.pf || []).length ? `<p class="small">With ${esc(i.pf.slice(0, 4).join(", "))}</p>` : ""}<div class="acts"><button class="btn" id="spinAgain">Spin again</button><a class="btn ghost" href="${hrefOf(i)}">Open page</a><button class="btn ghost" data-act="to" data-id="${esc(m.id)}" aria-pressed="${pressed(String(m.id), "to")}">${ICON.to}To watch</button></div>${sel}</div>`;
  } catch (e) { await reel; box.innerHTML = `<div class="spin-empty">${e && e.msg ? `<p class="mut">${esc(e.msg)}</p>` : errBox(e)}${sel}<div class="acts"><button class="btn" id="spinAgain">Spin again</button></div></div>`; }
  const sl = $("#spinSrc"); if (sl) sl.onchange = () => { if (sl.value !== "pop" && !isPro()) { sl.value = "pop"; return openPro("Smart spin is part of UncutHoney Pro."); } spinSrc = sl.value; spin(); };
  const ag = $("#spinAgain"); if (ag) ag.onclick = spin;
}
const MOODS = [
  { n: "Romantic", t: ["Romantic"] },
  { n: "Real couples", t: ["Couples"] },
  { n: "Amateur", t: ["Amateur"] },
  { n: "POV", t: ["POV"] },
  { n: "Girl/girl", t: ["Lesbian"] },
  { n: "Massage", t: ["Massage"] },
  { n: "Solo", t: ["Solo"] },
  { n: "Feature movies", movies: true },
  { n: "Vintage", p: { date: "1999-12-31", date_operation: "<=" } }
];
let mood = 0;
async function loadMood() {
  $("#moods").innerHTML = MOODS.map((m, i) => `<button class="chip" data-mood="${i}" aria-pressed="${i === mood}">${m.n}</button>`).join("");
  const row = $("#moodRow"), M = MOODS[mood]; row.innerHTML = skeletons(6);
  try {
    const p = Object.assign({ orderBy: "recently_released", date: todayStr(), date_operation: "<=", per_page: 24, page: 1 + rnd(3) }, M.p || {});
    if (M.t) await tagParams(M.t, p);
    const d = await tp(M.movies ? "/movies" : "/scenes", p);
    row.innerHTML = list(d).sort(() => Math.random() - .5).slice(0, 12).map(m => card(m)).join("") || `<div class="empty">Nothing here right now.</div>`;
  } catch (e) { row.innerHTML = errBox(e); }
}
$("#moods").onclick = e => { const b = e.target.closest("[data-mood]"); if (b) { mood = +b.dataset.mood; loadMood(); } };

/* ---------- browse ---------- */
const fDecade = $("#fDecade"), fYear = $("#fYear");
for (let d = Math.floor(THIS_YEAR / 10) * 10; d >= 1970; d -= 10) fDecade.insertAdjacentHTML("beforeend", `<option value="${d}">${d}s</option>`);
fDecade.onchange = () => {
  const d = +fDecade.value;
  $("#yearWrap").hidden = !d;
  if (d) {
    let o = `<option value="">All of the ${d}s</option>`;
    for (let y = Math.min(d + 9, THIS_YEAR); y >= d; y--) o += `<option value="${y}">${y}</option>`;
    fYear.innerHTML = o;
  } else fYear.innerHTML = "";
  browse(true);
};
["#fType", "#fYear", "#fSort"].forEach(s => $(s).onchange = () => browse(true));
$("#fTag").onchange = () => browse(true);
let stT; $("#fStudio").oninput = () => { clearTimeout(stT); stT = setTimeout(() => browse(true), 500); };

let bPage = 1, bBusy = false, bAgain = false;
const filters = () => ({ q: $("#q").value.trim(), type: $("#fType").value, tag: $("#fTag").value.trim(), studio: $("#fStudio").value.trim(), d: fDecade.value, y: fYear.value, s: $("#fSort").value });
async function browse(reset) {
  if (bBusy) { if (reset) bAgain = true; return; }
  bBusy = true;
  const f = filters(), grid = $("#grid"), more = $("#loadMore");
  grid.classList.toggle("tall", f.type === "movies");
  if (reset) { bPage = 1; grid.style.minHeight = grid.offsetHeight + "px"; grid.innerHTML = skeletons(12); searchPeople(f.q); }
  try {
    const p = { page: bPage, per_page: 24, orderBy: f.s || (f.q ? "most_relevant" : "recently_released"), site: f.studio };
    if (f.q) p.q = f.q;
    if (f.tag) await tagParams([f.tag], p);
    let lo = "", hi = "";
    if (f.y) p.year = f.y;
    else if (f.d) {
      lo = `${f.d}-01-01`; hi = `${+f.d + 9}-12-31`;
      // one date limit per request: the other end is cut on screen
      if (p.orderBy === "former_released") { p.date = lo; p.date_operation = ">="; } else { p.date = hi; p.date_operation = "<="; }
    }
    if (!p.year && !p.date && p.orderBy === "recently_released") { p.date = todayStr(); p.date_operation = "<="; } // skip future-dated entries
    await applyAdv(p);
    const d = await tp("/" + f.type, p);
    let items = list(d);
    const inRange = items.filter(m => !lo || ((m.date || "") >= lo && (m.date || "") <= hi + "z"));
    const rows = advClient(inRange);
    const what = f.type === "movies" ? "movies" : "scenes";
    if (f.q) { $("#browseTitle").textContent = "Search results"; $("#count").innerHTML = `<span>${fmtNum(total(d))}</span> ${what} for “${esc(f.q)}”${rows.length < items.length ? " (filters applied)" : ""}`; }
    else {
      const when = f.y || (f.d ? f.d + "s" : "");
      $("#browseTitle").textContent = `${f.tag ? f.tag + " " : ""}${f.tag ? what : "All " + what}${f.studio ? " from " + f.studio : ""}${when ? " · " + when : ""}`;
      $("#count").innerHTML = lo ? `${what[0].toUpperCase() + what.slice(1)} from the ${esc(f.d)}s` : `<span>${fmtNum(total(d))}</span> ${what} found`;
    }
    const html = rows.map((m, i) => card(m) + ((i + 1) % 12 === 0 ? `<div class="adtile" data-ad="grid"></div>` : "")).join("");
    if (reset) grid.innerHTML = html || `<div class="empty">Nothing matches. Try other filters.</div>`;
    else grid.insertAdjacentHTML("beforeend", html);
    const ranOut = lo && items.length && !inRange.length;
    more.hidden = bPage >= lastPage(d) || !items.length || ranOut || bPage >= 300;
    fillAds();
  } catch (e) { if (reset) grid.innerHTML = errBox(e); }
  grid.style.minHeight = "";
  bBusy = false;
  if (bAgain) { bAgain = false; browse(true); }
}
$("#loadMore").onclick = () => { bPage++; browse(false); };
// searching also shows matching performers and studios
let spTok = 0;
async function searchPeople(q) {
  const box = $("#searchPeople"), tok = ++spTok;
  if (!q || q.length < 2) { box.innerHTML = ""; return; }
  const [pf, si] = await Promise.all([soft(tp("/performers", { q, per_page: 12 })), soft(tp("/sites", { q, per_page: 8 }))]);
  if (tok !== spTok) return;
  const a = list(pf), b = list(si);
  box.innerHTML = (a.length ? `<h3 class="subh">Performers</h3><div class="row">${a.map(pcard).join("")}</div>` : "") + (b.length ? `<h3 class="subh">Studios</h3><div class="row">${b.map(scard).join("")}</div>` : "") + (a.length || b.length ? `<h3 class="subh">Scenes</h3>` : "");
}
let qT, qScrolled = false;
$("#q").oninput = () => {
  clearTimeout(qT);
  if (!qScrolled && $("#q").value.trim()) {
    qScrolled = true;
    if (!$("#moviePage").hidden) go("browse");
    else { const r = $("#browse").getBoundingClientRect(); if (r.top > innerHeight * .6 || r.bottom < 0) $("#browse").scrollIntoView({ behavior: "smooth" }); }
  }
  if (!$("#q").value.trim()) qScrolled = false;
  qT = setTimeout(() => browse(true), 450);
};
$("#searchForm").onsubmit = e => { e.preventDefault(); clearTimeout(qT); go("browse"); browse(true); };

/* ---------- performers & studios (home) ---------- */
let ptab = "performers", letter = "", pPage = 1;
$("#letters").innerHTML = `<button class="chip sm" data-letter="" aria-pressed="true">New</button>` + "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l => `<button class="chip sm" data-letter="${l}" aria-pressed="false">${l}</button>`).join("");
$("#letters").onclick = e => { const b = e.target.closest("[data-letter]"); if (!b) return; letter = b.dataset.letter; $$("[data-letter]").forEach(x => x.setAttribute("aria-pressed", x === b)); showPeople(true); };
$("#peopleTabs").onclick = e => { const b = e.target.closest("[data-ptab]"); if (!b) return; ptab = b.dataset.ptab; $$("[data-ptab]").forEach(x => x.setAttribute("aria-pressed", x === b)); showPeople(true); };
$("#peopleMore").onclick = () => { pPage++; showPeople(false); };
async function showPeople(reset) {
  const grid = $("#peopleGrid"), more = $("#peopleMore"), note = $("#peopleNote");
  grid.classList.toggle("tall", ptab === "performers");
  if (reset) pPage = 1;
  if (!letter) { // from this week's new scenes, no extra requests
    const seen = new Map();
    heroScenes.forEach(m => ptab === "performers" ? (m.performers || []).forEach(p => { const id = p.parent?.id || p.id; if (id && !seen.has(id)) seen.set(id, p); }) : m.site && !seen.has(m.site.id) && seen.set(m.site.id, m.site));
    note.textContent = ptab === "performers" ? "In this week's new scenes. Pick a letter to see everyone." : "With new scenes this week. Pick a letter to see all studios.";
    grid.innerHTML = [...seen.values()].slice(0, 36).map(ptab === "performers" ? pcard : scard).join("") || `<div class="empty">Pick a letter.</div>`;
    more.hidden = true; return;
  }
  note.textContent = "";
  if (reset) grid.innerHTML = skeletons(12);
  try {
    const d = ptab === "performers" ? await tp("/performers", { letter, orderBy: "asc_name", page: pPage, per_page: 24 }) : await tp("/sites", { letter, page: pPage, per_page: 24 });
    const html = list(d).map(ptab === "performers" ? pcard : scard).join("");
    if (reset) grid.innerHTML = html || `<div class="empty">Nobody here.</div>`; else grid.insertAdjacentHTML("beforeend", html);
    more.hidden = pPage >= lastPage(d);
  } catch (e) { if (reset) grid.innerHTML = errBox(e); }
}

/* ---------- my lists ---------- */
let tab = "to";
const BASE_TABS = [["to", "To watch"], ["seen", "Watched"], ["up", "Liked"], ["down", "Disliked"]];
const SPECIAL = { diary: ["Diary", "cal", () => diaryHTML()], people: ["Following", "user", () => peopleHTML()], stats: ["My stats", "stats", () => statsHTML()], wrapped: ["Wrapped", "gift", () => wrappedHTML()] };
function renderTabs() {
  const all = Object.values(db.items);
  const n = { to: 0, seen: 0, up: all.filter(m => m.v === 1).length, down: all.filter(m => m.v === -1).length };
  all.forEach(m => { if (m.w in n) n[m.w]++; });
  const lock = isPro() ? "" : `<span class="protag">${ICON.lock}PRO</span>`;
  $("#tabs").innerHTML = BASE_TABS.map(([k, l]) => `<button class="chip" data-tab="${k}" aria-pressed="${tab === k}">${ICON[k]}${l} <b>${n[k]}</b></button>`).join("")
    + Object.entries(db.lists).sort((x, y) => x[1].at - y[1].at).map(([k, l]) => `<button class="chip" data-tab="L:${k}" aria-pressed="${tab === "L:" + k}">${ICON.list}${esc(l.name)} <b>${l.ids.length}</b></button>`).join("")
    + `<button class="chip ghostchip" data-newlist>+ New list ${lock}</button>`
    + `<span class="tabsep"></span>` + Object.entries(SPECIAL).map(([k, [l, ic]]) => `<button class="chip" data-tab="${k}" aria-pressed="${tab === k}">${ICON[ic]}${l} ${lock}</button>`).join("");
}
$("#tabs").onclick = e => {
  if (e.target.closest("[data-newlist]")) { if (!isPro()) return openPro("Custom lists are part of UncutHoney Pro."); return openListModal(null); }
  const b = e.target.closest("[data-tab]"); if (!b) return;
  if (SPECIAL[b.dataset.tab] && !isPro()) return openPro(`${SPECIAL[b.dataset.tab][0]} is part of UncutHoney Pro.`);
  tab = b.dataset.tab; renderList();
};
function renderList() {
  if (tab.startsWith("L:") && !db.lists[tab.slice(2)]) tab = "to";
  if ((SPECIAL[tab] || tab.startsWith("L:")) && !isPro()) tab = "to";
  renderTabs(); counts();
  const grid = $("#listGrid"), sb = $("#statsBox"), tools = $("#listTools");
  tools.innerHTML = ""; sb.hidden = !SPECIAL[tab]; grid.hidden = !!SPECIAL[tab];
  if (SPECIAL[tab]) { sb.innerHTML = SPECIAL[tab][2](); if (tab === "wrapped") wireWrapped(); return; }
  const lock = isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`;
  let all, empty, rm = null, name;
  if (tab.startsWith("L:")) {
    const L = db.lists[tab.slice(2)]; rm = tab.slice(2); name = L.name;
    all = L.ids.map(id => db.items[id]).filter(Boolean);
    empty = "This list is empty. Open any scene and press “Add to list”.";
    tools.innerHTML = `<div class="ltools"><span class="mut">${all.length} items</span><button class="btn ghost" id="shareList">${ICON.share}Share list</button><button class="btn ghost" id="renameList">Rename</button><button class="btn ghost danger" id="delList">Delete list</button></div>`;
    $("#renameList").onclick = () => openListModal(null, rm);
    $("#delList").onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { const ids = L.ids; delete db.lists[rm]; ids.forEach(id => setState(id, {})); saveDb(); tab = "to"; renderList(); toast("List deleted"); } else { b.dataset.sure = 1; b.textContent = "Click again to delete"; } };
  } else {
    name = BASE_TABS.find(t => t[0] === tab)[1];
    all = Object.values(db.items).filter(m => tab === "up" ? m.v === 1 : tab === "down" ? m.v === -1 : m.w === tab).sort((a, b) => b.at - a.at);
    empty = { to: "Nothing to watch yet. Press the bookmark on any scene to add it here.", seen: "Nothing watched yet. Press the eye on a scene to mark it.", up: "No liked scenes yet.", down: "No disliked scenes yet." }[tab];
    const mins = tab === "to" && all.length ? Math.round(all.reduce((a, m) => a + (m.du || 0), 0) / 60) : 0;
    tools.innerHTML = all.length ? `<div class="ltools"><span class="mut">${all.length} items${mins ? ` · about ${mins >= 120 ? fmtNum(Math.round(mins / 60)) + " hours" : mins + " minutes"} to watch` : ""}</span><button class="btn ghost" id="shareList">${ICON.share}Share list${lock}</button></div>` : "";
  }
  const sh = $("#shareList"); if (sh) sh.onclick = () => shareListLink(name, all.map(m => m.id));
  grid.innerHTML = all.length ? all.map(m => card(m, rm)).join("") : `<div class="empty">${empty}</div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-rm]"); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const L = db.lists[b.dataset.list]; if (!L) return;
  L.ids = L.ids.filter(x => x !== b.dataset.rm); saveDb(); setState(b.dataset.rm, {}); toast(`Removed from ${L.name}`);
}, true);

/* custom lists modal (Pro) */
let lmItem = null;
function openListModal(itemId, renameId) {
  lmItem = itemId ? String(itemId) : null;
  const box = $("#listBox"), lists = Object.entries(db.lists).sort((x, y) => x[1].at - y[1].at);
  if (renameId) {
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Rename list</h2><form id="lmForm" class="lmform"><input id="lmName" maxlength="40" required value="${esc(db.lists[renameId].name)}" aria-label="List name"><button class="btn">Save</button></form>`;
    $("#lmForm").onsubmit = e => { e.preventDefault(); db.lists[renameId].name = $("#lmName").value.trim() || db.lists[renameId].name; saveDb(); $("#listModal").hidden = true; renderList(); };
  } else {
    const info = lmItem ? (MOV.get(lmItem) || db.items[lmItem] || {}) : null;
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">${lmItem ? "Add “" + esc(info.t || "scene") + "” to a list" : "New list"}</h2>
      ${lmItem ? (lists.length ? `<div class="lmlist">${lists.map(([k, l]) => `<label class="lmrow"><input type="checkbox" data-lk="${k}" ${l.ids.includes(lmItem) ? "checked" : ""}><span>${esc(l.name)}</span><small>${l.ids.length}</small></label>`).join("")}</div>` : `<p class="mut">You have no lists yet. Make your first one:</p>`) : ""}
      <form id="lmForm" class="lmform"><input id="lmName" maxlength="40" required placeholder="List name, e.g. Best of 2026" aria-label="New list name"><button class="btn">${lmItem ? "Create and add" : "Create list"}</button></form>`;
    $$("[data-lk]", box).forEach(c => c.onchange = () => {
      const L = db.lists[c.dataset.lk];
      L.ids = c.checked ? [...new Set([...L.ids, lmItem])] : L.ids.filter(x => x !== lmItem);
      saveDb(); setState(lmItem, {}); toast(c.checked ? `Added to ${L.name}` : `Removed from ${L.name}`);
    });
    $("#lmForm").onsubmit = e => {
      e.preventDefault();
      const name = $("#lmName").value.trim(); if (!name) return;
      const k = "l" + Date.now().toString(36);
      db.lists[k] = { name, ids: lmItem ? [lmItem] : [], at: Date.now() };
      saveDb();
      if (lmItem) { setState(lmItem, {}); toast(`Added to ${name}`); openListModal(lmItem); }
      else { $("#listModal").hidden = true; tab = "L:" + k; renderList(); toast("List created"); }
    };
  }
  $("#listModal").hidden = false; setTimeout(() => $("#lmName")?.focus(), 30);
}

/* stats (Pro) */
const countBy = (arr, f) => { const c = {}; arr.forEach(m => [].concat(f(m) || []).forEach(k => { if (k) c[k] = (c[k] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
const bars = rows => { const max = Math.max(1, ...rows.map(r => r[1])); return rows.length ? rows.map(([k, v]) => `<div class="sbar"><span>${esc(k)}</span><div class="track"><i style="width:${v / max * 100}%"></i></div><b>${v}</b></div>`).join("") : `<p class="mut">Mark scenes as watched or liked to see this.</p>`; };
const hm = s => { const h = Math.floor(s / 3600), m = Math.round(s % 3600 / 60); return h ? `${fmtNum(h)}<small>h</small> ${m}<small>m</small>` : `${m}<small>m</small>`; };
function statsHTML() {
  const all = Object.values(db.items), seen = all.filter(m => m.w === "seen"), liked = all.filter(m => m.v === 1), mine = all.filter(m => m.w === "seen" || m.v === 1);
  const secs = seen.reduce((a, m) => a + (m.du || 0) * (1 + (m.my?.rew || 0)), 0);
  const ratings = all.filter(m => m.my?.rating).map(m => m.my.rating), favT = countBy(liked, m => m.g)[0];
  const backlog = all.filter(m => m.w === "to");
  return `<div class="stats">
    <div class="kpis">
      <div class="kpi"><b>${seen.length}</b><span>scenes and movies watched</span></div>
      <div class="kpi"><b>${hm(secs)}</b><span>time watched (with rewatches)</span></div>
      <div class="kpi"><b>${backlog.length}</b><span>on your To-watch list</span></div>
      <div class="kpi"><b>${ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "–"}</b><span>your average rating</span></div>
      <div class="kpi"><b>${liked.length}<small> / ${all.filter(m => m.v === -1).length}</small></b><span>liked / disliked</span></div>
      <div class="kpi"><b class="sm">${favT ? esc(favT[0]) : "–"}</b><span>tag you like most</span></div>
      <div class="kpi"><b>${Object.keys(db.people).length}</b><span>performers and studios you follow</span></div>
      <div class="kpi"><b>${Object.keys(db.lists).length}</b><span>lists of your own</span></div>
    </div>
    <div class="two"><div><h3>Top performers</h3>${bars(countBy(mine, m => m.pf).slice(0, 8))}</div><div><h3>Top studios</h3>${bars(countBy(mine, m => m.st).slice(0, 8))}</div></div>
    <div class="two"><div><h3>Top tags</h3>${bars(countBy(mine, m => m.g).slice(0, 8))}</div><div><h3>By release decade</h3>${bars(countBy(mine, m => m.d ? m.d.slice(0, 3) + "0s" : "").slice(0, 8))}</div></div>
    <p class="small">Counts use what you watched or liked. Performers and tags are saved when a scene's page or card was shown.</p>
  </div>`;
}
$("#csvBtn").onclick = () => exportCSV();
$("#csvLbl").onclick = e => { if (!isPro()) { e.preventDefault(); openPro("Importing is part of UncutHoney Pro."); } };
$("#csvFile").onchange = e => { const f = e.target.files[0]; if (f) importCSV(f); e.target.value = ""; };
$("#exportBtn").onclick = () => download(new Blob([JSON.stringify(db, null, 2)], { type: "application/json" }), `uncuthoney-lists-${todayStr()}.json`);
$("#importFile").onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (!data.items) throw 0;
    Object.assign(db.items, data.items);
    for (const [k, l] of Object.entries(data.lists || {})) db.lists[k] = db.lists[k] ? { ...db.lists[k], ids: [...new Set([...db.lists[k].ids, ...l.ids])] } : l;
    Object.assign(db.people, data.people || {});
    saveDb(); counts(); renderList(); toast("Lists imported");
  } catch { toast("That file isn't an UncutHoney backup"); }
  e.target.value = "";
};

/* ---------- scene / movie page ---------- */
let curPage = null; // what is open right now
async function showScene(id, k) {
  const pg = $("#moviePage"), path = k === "m" ? "/movies/" : "/scenes/";
  pg.innerHTML = `<div class="mhero${k === "m" ? " tallp" : ""}"><div class="in"><div class="skel"></div><div><h1>Loading…</h1></div></div></div>`;
  window.scrollTo(0, 0);
  // everything starts at once; the page shows as soon as the main info arrives, the rest fills in
  const sim = soft(tp(path + id + "/similar"));
  let m;
  try { m = (await tp(path + id)).data; if (!m) throw { status: 404 }; }
  catch (e) { pg.innerHTML = `<div class="sec">${errBox(e)}<p><a class="btn" href="#">Back to UncutHoney</a></p></div>`; return; }
  m.k = k = kindOf(m) === "m" || k === "m" ? "m" : "s";
  curPage = m; remember(m);
  if (db.items[m.id]) { Object.assign(db.items[m.id], MOV.get(String(m.id))); saveDb(); }
  document.title = `${m.title}${m.date ? ` (${year(m.date)})` : ""} · UncutHoney`;
  const pf = pfList(m), tags = m.tags || [], site = m.site, desc = stripHtml(m.description);
  const bd = sceneImg(m, "full") || sceneImg(m, "large"), cover = k === "m" ? coverImg(m) : sceneImg(m, "large");
  const voteBtns = ["up", "down", "to", "seen"].map(a => `<button class="btn ghost ${a}" data-act="${a}" data-id="${esc(m.id)}" aria-pressed="${pressed(String(m.id), a)}">${ICON[a]}${LABEL[a]}</button>`).join("");
  const studioLink = s => s ? `<a href="#studio/${esc(s.id)}">${esc(s.name)}</a>` : "";
  pg.innerHTML = `
  <section class="mhero${k === "m" ? " tallp" : ""}">${bd ? `<img class="bd" src="${esc(bd)}" alt="">` : ""}
    <div class="in">
      <div class="poster">${cover ? `<img src="${esc(cover)}" alt="${esc(m.title)}">` : `<div class="noimg">${esc(m.title)}</div>`}</div>
      <div>
        <a class="back" href="#">‹ Back</a>
        <h1>${esc(m.title)}</h1>
        <div class="facts">${[k === "m" ? "Movie" : "", m.date ? longDate(m.date) : "", dur(m.duration)].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}${site ? `<span>${studioLink(site)}${site.network && site.network.id !== site.id ? ` <small class="mut">(${studioLink(site.network)})</small>` : ""}</span>` : ""}</div>
        ${pf.length ? `<div class="hpf">${pf.slice(0, 8).map(p => `<a href="#performer/${esc(p.id)}">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : ""}${esc(p.n)}</a>`).join("")}</div>` : ""}
        <div class="tags">${tags.slice(0, 10).map(t => `<a class="tag" href="#" data-tag-go="${esc(t.name)}">${esc(t.name)}</a>`).join("")}${tags.length > 10 ? `<span class="tag soft">+${tags.length - 10}</span>` : ""}</div>
        <div class="overview" id="ovw"><p>${esc(desc ? (desc.length > 500 ? desc.slice(0, 500).replace(/\s+\S*$/, "") + "…" : desc) : "No description yet.")}</p>${desc.length > 500 ? `<button class="linkbtn" id="ovMore">Read more</button>` : ""}</div>
        <div class="myvote">${voteBtns}<button class="btn ghost" id="addList">${ICON.list}Add to list${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button><button class="btn" id="shareBtn">${ICON.share}Share</button></div>
      </div>
    </div>
  </section>

  <section class="sec" id="myDiary"></section>

  <section class="sec two">
    <div><h2>Trailer</h2>${trailerHTML(m, cover)}</div>
    <div class="watch"><h2>Watch it</h2>${watchHTML(m)}</div>
  </section>

  <div class="sec"><div class="adband" data-ad="movie"></div></div>

  ${pf.length ? `<section class="sec"><h2>Performers</h2><div class="cast">${pf.map(p => `<a class="person" href="#performer/${esc(p.id)}"><div class="ph">${p.img ? `<img src="${esc(p.img)}" alt="" ${IMGA}>` : `<span class="initial">${esc(p.n[0])}</span>`}</div><div class="t"><b>${esc(p.n)}</b></div></a>`).join("")}</div></section>` : ""}

  ${galleryHTML(m)}
  ${markersHTML(m)}
  ${relHTML(m)}

  <section class="sec" id="recsSec" hidden><h2>More like this</h2><div class="row" id="recsRow"></div></section>

  ${details(m)}
  <div class="pad"></div>`;

  $("#shareBtn").onclick = () => share(m.title, location.href);
  $("#addList").onclick = () => isPro() ? openListModal(m.id) : openPro("Custom lists are part of UncutHoney Pro.");
  const om = $("#ovMore"); if (om) om.onclick = () => { $("#ovw").innerHTML = desc.split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join(""); };
  const gal = $("#gallery"); if (gal) { const pics = $$("[data-shot]", gal).map(b => b.dataset.src); gal.onclick = e => { const b = e.target.closest("[data-shot]"); if (b) openLightbox(pics, +b.dataset.shot); }; }
  fillAds(); renderDiaryBox(m);
  loadRecs(m, sim);
}
function trailerHTML(m, cover) {
  if (m.trailer && /\.(mp4|webm|m4v|mov)(\?|$)/i.test(m.trailer)) return `<div class="trailer" id="trailer"><video src="${esc(m.trailer)}" ${cover ? `poster="${esc(cover)}"` : ""} controls playsinline preload="none"></video></div>`;
  const u = m.trailer || m.url || m.site?.url;
  return `<div class="trailer" id="trailer">${u ? `<a class="ytsearch" href="${esc(u)}" target="_blank" rel="noopener nofollow">${cover ? `<img src="${esc(cover)}" alt="">` : ""}<span>▶</span><b>${m.trailer ? "Watch the trailer" : "Watch the preview on " + esc(m.site?.name || "the studio site")}</b></a>` : `<div class="empty">No trailer for this one.</div>`}</div>`;
}
function watchHTML(m) {
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  const btn = (u, label, color) => `<a class="prov" href="${esc(u)}" target="_blank" rel="noopener nofollow"><span class="sico" style="--sc:${color}">${esc(label[0])}</span>${esc(label)}</a>`;
  const out = [];
  if (m.url) out.push(btn(m.url, `Watch on ${m.site?.name || host(m.url)}`, "#b8860b"));
  if (m.site?.url && host(m.site.url) !== host(m.url || "")) out.push(btn(m.site.url, `${m.site.name} site`, "#333"));
  if (m.site?.network?.url && m.site.network.url !== m.site.url) out.push(btn(m.site.network.url, `${m.site.network.name} network`, "#333"));
  const links = Object.entries(m.links || {}).filter(([, u]) => u && /^https?:/.test(u));
  return `${out.length ? `<h3>Official</h3><div class="provs">${out.join("")}</div>` : `<div class="empty">No official link listed yet.</div>`}
    ${links.length ? `<h3>Elsewhere</h3><div class="provs">${links.map(([k2, u]) => btn(u, k2, "#2a2a2a")).join("")}</div>` : ""}
    <p class="small">Links open the official studio sites. Support the studios and performers: watch legally.</p>`;
}
function galleryHTML(m) {
  const pics = [...new Set([m.image, m.back_image, m.poster, m.background?.full, m.background_back?.full, ...(m.posters?.full ? [m.posters.full] : [])].filter(Boolean))];
  if (pics.length < 2) return "";
  return `<section class="sec"><h2>${m.k === "m" ? "Covers & pictures" : "Pictures"}</h2><div class="shots" id="gallery">${pics.map((s, i) => `<button class="shot${m.k === "m" ? " tall" : ""}" data-shot="${i}" data-src="${esc(s)}" aria-label="Open picture ${i + 1}"><img src="${esc(s)}" alt="" ${IMGA}></button>`).join("")}</div></section>`;
}
function markersHTML(m) {
  const mk = (m.markers || []).map(x => ({ t: x.title || x.name || x.tag?.name || "", s: x.start_time ?? x.seconds ?? x.start })).filter(x => x.t);
  if (!mk.length) return "";
  const ts = s => { s = +s; if (!isFinite(s)) return ""; return `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`; };
  return `<section class="sec"><h2>Chapters</h2><ol class="markers">${mk.slice(0, 40).map(x => `<li><b>${esc(ts(x.s))}</b><span>${esc(x.t)}</span></li>`).join("")}</ol></section>`;
}
function relHTML(m) {
  let h = "";
  if ((m.movies || []).length) h += `<section class="sec"><h2>Part of the movie${m.movies.length > 1 ? "s" : ""}</h2><div class="row">${m.movies.map(x => card(Object.assign({ k: "m" }, x, { type: "Movie" }))).join("")}</div></section>`;
  if ((m.scenes || []).length) h += `<section class="sec"><h2>Scenes in this movie</h2><div class="row">${m.scenes.map(x => card(Object.assign({}, x, { type: "Scene", k: "s" }))).join("")}</div></section>`;
  return h;
}
function details(m) {
  const row = (k, v) => v ? `<div class="dl"><dt>${k}</dt><dd>${v}</dd></div>` : "";
  const join = a => a.filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("");
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  const tpdb = `https://theporndb.net/${m.k === "m" ? "movies" : "scenes"}/${m.slug || m.id}`;
  const left = [
    row("Released", m.date ? esc(longDate(m.date)) : ""),
    row("Length", esc(dur(m.duration))),
    row("Studio", m.site ? `<a href="#studio/${esc(m.site.id)}">${esc(m.site.name)}</a>` : ""),
    row("Network", m.site?.network && m.site.network.id !== m.site.id ? `<a href="#studio/${esc(m.site.network.id)}">${esc(m.site.network.name)}</a>` : ""),
    row("Directors", join((m.directors || []).map(d => d.name))),
    row("Performers", pfList(m).map(p => `<span><a href="#performer/${esc(p.id)}">${esc(p.n)}</a></span>`).join("")),
    row("Tags", (m.tags || []).map(t => `<span><a href="#" data-tag-go="${esc(t.name)}">${esc(t.name)}</a></span>`).join(""))
  ].join("");
  const right = [
    row("Studio code", esc(m.sku || m.external_id || "")),
    row("Format", esc(m.format || "")),
    row("Official page", m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener nofollow">${esc(host(m.url))} ↗</a>` : ""),
    row("Rating on ThePornDB", m.rating ? esc(String(m.rating)) : ""),
    row("Added to ThePornDB", m.created ? esc(longDate(m.created)) : ""),
    row("ThePornDB page", `<a href="${esc(tpdb)}" target="_blank" rel="noopener">theporndb.net ↗</a>`)
  ].join("");
  return `<section class="sec two details"><div><h2>Details</h2><dl>${left}</dl></div><div><h2>More info</h2><dl>${right}</dl></div></section>`;
}

/* more like this: ThePornDB's own "similar" list, plus scenes sharing the most telling tags and
   the same performers. Every candidate is scored by shared tags (tags that are rare among the
   candidates count much more than common ones like "Hardcore"), shared performers and studio. */
async function loadRecs(m, simPr) {
  const k = m.k, path = k === "m" ? "/movies" : "/scenes";
  const skip = new Set([m.id, ...(m.scenes || []).map(x => x.id), ...(m.movies || []).map(x => x.id)]);
  const mine = new Map((m.tags || []).map(t => [t.id, t])), perfs = new Set(pfList(m).map(p => p.id));
  const tagsArr = [...mine.values()];
  const seeds = tagsArr.length > 3 ? [tagsArr[Math.floor(tagsArr.length / 3)], tagsArr[Math.floor(tagsArr.length * 2 / 3)], tagsArr[tagsArr.length - 1]] : tagsArr;
  const qs = seeds.map(t => tp(path, { tags: { [t.id]: t.name }, orderBy: "recently_released", per_page: 24 }));
  if (tagsArr.length >= 2) qs.push(tp(path, { tags: Object.fromEntries(tagsArr.slice(0, 3).map(t => [t.id, t.name])), tag_and: true, per_page: 24 }));
  pfList(m).slice(0, 2).forEach(p => qs.push(p._id ? tp(path, { performer_id: p._id, orderBy: "recently_released", per_page: 20 }) : tp(`/performers/${p.id}/scenes`, { page: 1, per_page: 20 })));
  try {
    const pools = await Promise.all([simPr, ...qs.map(soft)]);
    if (curPage !== m || !$("#recsRow")) return;
    const seen = new Map();
    for (const d of pools) for (const g of list(d)) if (g && g.id && !skip.has(g.id) && !seen.has(g.id)) seen.set(g.id, g);
    const cands = [...seen.values()];
    const freq = new Map(); cands.forEach(g => (g.tags || []).forEach(t => freq.set(t.id, (freq.get(t.id) || 0) + 1)));
    const N = cands.length || 1, w = id => Math.log((N + 1) / ((freq.get(id) || 0) + .5));
    const simIds = new Set(list(await simPr).map(x => x.id));
    const scored = cands.map(g => {
      const shared = (g.tags || []).filter(t => mine.has(t.id));
      let sc = shared.reduce((a, t) => a + w(t.id), 0);
      if (shared.length < 2) sc *= .4;                                        // one shared tag is weak evidence
      sc += pfList(g).filter(p => perfs.has(p.id)).length * 2.2;              // same performers
      if (g.site && m.site && g.site.id === m.site.id) sc += .8;              // same studio
      if (simIds.has(g.id)) sc += 1.2;                                        // ThePornDB thinks it's similar too
      if (!sceneImg(g)) sc -= 3;
      sc += (g.rating || 0) * .05;                                            // prefer well-rated on ties
      return [sc, g];
    }).sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x[1]);
    if (!scored.length) return;
    $("#recsRow").innerHTML = scored.map(x => card(Object.assign({ k: k === "m" && x.type !== "Scene" ? "m" : kindOf(x) }, x))).join(""); $("#recsSec").hidden = false;
  } catch {}
}

async function share(title, url) {
  const t = `${title} · UncutHoney`;
  try { if (navigator.share) { await navigator.share({ title: t, url }); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("Link copied"); }
  catch { prompt("Copy this link:", url); }
}

/* ---------- performer page ---------- */
const FACT_LABEL = { birthday: "Born", birthplace: "Birthplace", nationality: "Nationality", ethnicity: "Ethnicity", career: "Career", height: "Height", weight: "Weight", measurements: "Measurements", hair_colour: "Hair", eye_colour: "Eyes", tattoos: "Tattoos", piercings: "Piercings", astrology: "Star sign" };
async function showPerformer(id) {
  const pg = $("#moviePage");
  pg.innerHTML = `<section class="sec pfhead"><div class="skel tallskel"></div><div><h1>Loading…</h1></div></section>`;
  window.scrollTo(0, 0);
  let mov, sim = soft(tp(`/performers/${id}/similar`));
  let p;
  try { p = (await tp(`/performers/${id}`)).data; if (!p) throw { status: 404 }; }
  catch (e) { pg.innerHTML = `<div class="sec">${errBox(e)}<p><a class="btn" href="#">Back to UncutHoney</a></p></div>`; return; }
  p._code = "p:" + p.id; curPage = p;
  mov = soft(p._id ? tp("/movies", { performer_id: p._id, orderBy: "recently_released", per_page: 20 }) : tp(`/performers/${p.id}/movies`, { page: 1, per_page: 20 }));
  sim = soft(tp(`/performers/${p.id}/similar`));
  document.title = `${p.name} · UncutHoney`;
  const x = Object.assign({}, p.extras || {}), age = ageFrom(x.birthday), bio = stripHtml(p.bio);
  if (!x.hair_colour && x.haircolor) x.hair_colour = x.haircolor;
  if (x.career_start_year) x.career = `${x.career_start_year} – ${x.career_end_year || "now"}`;
  const facts = Object.entries(FACT_LABEL).map(([k, l]) => { let v = x[k]; if (!v) return ""; if (k === "birthday") v = longDate(v) + (age ? ` (${age})` : ""); return `<div class="dl"><dt>${l}</dt><dd>${esc(v)}</dd></div>`; }).join("");
  const pics = [...new Set([pfImg(p), ...(p.posters || []).map(m => m.url)].filter(Boolean))];
  pg.innerHTML = `
  <section class="sec pfhead">
    <div class="pfpic">${pics[0] ? `<button class="shot tall" data-pp="0" aria-label="Open picture"><img src="${esc(pics[0])}" alt="${esc(p.name)}"></button>` : `<div class="noimg">${esc(p.name)}</div>`}</div>
    <div>
      <a class="back" href="#">‹ Back</a>
      <p class="mut" style="margin:0">Performer</p>
      <h1 class="lh">${esc(p.name)}</h1>
      ${(p.aliases || []).length ? `<p class="small">Also known as ${esc(p.aliases.slice(0, 8).join(", "))}</p>` : ""}
      <div class="myvote"><span id="followWrap">${followBtn(p)}</span><button class="btn ghost" id="shareBtn">${ICON.share}Share</button></div>
      <div id="pfProg"></div>
      ${bio ? `<div class="overview" id="ovw"><p>${esc(bio.length > 700 ? bio.slice(0, 700).replace(/\s+\S*$/, "") + "…" : bio)}</p>${bio.length > 700 ? `<button class="linkbtn" id="ovMore">Read more</button>` : ""}</div>` : ""}
      ${facts ? `<dl class="pffacts">${facts}</dl>` : ""}
    </div>
  </section>
  ${pics.length > 1 ? `<section class="sec"><h2>Pictures</h2><div class="shots" id="gallery">${pics.map((s, i) => `<button class="shot tall" data-pp="${i}" aria-label="Open picture ${i + 1}"><img src="${esc(s)}" alt="" ${IMGA}></button>`).join("")}</div></section>` : ""}
  <div class="sec"><div class="adband" data-ad="movie"></div></div>
  <section class="sec"><h2>Scenes</h2><p class="count" id="pfCount"></p><div class="grid" id="pfGrid">${skeletons(8)}</div><div class="more"><button class="btn" id="pfMore" hidden>Load more</button></div></section>
  <section class="sec" id="pfMovies" hidden><h2>Movies</h2><div class="row" id="pfMovRow"></div></section>
  <section class="sec" id="pfSim" hidden><h2>Similar performers</h2><div class="row" id="pfSimRow"></div></section>
  <div class="pad"></div>`;
  $("#shareBtn").onclick = () => share(p.name, location.href);
  const om = $("#ovMore"); if (om) om.onclick = () => { $("#ovw").innerHTML = bio.split(/\n{2,}/).map(t => `<p>${esc(t)}</p>`).join(""); };
  $$("[data-pp]").forEach(b => b.onclick = () => openLightbox(pics, +b.dataset.pp));
  renderProg(p);
  fillAds();
  pagedGrid(p._id ? "/scenes" : `/performers/${p.id}/scenes`, "#pfGrid", "#pfMore", "#pfCount", () => curPage === p, null, p._id ? { performer_id: p._id, orderBy: "recently_released" } : {});
  mov.then(d => { const a = list(d); if (curPage !== p || !a.length) return; $("#pfMovRow").innerHTML = a.map(m => card(Object.assign({ k: "m" }, m))).join(""); $("#pfMovies").hidden = false; });
  sim.then(d => { const a = list(d); if (curPage !== p || !a.length) return; $("#pfSimRow").innerHTML = a.slice(0, 16).map(pcard).join(""); $("#pfSim").hidden = false; });
}
// a grid that loads page after page from a list endpoint
function pagedGrid(path, gridSel, moreSel, countSel, alive, kind, extra) {
  let page = 1;
  const load = async () => {
    try {
      const d = await tp(path, Object.assign({ page, per_page: 24 }, extra || {}));
      if (!alive() || !$(gridSel)) return;
      const html = list(d).map(m => card(kind ? Object.assign({ k: kind }, m) : m)).join("");
      if (page === 1) $(gridSel).innerHTML = html || `<div class="empty">Nothing listed yet.</div>`; else $(gridSel).insertAdjacentHTML("beforeend", html);
      if (countSel && page === 1) $(countSel).innerHTML = `<span>${fmtNum(total(d))}</span> on ThePornDB`;
      $(moreSel).hidden = page >= lastPage(d);
    } catch (e) { if (page === 1 && $(gridSel)) $(gridSel).innerHTML = errBox(e); }
  };
  $(moreSel).onclick = () => { page++; load(); };
  load();
}
// how many of a performer's / studio's scenes you've watched (from scenes saved in your lists)
function progressOf(code, name) {
  const mine = Object.values(db.items).filter(m => code.startsWith("p:") ? (m.pfi || []).includes(code.slice(2)) || (m.pf || []).includes(name) : String(m.sid) === code.slice(2) || m.st === name);
  return { seen: mine.filter(m => m.w === "seen").length, liked: mine.filter(m => m.v === 1).length, to: mine.filter(m => m.w === "to").length };
}
function renderProg(x) {
  const box = $("#pfProg"); if (!box) return;
  if (!isPro()) { box.innerHTML = ""; return; }
  const pr = progressOf(x._code, x.name);
  box.innerHTML = pr.seen || pr.liked || pr.to ? `<p class="small">You've watched <b>${pr.seen}</b>${pr.liked ? `, liked ${pr.liked}` : ""}${pr.to ? ` · ${pr.to} on your To-watch list` : ""}</p>` : "";
}
function followBtn(x) {
  const on = !!db.people[x._code];
  return `<button class="btn ${on ? "" : "ghost"}" data-follow="${esc(x._code)}">${on ? ICON.check + "Following" : "+ Follow"}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-follow]"); if (!b) return;
  if (!isPro()) return openPro("Following performers and studios is part of UncutHoney Pro.");
  const code = b.dataset.follow, x = curPage;
  if (db.people[code]) { delete db.people[code]; toast("Unfollowed"); }
  else if (x && x._code === code) { db.people[code] = { name: x.name, img: code.startsWith("p:") ? faceImg(x) || pfImg(x) : x.logo || x.favicon, nid: code.startsWith("p:") ? x._id : x.id, at: Date.now() }; toast(`Following ${x.name}`); }
  saveDb();
  const w = $("#followWrap"); if (w && x) w.innerHTML = followBtn(x);
  if (!$("#home").hidden) renderList();
});
function peopleHTML() {
  const ps = Object.entries(db.people).sort((a, b) => b[1].at - a[1].at);
  if (!ps.length) return `<div class="empty">You don't follow anyone yet. Open a performer or studio page and press Follow.</div>`;
  setTimeout(fillPeopleNext, 0);
  return `<div class="pgrid">${ps.map(([code, p]) => { const pr = progressOf(code, p.name), perf = code.startsWith("p:"); return `<a class="pcard" href="#${perf ? "performer" : "studio"}/${esc(code.slice(2))}"><span class="pimg${perf ? "" : " wide logo"}">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : `<span class="initial">${esc((p.name || "?")[0])}</span>`}</span><span class="pinfo"><b>${esc(p.name)}</b><small>${perf ? "Performer" : "Studio"}${pr.seen ? ` · you've watched ${pr.seen}` : ""}</small><small class="pnext" data-pn="${esc(code)}"></small></span></a>`; }).join("")}</div>`;
}
function fillPeopleNext() {
  for (const code of Object.keys(db.people)) {
    const p = db.people[code], perf = code.startsWith("p:");
    const req = perf && !p.nid ? () => tp(`/performers/${code.slice(2)}/scenes`, { page: 1, per_page: 24 }) : () => tp("/scenes", { [perf ? "performer_id" : "site_id"]: perf ? p.nid : code.slice(2), orderBy: "recently_released", date: todayStr(), date_operation: "<=", per_page: 5 });
    enqueue(req).then(d => {
      const g = list(d).sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0], el = $(`[data-pn="${CSS.escape(code)}"]`);
      if (el && g) el.textContent = `Latest: ${g.title}${g.date ? ` (${shortDate(g.date)})` : ""}`;
    }).catch(() => {});
  }
}

/* ---------- studio page ---------- */
async function showStudio(id) {
  const pg = $("#moviePage");
  pg.innerHTML = `<section class="sec"><h1>Loading…</h1></section>`;
  window.scrollTo(0, 0);
  let s;
  try { s = (await tp(`/sites/${id}`)).data; if (!s) throw { status: 404 }; }
  catch (e) { pg.innerHTML = `<div class="sec">${errBox(e)}<p><a class="btn" href="#">Back to UncutHoney</a></p></div>`; return; }
  s._code = "s:" + s.id; curPage = s;
  const mov = soft(tp("/movies", { site_id: s.id, orderBy: "recently_released", date: todayStr(), date_operation: "<=", per_page: 20 }));
  document.title = `${s.name} · UncutHoney`;
  const logo = s.logo || s.poster || s.favicon, desc = stripHtml(s.description);
  const rel = [s.network && s.network.id !== s.id ? ["Network", s.network] : null, s.parent && s.parent.id !== s.id && s.parent.id !== s.network?.id ? ["Part of", s.parent] : null].filter(Boolean);
  pg.innerHTML = `
  <section class="sec sthead">
    <div class="stlogo">${logo ? `<img src="${esc(logo)}" alt="${esc(s.name)} logo">` : `<span class="initial">${esc(s.name[0])}</span>`}</div>
    <div>
      <a class="back" href="#">‹ Back</a>
      <p class="mut" style="margin:0">Studio</p>
      <h1 class="lh">${esc(s.name)}</h1>
      ${rel.length ? `<p class="small">${rel.map(([l, x]) => `${l}: <a href="#studio/${esc(x.id)}">${esc(x.name)}</a>`).join(" · ")}</p>` : ""}
      <div class="myvote"><span id="followWrap">${followBtn(s)}</span>${s.url ? `<a class="btn ghost" href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${ICON.out}Official site</a>` : ""}<button class="btn ghost" id="shareBtn">${ICON.share}Share</button></div>
      <div id="pfProg"></div>
      ${desc ? `<div class="overview"><p>${esc(desc.length > 900 ? desc.slice(0, 900).replace(/\s+\S*$/, "") + "…" : desc)}</p></div>` : ""}
    </div>
  </section>
  <div class="sec"><div class="adband" data-ad="movie"></div></div>
  <section class="sec"><h2>Scenes</h2><p class="count" id="stCount"></p><div class="grid" id="stGrid">${skeletons(8)}</div><div class="more"><button class="btn" id="stMore" hidden>Load more</button></div></section>
  <section class="sec" id="stMovies" hidden><h2>Movies</h2><div class="row" id="stMovRow"></div></section>
  <div class="pad"></div>`;
  $("#shareBtn").onclick = () => share(s.name, location.href);
  renderProg(s); fillAds();
  pagedGrid("/scenes", "#stGrid", "#stMore", "#stCount", () => curPage === s, null, { site_id: s.id, orderBy: "recently_released", date: todayStr(), date_operation: "<=" });
  mov.then(d => { const a = list(d); if (curPage !== s || !a.length) return; $("#stMovRow").innerHTML = a.map(m => card(Object.assign({ k: "m" }, m))).join(""); $("#stMovies").hidden = false; });
}

document.addEventListener("click", e => {
  const g = e.target.closest("[data-tag-go]");
  if (g) { e.preventDefault(); $("#fTag").value = g.dataset.tagGo; $("#q").value = ""; $("#fStudio").value = ""; fDecade.value = ""; fDecade.onchange(); go("browse"); }
  if (e.target.closest("[data-close]") || e.target.classList.contains("modal")) closeModals();
});
function closeModals() { $$(".modal").forEach(m => { m.hidden = true; }); }

/* ---------- picture lightbox ---------- */
let lbList = [], lbI = 0;
function openLightbox(l, i) { lbList = l; lbI = i; $("#lightbox").hidden = false; lbShow(); }
function lbShow() { $("#lbImg").src = lbList[lbI]; $("#lbCount").textContent = `${lbI + 1} / ${lbList.length}`; }
const lbStep = d => { lbI = (lbI + d + lbList.length) % lbList.length; lbShow(); };
$("#lbPrev").onclick = e => { e.stopPropagation(); lbStep(-1); };
$("#lbNext").onclick = e => { e.stopPropagation(); lbStep(1); };
document.addEventListener("keydown", e => {
  if (!$("#lightbox").hidden) { if (e.key === "ArrowRight") lbStep(1); if (e.key === "ArrowLeft") lbStep(-1); }
  if (e.key === "Escape") closeModals();
});

/* ---------- ads (adult ad network) ---------- */
const ADS = Object.assign({ SLOTS: {} }, cfg.ADS || {});
function houseAd() {
  return `<div class="house"><svg class="mark" aria-hidden="true"><use href="#keyhex"/></svg><div><b>Enjoy UncutHoney without ads</b><span>Pro: ${esc(PRO.PRICE_MONTHLY)}/month, or ${esc(PRO.PRICE_YEARLY)}/year with 2 months free</span></div><button class="btn" data-open-pro>Go Pro</button></div>`;
}
// puts the network's ad code in the slot; <script> tags inside it are re-created so they run
function injectAd(el, code) {
  el.innerHTML = `<span class="adlabel">Advertisement</span><div class="adcode">${code}</div>`;
  $$("script", el).forEach(old => { const s = document.createElement("script"); [...old.attributes].forEach(a => s.setAttribute(a.name, a.value)); s.text = old.text; old.replaceWith(s); });
}
function fillAd(el) {
  if (isPro()) { el.innerHTML = ""; el.hidden = true; return; }
  const code = String((ADS.SLOTS || {})[el.dataset.ad] || "").trim();
  if (el.dataset.filled === code + "|" + PRO.ENABLED) return;
  el.dataset.filled = code + "|" + PRO.ENABLED;
  if (code) { el.hidden = false; injectAd(el, code); }
  else if (PRO.ENABLED) { el.hidden = false; el.innerHTML = houseAd(); }
  else { el.innerHTML = ""; el.hidden = true; } // empty slot, waiting for the ad network
}
function fillAds(all) { $$(all ? "[data-ad]" : "[data-ad]:not([data-filled])").forEach(el => { if (all) delete el.dataset.filled; fillAd(el); }); }

/* ---------- UncutHoney Pro ---------- */
// Built but switched off (PRO.ENABLED=false) until an adult-friendly payment company is picked.
// Keys are checked by worker/license-proxy.js, which answers like Lemon Squeezy's License API.
const PRO = Object.assign({ ENABLED: false, PROVIDER: "", PRICE_MONTHLY: "$2.99", PRICE_YEARLY: "$29.90", PRICE_LIFETIME: "$49.90", MONTHLY_URL: "", YEARLY_URL: "", LIFETIME_URL: "", LICENSE_API: "" }, cfg.PRO || {});
let lic = store.get(LKEY, null);
function isPro() { return !!(lic && lic.ok && (lic.owner || PRO.ENABLED)); }
async function licCall(action, params) {
  if (!PRO.LICENSE_API) throw new Error("no license server");
  const r = await fetch(`${PRO.LICENSE_API.replace(/\/$/, "")}/${action}`, { method: "POST", headers: { Accept: "application/json" }, body: new URLSearchParams(params) });
  return r.json().catch(() => ({}));
}
async function activatePro(key) {
  let j;
  try { j = await licCall("activate", { license_key: key, instance_name: "UncutHoney web " + todayStr() }); }
  catch { throw new Error("Couldn't reach the license server. Check your connection and try again."); }
  if (!j.activated) throw new Error(j.error ? `Not accepted: ${j.error}` : "That license key wasn't accepted.");
  lic = { key, instance: j.instance?.id, ok: true, status: j.license_key?.status, plan: j.meta?.variant_name || "", email: j.meta?.customer_email || "", checked: Date.now() };
  store.set(LKEY, lic); applyPro();
}
async function revalidatePro(force) {
  if (lic && lic.owner) return; // owner's own browser: Pro without a key
  if (!lic || !PRO.ENABLED || (!force && Date.now() - lic.checked < 3 * 864e5)) return;
  try {
    const j = await licCall("validate", { license_key: lic.key, instance_id: lic.instance || "" });
    if (j.valid === false) { lic.ok = false; toast("Your Pro membership has ended"); }
    else if (j.valid) { lic.ok = true; lic.status = j.license_key?.status || lic.status; }
    lic.checked = Date.now(); store.set(LKEY, lic); applyPro();
  } catch {} // offline: keep current state, try again next visit
}
async function removePro() {
  if (lic?.instance) { try { await licCall("deactivate", { license_key: lic.key, instance_id: lic.instance }); } catch {} }
  lic = null; store.set(LKEY, null); applyPro(); renderProModal(); toast("Pro removed from this browser");
}
addEventListener("honey:owner", e => {
  if (e.detail && !(lic && lic.ok && !lic.owner)) { lic = { owner: true, ok: true, plan: "Owner", checked: Date.now() }; store.set(LKEY, lic); applyPro(); }
  else if (!e.detail && lic && lic.owner) { lic = null; store.set(LKEY, null); applyPro(); }
});
function applyPro() {
  const p = isPro();
  document.body.classList.toggle("is-pro", p);
  const nb = $("#navPro"); nb.innerHTML = p ? `${ICON.check}PRO` : PRO.ENABLED ? "Go Pro" : "Pro"; nb.classList.toggle("on", p);
  fillAds(true); applyPrefs(); renderAdv();
  if (!$("#home").hidden) renderList();
  const al = $("#addList"); if (al) al.innerHTML = `${ICON.list}Add to list${p ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}`;
}
const FEATURES = [
  ["No ads, anywhere", "A clean UncutHoney on every page."],
  ["Your own lists, shareable", "Make lists like “Best of 2026” and send them with a private link."],
  ["Diary and your own ratings", "Rate scenes 1 to 10, log when you watched them, rewatches and private notes."],
  ["Stats and UncutHoney Wrapped", "Your year: time watched, top performers, studios and tags, as an image."],
  ["Advanced filters", "Must-have tags, hide tags, performers, length, hide what you've watched or disliked."],
  ["Smart spin", "A random pick from your To-watch list, the performers or studios you follow, or quick ones."],
  ["Follow performers & studios", "See their latest scenes and how many you've watched."],
  ["Import and export", "Bring your lists from any CSV (Stash, spreadsheets and more). Export to Excel."],
  ["Themes", "Colour themes, pure black mode and a compact grid."],
  ["Support an indie developer", "Every membership keeps UncutHoney growing."]
];
function renderProModal(reason) {
  const box = $("#proBox"), p = isPro();
  const plan = (name, price, per, url, note, best) => `<div class="plan${best ? " best" : ""}${per === "once" ? " life" : ""}">${best ? `<span class="ribbon">2 months free</span>` : ""}${per === "once" ? `<span class="ribbon dark">Best value</span>` : ""}<h3>${name}</h3><div class="price">${esc(price)}<small>/${per}</small></div><p class="mut">${note}</p>${url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Choose ${name.toLowerCase()}</a>` : `<button class="btn" disabled>Available soon</button>`}</div>`;
  const perMonth = (parseFloat(String(PRO.PRICE_YEARLY).replace(/[^\d.]/g, "")) / 12).toFixed(2);
  box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button>
    <div class="prohead"><svg class="mark big" aria-hidden="true"><use href="#keyhex"/></svg><div><h2 id="proTitle">UncutHoney <b>Pro</b></h2>${reason ? `<p class="mut">${esc(reason)}</p>` : `<p class="mut">More honey. No ads.</p>`}</div></div>
    ${p ? `<div class="prook">${ICON.check}<div><b>You're Pro. Thank you!</b><span>${lic.owner ? "Owner mode on this browser" : `${esc(lic.plan || "UncutHoney Pro")}${lic.email ? " · " + esc(lic.email) : ""} · key ending ${esc(String(lic.key).slice(-4))}`}</span></div></div>` : ""}
    ${!p && !PRO.ENABLED ? `<div class="prook soonbox">${ICON.clock}<div><b>Pro is coming soon</b><span>Everything below is built and switched on as soon as memberships open. Until then UncutHoney is free.</span></div></div>` : ""}
    <ul class="feats">${FEATURES.map(([t, d]) => `<li>${ICON.check}<div><b>${t}</b><span>${d}</span></div></li>`).join("")}</ul>
    ${p ? (lic.owner ? "" : `<div class="proacts"><button class="btn ghost" id="proCheck">Check membership</button><button class="btn ghost danger" id="proRemove">Remove Pro from this browser</button></div>`) : PRO.ENABLED ? `
    <div class="plans">${plan("Monthly", PRO.PRICE_MONTHLY, "month", PRO.MONTHLY_URL, "Cancel any time.", false)}${plan("Yearly", PRO.PRICE_YEARLY, "year", PRO.YEARLY_URL, `About $${perMonth} a month.`, true)}${PRO.PRICE_LIFETIME ? plan("Lifetime", PRO.PRICE_LIFETIME, "once", PRO.LIFETIME_URL, "Pay once, Pro forever.", false) : ""}</div>
    <form class="keyform" id="keyForm"><label for="proKey">Already a member? Paste the license key from your email:</label><div class="lmform"><input id="proKey" required placeholder="Your license key" autocomplete="off" spellcheck="false"><button class="btn" id="keyBtn">Activate</button></div><p class="err" id="keyErr" hidden></p></form>
    <p class="small">Payments are handled securely${PRO.PROVIDER ? " by " + esc(PRO.PROVIDER) : ""}, and show up discreetly on your statement. Prices in USD.</p>` : ""}`;
  const kf = $("#keyForm");
  if (kf) kf.onsubmit = async e => {
    e.preventDefault(); const btn = $("#keyBtn"), err = $("#keyErr");
    btn.disabled = true; btn.textContent = "Checking…"; err.hidden = true;
    try { await activatePro($("#proKey").value.trim()); renderProModal(); toast("Welcome to UncutHoney Pro!"); }
    catch (x) { err.textContent = x.message; err.hidden = false; btn.disabled = false; btn.textContent = "Activate"; }
  };
  const pc = $("#proCheck"); if (pc) pc.onclick = async () => { pc.textContent = "Checking…"; await revalidatePro(true); renderProModal(); toast(isPro() ? "Membership is active" : "Membership not active"); };
  const pr = $("#proRemove"); if (pr) pr.onclick = () => { if (pr.dataset.sure) removePro(); else { pr.dataset.sure = 1; pr.textContent = "Click again to remove"; } };
}
function openPro(reason) { window.honeyTrack?.("pro_open"); renderProModal(typeof reason === "string" ? reason : ""); $("#proModal").hidden = false; }
document.addEventListener("click", e => { if (e.target.closest("[data-open-pro]")) { e.preventDefault(); openPro(); } });

/* ==========================================================
   Pro features: themes, filters, diary, wrapped, shareable lists, import/export
   ========================================================== */
const queue = []; let qActive = 0; // small request queue so we don't flood ThePornDB
function enqueue(fn) { return new Promise((res, rej) => { queue.push([fn, res, rej]); pump(); }); }
function pump() { while (qActive < 3 && queue.length) { const [fn, res, rej] = queue.shift(); qActive++; fn().then(res, rej).finally(() => { qActive--; pump(); }); } }
function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }

/* ---------- themes ---------- */
const THEMES = { honey: ["#ffd60a", "#ffb703", "#3a3205"], orange: ["#ff9f1c", "#f08400", "#3b2505"], rose: ["#ff6b9a", "#e84f80", "#3b1222"], red: ["#ff4d4d", "#e03131", "#3b0f0f"], violet: ["#b388ff", "#9a66ff", "#251a3b"], cyan: ["#33c3ff", "#1ea2dd", "#0b2c3b"] };
function applyPrefs() {
  const p = isPro() ? db.prefs : { theme: "honey", oled: false, compact: false };
  const t = THEMES[p.theme] || THEMES.honey, r = document.documentElement.style;
  r.setProperty("--y", t[0]); r.setProperty("--y2", t[1]); r.setProperty("--ydim", t[2]);
  document.body.classList.toggle("oled", !!p.oled);
  document.body.classList.toggle("compact", !!p.compact);
}

/* ---------- advanced filters ---------- */
const adv = { inc: [], exc: [], gender: "", only: false, len: "", hideSeen: false, hideDown: false };
const GENDERS = [["", "Any performers"], ["Female", "With women"], ["Male", "With men"], ["Transgender Female", "With trans women"], ["Transgender Male", "With trans men"], ["Non Binary", "With non-binary performers"], ["Intersex", "With intersex performers"]];
const LENGTHS = [["", "Any length"], ["0-20", "Under 20 minutes"], ["20-40", "20 to 40 minutes"], ["40-60", "40 to 60 minutes"], ["60-9999", "Over an hour"]];
const advCount = () => adv.inc.length + adv.exc.length + ["gender", "len", "hideSeen", "hideDown"].filter(k => adv[k]).length;
function renderAdv() {
  const n = advCount();
  $("#moreFilters").innerHTML = `More filters${n && isPro() ? ` <b>${n}</b>` : ""}${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}`;
  const pnl = $("#advPanel"); if (pnl.hidden) return;
  const chips = (arr, key) => TAG_LIST.map(t => `<button type="button" class="chip sm" data-adv="${key}" data-g="${esc(t.name)}" aria-pressed="${arr.includes(t.name)}">${esc(t.name)}</button>`).join("");
  const sel = (id, l, v) => `<select id="${id}">${l.map(([k, x]) => `<option value="${k}" ${v === k ? "selected" : ""}>${x}</option>`).join("")}</select>`;
  pnl.innerHTML = `<div class="advgrid">
    <div><h3>Must have all of these tags</h3><div class="chips">${chips(adv.inc, "inc")}</div></div>
    <div><h3>Hide these tags</h3><div class="chips">${chips(adv.exc, "exc")}</div></div></div>
    <div class="advrow">
      <label>Performers${sel("aGender", GENDERS, adv.gender)}</label>
      <label class="tog"><input type="checkbox" id="aOnly" ${adv.only ? "checked" : ""}> Only these performers</label>
      <label>Length${sel("aLen", LENGTHS, adv.len)}</label>
      <label class="tog"><input type="checkbox" id="aSeen" ${adv.hideSeen ? "checked" : ""}> Hide what I've watched</label>
      <label class="tog"><input type="checkbox" id="aDown" ${adv.hideDown ? "checked" : ""}> Hide what I disliked</label>
      <button type="button" class="btn ghost" id="aReset">Reset</button>
    </div>
    <p class="small">Length and hidden tags filter what's on screen.</p>`;
}
$("#moreFilters").onclick = () => {
  if (!isPro()) return openPro("Advanced filters are part of UncutHoney Pro.");
  const p = $("#advPanel"); p.hidden = !p.hidden; $("#moreFilters").setAttribute("aria-pressed", !p.hidden); renderAdv();
};
$("#advPanel").onclick = e => {
  const b = e.target.closest("[data-adv]");
  if (b) {
    const g = b.dataset.g, key = b.dataset.adv, other = key === "inc" ? "exc" : "inc";
    adv[key] = adv[key].includes(g) ? adv[key].filter(x => x !== g) : [...adv[key], g];
    adv[other] = adv[other].filter(x => x !== g);
    renderAdv(); browse(true); return;
  }
  if (e.target.id === "aReset") { Object.assign(adv, { inc: [], exc: [], gender: "", only: false, len: "", hideSeen: false, hideDown: false }); renderAdv(); browse(true); }
};
$("#advPanel").onchange = e => {
  const t = e.target;
  if (t.id === "aGender") adv.gender = t.value; if (t.id === "aOnly") adv.only = t.checked; if (t.id === "aLen") adv.len = t.value;
  if (t.id === "aSeen") adv.hideSeen = t.checked; if (t.id === "aDown") adv.hideDown = t.checked;
  renderAdv(); browse(true);
};
async function applyAdv(p) {
  if (!isPro()) return;
  if (adv.inc.length) { const names = [...new Set([...(p.tags ? Object.values(p.tags) : []), ...adv.inc])]; delete p.tags; await tagParams(names, p); p.tag_and = true; }
  if (adv.gender) { p.performer_genders = { [adv.gender]: adv.gender }; if (adv.only) p.performer_gender_only = true; }
}
function advClient(items) {
  if (!isPro()) return items;
  return items.filter(m => {
    const s = st(String(m.id)), g = (m.tags || []).map(x => x.name);
    if (adv.hideSeen && s.w === "seen") return false;
    if (adv.hideDown && s.v === -1) return false;
    if (adv.exc.some(x => g.includes(x))) return false;
    if (adv.len) { const [a, b] = adv.len.split("-").map(Number), mins = (m.duration || 0) / 60; if (!mins || mins < a || mins >= b) return false; }
    return true;
  });
}

/* ---------- diary (scene page) ---------- */
function renderDiaryBox(m) {
  const box = $("#myDiary"); if (!box) return;
  if (!isPro()) { box.innerHTML = `<div class="diary locked"><div><b>Your diary</b><span class="mut">Rate it 1 to 10, log when you watched it and how often, and keep private notes.</span></div><button class="btn ghost" data-open-pro>${ICON.lock} Unlock with Pro</button></div>`; return; }
  const id = String(m.id), my = st(id).my || {};
  box.innerHTML = `<div class="diary"><div class="dhead"><h3>Your diary</h3><span class="mut">${my.rating ? `You rated it <b>${my.rating}/10</b>` : "Not rated yet"}</span></div>
    <div class="stars" role="group" aria-label="Your rating">${Array.from({ length: 10 }, (_, i) => `<button class="st${my.rating > i ? " on" : ""}" data-rate="${i + 1}" aria-label="${i + 1} out of 10" title="${i + 1}/10">${ICON.star}</button>`).join("")}${my.rating ? `<button class="linkbtn clr" data-rate="0">Clear</button>` : ""}</div>
    <div class="drow"><label>Watched on <input type="date" id="dDate" value="${esc(my.date || "")}" max="${todayStr()}"></label><button class="btn ghost sm" id="dToday">Today</button>
      <div class="rew"><span>Rewatched</span><button class="btn ghost sm" data-rew="-1" aria-label="One less">−</button><b>${my.rew || 0}</b><button class="btn ghost sm" data-rew="1" aria-label="One more">+</button></div></div>
    <textarea id="dNotes" rows="3" maxlength="2000" placeholder="Private notes, only saved in this browser">${esc(my.notes || "")}</textarea></div>`;
  const save = (patch, mark) => { const extra = { my: Object.assign({}, st(id).my || {}, patch) }; if (mark && st(id).w !== mark) extra.w = mark; setState(id, extra); };
  box.onclick = e => {
    const r = e.target.closest("[data-rate]");
    if (r) { const v = +r.dataset.rate; save({ rating: v || undefined }); renderDiaryBox(m); toast(v ? `Rated ${v}/10` : "Rating cleared"); }
    const w = e.target.closest("[data-rew]");
    if (w) { save({ rew: Math.max(0, ((st(id).my || {}).rew || 0) + +w.dataset.rew) }); renderDiaryBox(m); }
  };
  $("#dToday").onclick = () => { save({ date: todayStr() }, "seen"); renderDiaryBox(m); toast("Logged as watched today"); };
  $("#dDate").onchange = e => save({ date: e.target.value || undefined }, e.target.value ? "seen" : "");
  let nt; $("#dNotes").oninput = e => { clearTimeout(nt); nt = setTimeout(() => save({ notes: e.target.value }), 500); };
}
function diaryHTML() {
  const rows = Object.values(db.items).filter(m => m.my && (m.my.date || m.my.rating || m.my.notes)).map(m => ({ m, date: m.my.date || "" }));
  if (!rows.length) return `<div class="empty">Your diary is empty. Rate a scene or log when you watched it on its page.</div>`;
  rows.sort((a, b) => b.date.localeCompare(a.date) || b.m.at - a.m.at);
  let lastM = "";
  return `<div class="diarylist">${rows.slice(0, 400).map(({ m, date }) => {
    const mon = date ? new Date(date + "T12:00").toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "No date";
    const head = mon !== lastM ? `<h3 class="dmon">${mon}</h3>` : ""; lastM = mon;
    const bits = [m.st || "", (m.pf || []).slice(0, 3).join(", "), dur(m.du)].filter(Boolean).join(" · ");
    return head + `<a class="dentry" href="${hrefOf(m)}"><span class="dday">${date ? +date.slice(8) : "–"}</span>${m.p ? `<img src="${esc(m.p)}" alt="" loading="lazy">` : `<span class="dimg"></span>`}<span class="dt"><b>${esc(m.t)}</b> <small>${esc(year(m.d))}</small><span class="dn">${esc(bits)}${m.my.notes ? " · " + esc(m.my.notes.slice(0, 160)) : ""}</span></span>${m.my.rew ? `<span class="rwb" title="Rewatches">↻ ${m.my.rew}</span>` : ""}${m.my.rating ? `<span class="myr">${ICON.star} ${m.my.rating}</span>` : ""}</a>`;
  }).join("")}</div>`;
}

/* ---------- UncutHoney Wrapped ---------- */
const doneYear = m => (m.my?.date || (m.w === "seen" && m.at ? new Date(m.at).toISOString() : "")).slice(0, 4);
let wrapYear = String(THIS_YEAR);
function wrapData(y) {
  const items = Object.values(db.items).filter(m => m.w === "seen" && doneYear(m) === y);
  const secs = items.reduce((a, m) => a + (m.du || 0) * (1 + (m.my?.rew || 0)), 0);
  const top = [...items].sort((a, b) => ((b.my?.rating || 0) - (a.my?.rating || 0)) || ((b.v || 0) - (a.v || 0)) || ((b.my?.rew || 0) - (a.my?.rew || 0))).slice(0, 5);
  const allPerf = countBy(items, m => m.pf);
  return { y, n: items.length, hours: Math.round(secs / 360) / 10, np: allPerf.length, perf: allPerf.slice(0, 3), studio: countBy(items, m => m.st)[0], tags: countBy(items, m => m.g).slice(0, 3), top };
}
function wrappedHTML() {
  const years = [...new Set([String(THIS_YEAR), ...Object.values(db.items).filter(m => m.w === "seen").map(doneYear).filter(Boolean)])].sort().reverse();
  const w = wrapData(wrapYear);
  return `<div class="wraptools"><label>Year <select id="wrapYear">${years.map(y => `<option ${y === wrapYear ? "selected" : ""}>${y}</option>`).join("")}</select></label><label class="tog"><input type="checkbox" id="wrapPics" checked> Pictures on the image</label><button class="btn" id="wrapDl">Download image</button><button class="btn ghost" id="wrapShare">${ICON.share}Share</button></div>
  <div class="wrapcard"><div class="wtop"><svg class="mark big" aria-hidden="true"><use href="#keyhex"/></svg><div><div class="wy">${esc(w.y)}</div><div class="wsub">My year, uncut</div></div></div>
    ${w.n ? `<div class="kpis"><div class="kpi"><b>${w.n}</b><span>watched</span></div><div class="kpi"><b>${w.hours}<small>h</small></b><span>time watched</span></div><div class="kpi"><b>${w.np}</b><span>performers</span></div></div>
    <div class="wfacts">${w.perf.length ? `<p>Top performers: <b>${w.perf.map(g => esc(g[0])).join(", ")}</b></p>` : ""}${w.studio ? `<p>Favourite studio: <b>${esc(w.studio[0])}</b> (${w.studio[1]})</p>` : ""}${w.tags.length ? `<p>Top tags: <b>${w.tags.map(g => esc(g[0])).join(", ")}</b></p>` : ""}</div>
    <h3>My top ${Math.min(5, w.top.length)}</h3><div class="wposters">${w.top.map((m, i) => `<a href="${hrefOf(m)}"><span class="wn">${i + 1}</span>${m.p ? `<img src="${esc(m.p)}" alt="">` : `<span class="noimg">${esc(m.t)}</span>`}<small>${esc(m.t)}</small></a>`).join("")}</div>`
    : `<p class="mut">Nothing watched in ${esc(w.y)} yet. Mark scenes as watched, or log the date in their diary.</p>`}
    <p class="small">Your Wrapped is made in your browser; nothing is uploaded.</p></div>`;
}
function wireWrapped() {
  const ys = $("#wrapYear"); if (!ys) return;
  ys.onchange = () => { wrapYear = ys.value; renderList(); };
  $("#wrapDl").onclick = async () => { const b = await wrapBlob(); if (b) download(b, `uncuthoney-wrapped-${wrapYear}.png`); };
  $("#wrapShare").onclick = async () => {
    const b = await wrapBlob(); if (!b) return;
    const f = new File([b], `uncuthoney-wrapped-${wrapYear}.png`, { type: "image/png" });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: `My ${wrapYear} on UncutHoney` }); return; } } catch (e) { if (e.name === "AbortError") return; }
    download(b, f.name); toast("Image downloaded. Share it from your files.");
  };
}
function loadImg(src) { return new Promise(res => { const i = new Image(); i.crossOrigin = "anonymous"; const t = setTimeout(() => res(null), 6000); i.onload = () => { clearTimeout(t); res(i); }; i.onerror = () => { clearTimeout(t); res(null); }; i.src = src; }); }
// the UncutHoney keyhole hexagon (same shapes as assets/logo.svg)
function drawLogo(x, ox, oy, s) {
  x.save(); x.translate(ox, oy); x.scale(s, s);
  x.fillStyle = "#FDC20F"; x.beginPath(); [[240, 0], [473.8, 135], [473.8, 405], [240, 540], [6.2, 405], [6.2, 135]].forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill();
  x.fillStyle = "#0a0a0a"; x.beginPath(); x.arc(240, 206, 70, 0, 7); x.fill();
  x.beginPath(); [[212, 240], [268, 240], [311, 402], [169, 402]].forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); x.fill();
  x.restore();
}
async function wrapBlob() {
  toast("Making your image…");
  try { await document.fonts.load("80px Anton"); } catch {}
  const w = wrapData(wrapYear), withPics = $("#wrapPics")?.checked !== false;
  const make = async posters => {
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d"), Y = getComputedStyle(document.documentElement).getPropertyValue("--y").trim() || "#ffd60a";
    const hex = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); };
    const rr = (a, b, c, d, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, c, d, r) : x.rect(a, b, c, d); };
    x.fillStyle = "#0a0a0a"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(255,214,10,.06)"; x.lineWidth = 3;
    for (let r = 0; r < 18; r++) for (let c = 0; c < 17; c++) { hex(c * 69, r * 80 + (c % 2 ? 40 : 0), 46); x.stroke(); }
    drawLogo(x, 64, 70, .1);
    x.textBaseline = "middle"; x.font = "60px Anton, Impact, sans-serif"; x.fillStyle = "#fff"; x.fillText("UNCUT", 128, 98); x.fillStyle = Y; x.fillText("HONEY", 128 + x.measureText("UNCUT").width, 98);
    x.textBaseline = "alphabetic"; x.fillStyle = Y; x.font = "170px Anton, Impact, sans-serif"; x.fillText(w.y, 64, 340);
    x.fillStyle = "#fff"; x.font = "64px Anton, Impact, sans-serif"; x.fillText("MY YEAR, UNCUT", 66, 425);
    [[String(w.n), "watched"], [w.hours + "h", "time watched"], [String(w.np), w.np === 1 ? "performer" : "performers"]].forEach(([big, lab], i) => {
      const bx = 64 + i * 324, by = 470; x.fillStyle = "#181818"; rr(bx, by, 300, 170, 22); x.fill();
      x.fillStyle = Y; x.font = "86px Anton, Impact, sans-serif"; x.fillText(big, bx + 26, by + 104);
      x.fillStyle = "#b9b4a8"; x.font = "600 28px Inter, Arial, sans-serif"; x.fillText(lab, bx + 26, by + 146);
    });
    let ty = 710; x.font = "600 34px Inter, Arial, sans-serif";
    const line = (lab, val) => { if (!val) return; x.fillStyle = "#b9b4a8"; x.fillText(lab, 66, ty); x.fillStyle = "#fff"; x.fillText(val.length > 36 ? val.slice(0, 35) + "…" : val, 66 + x.measureText(lab).width + 12, ty); ty += 56; };
    line("Top performers:", w.perf.map(g => g[0]).join(", ")); line("Favourite studio:", w.studio ? w.studio[0] : ""); line("Top tags:", w.tags.map(g => g[0]).join(", "));
    const py = 900, pw = 180, ph = 300;
    w.top.forEach((m, i) => {
      const px = 64 + i * 196; x.fillStyle = "#1d1d1d"; rr(px, py, pw, ph, 14); x.fill();
      const im = posters[i];
      if (im) { const s = Math.max(pw / im.width, ph / im.height), sw = pw / s, sh = ph / s; x.save(); rr(px, py, pw, ph, 14); x.clip(); x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, px, py, pw, ph); x.restore(); }
      else { x.fillStyle = Y; x.font = "24px Anton, Impact, sans-serif"; const t = (m.t || "").toUpperCase(); x.fillText(t.slice(0, 11), px + 12, py + 150); if (t.length > 11) x.fillText(t.slice(11, 22), px + 12, py + 180); }
      x.fillStyle = Y; x.beginPath(); x.arc(px + 26, py + 26, 22, 0, 7); x.fill(); x.fillStyle = "#000"; x.font = "28px Anton, Impact, sans-serif"; x.textAlign = "center"; x.fillText(i + 1, px + 26, py + 37); x.textAlign = "left";
    });
    x.fillStyle = "#8f8a7e"; x.font = "600 28px Inter, Arial, sans-serif"; x.fillText(cfg.SITE_HOST || location.host, 64, 1290);
    return new Promise(res => { try { cv.toBlob(b => res(b), "image/png"); } catch { res(null); } });
  };
  const posters = withPics ? await Promise.all(w.top.map(m => m.p ? loadImg(m.p) : null)) : [];
  return (await make(posters)) || (await make([])); // falls back to no pictures if the images can't be used
}

/* ---------- shareable lists ---------- */
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64d = s => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
async function shareListLink(name, ids) {
  if (!isPro()) return openPro("Sharing lists is part of UncutHoney Pro.");
  if (!ids.length) return toast("This list is empty");
  const items = ids.slice(0, 100).map(id => (db.items[id]?.k === "m" ? "m" : "s") + id);
  const url = location.origin + location.pathname + "#list/" + b64e(JSON.stringify({ n: name, i: items }));
  try { if (navigator.share) { await navigator.share({ title: `${name} · UncutHoney`, url }); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("List link copied"); } catch { prompt("Copy this link:", url); }
}
async function showSharedList(code) {
  const pg = $("#moviePage"); let data;
  try { data = JSON.parse(b64d(code)); } catch { pg.innerHTML = `<div class="sec"><div class="empty">This list link is broken.</div><p><a class="btn" href="#">Back to UncutHoney</a></p></div>`; return; }
  const ids = (data.i || []).filter(x => typeof x === "string" && /^[sm][\w-]{1,64}$/.test(x)).slice(0, 100), name = String(data.n || "Shared list").slice(0, 60);
  document.title = `${name} · UncutHoney`; window.scrollTo(0, 0); curPage = { shared: code };
  pg.innerHTML = `<section class="sec sharedhead"><a class="back" href="#">‹ Back to UncutHoney</a><p class="mut">A list shared on UncutHoney</p><h1 class="lh">${esc(name)}</h1><p class="mut">${ids.length} items</p><div class="myvote"><button class="btn" id="saveShared">${ICON.list}Save to my lists${isPro() ? "" : ` <span class="protag">${ICON.lock}PRO</span>`}</button></div></section><section class="sec"><div class="grid" id="sharedGrid">${skeletons(Math.min(ids.length, 12))}</div></section><div class="pad"></div>`;
  const items = (await Promise.all(ids.map(x => enqueue(() => tp((x[0] === "m" ? "/movies/" : "/scenes/") + x.slice(1))).then(d => d.data && Object.assign({ k: x[0] }, d.data)).catch(() => null)))).filter(Boolean);
  const g = $("#sharedGrid"); if (!g) return;
  g.innerHTML = items.map(m => card(m)).join("") || `<div class="empty">Nothing found.</div>`;
  $("#saveShared").onclick = () => {
    if (!isPro()) return openPro("Saving lists is part of UncutHoney Pro.");
    const k = "l" + Date.now().toString(36);
    db.lists[k] = { name, ids: items.map(m => String(m.id)), at: Date.now() };
    items.forEach(m => { const id = String(m.id); db.items[id] = Object.assign({ id }, db.items[id] || {}, MOV.get(id), { at: db.items[id]?.at || Date.now() }); });
    saveDb(); counts(); toast(`Saved “${name}” to your lists`);
  };
}

/* ---------- CSV export / import ---------- */
function exportCSV() {
  if (!isPro()) return openPro("Export to Excel is part of UncutHoney Pro.");
  const listsOf = id => Object.values(db.lists).filter(l => l.ids.includes(String(id))).map(l => l.name).join("; ");
  const rows = [["ThePornDB ID", "Type", "Title", "Studio", "Released", "Length (min)", "Status", "Liked", "My rating", "Watched on", "Rewatches", "Notes", "Lists", "Performers", "Tags", "Link"]];
  Object.values(db.items).forEach(m => rows.push([m.id, m.k === "m" ? "Movie" : "Scene", m.t, m.st || "", m.d || "", m.du ? Math.round(m.du / 60) : "", FLAG[m.w] || "", m.v === 1 ? "Liked" : m.v === -1 ? "Disliked" : "", m.my?.rating || "", m.my?.date || "", m.my?.rew || "", m.my?.notes || "", listsOf(m.id), (m.pf || []).join("; "), (m.g || []).join("; "), `https://theporndb.net/${m.k === "m" ? "movies" : "scenes"}/${m.id}`]));
  const csv = "﻿" + rows.map(r => r.map(v => { v = String(v ?? ""); return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(",")).join("\r\n");
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `uncuthoney-${todayStr()}.csv`);
}
function parseCSV(t) {
  const rows = []; let row = [], f = "", q = false;
  const sep = (t.split("\n")[0].match(/;/g) || []).length > (t.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else if (c !== "\r") f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
function statusOf(s) {
  s = String(s || "").toLowerCase();
  if (/to watch|want|later|queue|wish|plan|backlog/.test(s)) return "to";
  if (/watched|seen|done|finished|complete|viewed|played/.test(s)) return "seen";
  return "";
}
async function importCSV(file) {
  let rows;
  try { rows = parseCSV((await file.text()).replace(/^﻿/, "")); } catch { return toast("Couldn't read that file"); }
  const head = (rows.shift() || []).map(h => h.trim()), low = head.map(h => h.toLowerCase());
  const col = (...names) => { for (const n of names) { const i = low.indexOf(n.toLowerCase()); if (i >= 0) return i; } return -1; };
  const iT = col("Title", "Name", "Scene", "Scene Title"), iId = col("ThePornDB ID", "TPDB ID", "StashDB ID", "tpdb_id"), iK = col("Type");
  const iSt = col("Studio", "Site", "Network"), iY = col("Released", "Date", "Release Date");
  const iS = col("Status", "List", "Shelf"), iR = col("My rating", "Rating", "Rating100", "Score"), iD = col("Watched on", "Last Played", "Date Watched"), iV = col("Liked", "Favorite", "Favourite"), iN = col("Notes", "Details");
  const box = $("#listBox"); $("#listModal").hidden = false;
  if (iT < 0 && iId < 0) { box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Import</h2><p class="mut">This file doesn't look like a list of scenes. Use any CSV with a “Title” column (and optionally Studio, Date, Status, Rating). UncutHoney's own export works too.</p>`; return; }
  rows = rows.slice(0, 2000);
  const withStatus = iS >= 0 ? rows.filter(r => statusOf(r[iS])).length : 0;
  box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Import your scenes</h2><p>Found <b>${rows.length}</b> rows in <b>${esc(file.name)}</b>.${withStatus ? ` ${withStatus} have a status we understand and keep it.` : ""} Add ${withStatus ? "the others" : "them"} as:</p><div class="proacts"><button class="btn" data-imp="seen">${ICON.seen}Watched</button><button class="btn ghost" data-imp="to">${ICON.to}To watch</button></div><p class="small">Ratings, dates and notes go into your diary. Ratings out of 5 or 100 are converted to 10.</p>`;
  box.onclick = async e => {
    const b = e.target.closest("[data-imp]"); if (!b) return; box.onclick = null;
    const as = b.dataset.imp; let done = 0, ok = 0; const miss = [];
    box.innerHTML = `<h2 class="mh">Importing…</h2><div class="track big"><i id="impBar" style="width:0"></i></div><p class="mut" id="impTxt">Matching 0 of ${rows.length}</p>`;
    const val = (r, i) => (i >= 0 ? (r[i] || "").trim() : "");
    await Promise.all(rows.map(r => enqueue(async () => {
      let m = null; const title = val(r, iT), studio = val(r, iSt), date = (val(r, iY).match(/\d{4}-\d\d-\d\d/) || [""])[0];
      const isMovie = /movie/i.test(val(r, iK)), path = isMovie ? "/movies" : "/scenes";
      try {
        if (/^[\w-]{6,}$/.test(val(r, iId))) m = (await tp(`${path}/${val(r, iId)}`)).data;
        if (!m && title) {
          const n = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
          let d = await tp(path, { q: title, site: studio, per_page: 8 });
          if (!list(d).length && studio) d = await tp(path, { q: title, per_page: 8 });
          const L = list(d);
          m = L.find(x => n(x.title) === n(title) && (!date || (x.date || "").slice(0, 10) === date)) || L.find(x => n(x.title) === n(title)) || L[0] || null;
        }
      } catch {}
      if (m) {
        m.k = isMovie ? "m" : kindOf(m); remember(m); const id = String(m.id), cur = db.items[id] || {};
        let rating = parseFloat(val(r, iR).replace(",", ".")) || 0;
        if (rating > 10) rating = rating / 10; else if (rating > 0 && rating <= 5 && /5|star/i.test(head[iR] || "")) rating = rating * 2;
        rating = Math.max(0, Math.min(10, Math.round(rating)));
        const wd = (val(r, iD).match(/\d{4}-\d\d-\d\d/) || [""])[0], notes = val(r, iN).slice(0, 2000);
        const w = statusOf(val(r, iS)) || as;
        const patch = { w: w === "to" && cur.w === "seen" ? "seen" : w };
        if (/^(liked|yes|true|1)$/i.test(val(r, iV))) patch.v = 1; else if (/disliked/i.test(val(r, iV))) patch.v = -1;
        const my = Object.assign({}, cur.my || {}, rating ? { rating } : {}, wd && w === "seen" ? { date: wd } : {}, notes ? { notes } : {});
        if (Object.keys(my).length) patch.my = my;
        db.items[id] = Object.assign({ id }, cur, MOV.get(id), patch, { at: Date.now() }); ok++;
      } else miss.push(title + (studio ? ` (${studio})` : ""));
      done++;
      const bar = $("#impBar"); if (bar) { bar.style.width = done / rows.length * 100 + "%"; $("#impTxt").textContent = `Matching ${done} of ${rows.length}`; }
    })));
    saveDb(); counts(); renderList();
    box.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><h2 class="mh">Import finished</h2><p>Added <b>${ok}</b> items${withStatus ? "" : ` to <b>${FLAG[as]}</b>`}.</p>${miss.length ? `<details><summary>${miss.length} couldn't be matched</summary><p class="small">${miss.slice(0, 200).map(esc).join("<br>")}</p></details>` : ""}`;
  };
}

/* ---------- Pro settings (inside ⚙ Settings) ---------- */
function renderProSettings() {
  const box = $("#proSettings"); if (!box) return;
  if (!isPro()) { box.innerHTML = `<div class="diary locked"><div><b>Pro settings</b><span class="mut">Colour themes, pure black mode and a compact grid.</span></div><button type="button" class="btn ghost" data-open-pro>${ICON.lock} Pro</button></div>`; return; }
  box.innerHTML = `<h3 class="psh">Theme colour</h3><div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button type="button" class="sw${db.prefs.theme === k ? " on" : ""}" data-theme="${k}" style="--c:${t[0]}" aria-label="${k} theme" title="${k}"></button>`).join("")}</div>
    <label class="tog"><input type="checkbox" id="pOled" ${db.prefs.oled ? "checked" : ""}> Pure black background (saves battery on OLED phones)</label>
    <label class="tog"><input type="checkbox" id="pCompact" ${db.prefs.compact ? "checked" : ""}> Compact grid (more scenes, no titles)</label>`;
  box.onclick = e => { const t = e.target.closest("[data-theme]"); if (t) { db.prefs.theme = t.dataset.theme; saveDb(); applyPrefs(); $$(".sw", box).forEach(s => s.classList.toggle("on", s === t)); } };
  $("#pOled").onchange = e => { db.prefs.oled = e.target.checked; saveDb(); applyPrefs(); };
  $("#pCompact").onchange = e => { db.prefs.compact = e.target.checked; saveDb(); applyPrefs(); };
}

/* ---------- mouse drag scrolling for every row ---------- */
(() => {
  let el = null, x0 = 0, s0 = 0, dx = 0, moved = false;
  const SEL = ".rail,.row,.cast,.shots";
  document.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const t = e.target.closest(SEL); if (!t || t.scrollWidth <= t.clientWidth + 2) return;
    el = t; x0 = e.clientX; s0 = t.scrollLeft; moved = false;
  });
  document.addEventListener("pointermove", e => {
    if (!el) return;
    dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 6) { moved = true; el.classList.add("dragging"); }
    if (moved) { el.scrollLeft = s0 - dx; e.preventDefault(); }
  });
  const end = () => {
    if (!el) return; const t = el; el = null;
    if (!moved) return;
    t.classList.remove("dragging");
    if (t.id === "heroRail") { const w = t.clientWidth, n = t.children.length, i = Math.round(s0 / w) + (dx < -60 ? 1 : dx > 60 ? -1 : 0); t.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * w, behavior: "smooth" }); }
    setTimeout(() => { moved = false; }, 0);
  };
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  window.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  document.addEventListener("dragstart", e => { if (e.target.closest(SEL)) e.preventDefault(); });
})();

/* ---------- settings ---------- */
function openSettings() {
  $("#sSafe").checked = !!saved.safe;
  $("#setErr").hidden = true; $("#settingsModal").hidden = false;
  renderProSettings();
}
$("#openSettings").onclick = () => openSettings(false);
$("#sSafe").onchange = e => { saved.safe = e.target.checked; store.set(SKEY, saved); applySafe(); };
$("#settingsForm").onsubmit = e => { e.preventDefault(); $("#settingsModal").hidden = true; };

/* ---------- routing ---------- */
let homeScroll = 0, pendingScroll = null;
const ROUTE = /^#(scene|movie|performer|studio|list)\/([\w-]+)/;
function go(sec) {
  if (ROUTE.test(location.hash)) { pendingScroll = sec; location.hash = ""; }
  else $("#" + sec).scrollIntoView({ behavior: "smooth" });
}
$$("[data-go]").forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.go); });
function route() {
  if (!ageOk()) return;
  const r = location.hash.match(ROUTE);
  closeModals();
  if (r) {
    if (!$("#home").hidden) homeScroll = scrollY;
    $("#home").hidden = true; $("#moviePage").hidden = false;
    const [, kind, id] = r;
    if (kind === "scene") showScene(id, "s"); else if (kind === "movie") showScene(id, "m");
    else if (kind === "performer") showPerformer(id); else if (kind === "studio") showStudio(id); else showSharedList(id);
  } else {
    const wasPage = !$("#moviePage").hidden;
    $("#moviePage").hidden = true; $("#moviePage").innerHTML = ""; $("#home").hidden = false;
    document.title = "UncutHoney"; curPage = null; renderList();
    if (pendingScroll) { const s = pendingScroll; pendingScroll = null; requestAnimationFrame(() => $("#" + s).scrollIntoView()); }
    else if (wasPage) requestAnimationFrame(() => scrollTo(0, homeScroll));
  }
}
addEventListener("hashchange", route);

/* ---------- start ---------- */
let started = false;
async function start() {
  if (!ageOk()) return; // nothing loads before the 18+ screen is answered
  enter();
  applyPro(); revalidatePro(); fillAds();
  showTagChips(); renderAdv();
  loadHero(); spin(); loadMood(); browse(true); showPeople(true);
  if (!started) { started = true; route(); }
}
counts();
start();
})();
