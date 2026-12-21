/* Italian Tekeri – Cloudflare sunucusu (Pages _worker.js)
   Bağlantılar (Cloudflare'de ayarlı):
     DB         : D1 veritabanı
     SRC        : site dosyalarının kaynağı, {v} yerine commit gelir (jsDelivr)
     SRC2       : yedek kaynak (raw.githubusercontent), {v} yerine commit gelir
     VER        : varsayılan commit; veritabanındaki kv.ver varsa o kullanılır
     SETUP_CODE : admin panelinde ilk şifreyi belirlemek için kurulum kodu (gizli)
*/
const VERSION = "1";
const STATUSES = ["yeni", "hazirlaniyor", "yolda", "tamam", "iptal"];
const TYPES = {html:"text/html; charset=utf-8", js:"text/javascript; charset=utf-8", css:"text/css; charset=utf-8", json:"application/json; charset=utf-8", jpg:"image/jpeg", jpeg:"image/jpeg", png:"image/png", webp:"image/webp", svg:"image/svg+xml", ico:"image/x-icon", woff2:"font/woff2", txt:"text/plain; charset=utf-8", webmanifest:"application/manifest+json"};
const SEC = {"x-content-type-options":"nosniff", "referrer-policy":"strict-origin-when-cross-origin"};
const enc = new TextEncoder();

const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), {status, headers:{"content-type":"application/json; charset=utf-8", "cache-control":"no-store", ...SEC, ...h}});
const err = (m, status = 400) => json({error:m}, status);
const ipOf = req => (req.headers.get("x-nf-client-connection-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("cf-connecting-ip") || "0").slice(0, 64);
const str = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, n);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const b64u = s => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const ub64u = s => atob(s.replace(/-/g, "+").replace(/_/g, "/"));
function same(a, b){ a = String(a); b = String(b); if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0 }

/* ---------- veritabanı ---------- */
let ready = false;
async function init(env){
  if (ready) return;
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, t INTEGER)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, no TEXT, cno TEXT UNIQUE, created INTEGER, updated INTEGER, status TEXT, total INTEGER, name TEXT, phone TEXT, type TEXT, body TEXT, ip TEXT)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS orders_created ON orders(created)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS imgs (id TEXT PRIMARY KEY, ct TEXT, data BLOB, created INTEGER)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS hits (ip TEXT, kind TEXT, t INTEGER)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS hits_i ON hits(ip, kind, t)")
  ]);
  ready = true;
}
const kget = async (env, k) => { const r = await env.DB.prepare("SELECT v FROM kv WHERE k=?").bind(k).first(); return r ? r.v : null };
const kset = (env, k, v) => env.DB.prepare("INSERT INTO kv (k,v,t) VALUES (?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, t=excluded.t").bind(k, v, Date.now()).run();

/* basit hız sınırı */
async function limited(env, ip, kind, max, ms){
  const since = Date.now() - ms;
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM hits WHERE ip=? AND kind=? AND t>?").bind(ip, kind, since).first();
  return (r ? r.n : 0) >= max;
}
const hit = (env, ip, kind) => env.DB.prepare("INSERT INTO hits (ip,kind,t) VALUES (?,?,?)").bind(ip, kind, Date.now()).run();
async function sweep(env){ if (Math.random() < 0.03) await env.DB.prepare("DELETE FROM hits WHERE t<?").bind(Date.now() - 86400000).run() }

/* ---------- şifre ve oturum ---------- */
async function pbkdf2(pass, saltHex, iter){
  const key = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  const salt = new Uint8Array(saltHex.match(/../g).map(h => parseInt(h, 16)));
  return hex(await crypto.subtle.deriveBits({name:"PBKDF2", hash:"SHA-256", salt, iterations:iter}, key, 256));
}
async function hmac(secret, msg){
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC", hash:"SHA-256"}, false, ["sign"]);
  return b64u(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(msg)))));
}
async function secretOf(env){ let s = await kget(env, "secret"); if (!s){ s = rnd(32); await kset(env, "secret", s) } return s }
async function getAuth(env){ const a = await kget(env, "auth"); return a ? JSON.parse(a) : null }
async function makeToken(env, auth){
  const payload = b64u(JSON.stringify({exp:Date.now() + 30 * 86400000, pv:auth.pv || 1}));
  return payload + "." + await hmac(await secretOf(env), payload);
}
async function authed(req, env){
  const h = req.headers.get("authorization") || "";
  const tok = h.startsWith("Bearer ") ? h.slice(7) : "";
  const [p, sig] = tok.split(".");
  if (!p || !sig) return false;
  if (!same(sig, await hmac(await secretOf(env), p))) return false;
  let o; try{ o = JSON.parse(ub64u(p)) }catch(e){ return false }
  if (!o || o.exp < Date.now()) return false;
  const auth = await getAuth(env);
  return !!auth && (auth.pv || 1) === o.pv;
}
async function setPass(env, pass, prev){
  const salt = rnd(16), iter = 100000;
  const auth = {salt, iter, hash:await pbkdf2(pass, salt, iter), pv:(prev && prev.pv || 0) + 1};
  await kset(env, "auth", JSON.stringify(auth));
  return auth;
}

/* ---------- menü verisi ---------- */
let dataCache = null;
async function getData(env){
  if (dataCache && Date.now() - dataCache.t < 3000) return dataCache;
  const [d, r] = await Promise.all([kget(env, "data"), kget(env, "rev")]);
  dataCache = {t:Date.now(), data:d ? JSON.parse(d) : null, raw:d, rev:+(r || 0)};
  return dataCache;
}
function checkData(d){
  if (!d || typeof d !== "object" || !d.settings || !Array.isArray(d.groups) || !Array.isArray(d.menus)) return "Menü verisi eksik.";
  return "";
}

/* ---------- siparişler ---------- */
function cleanOrder(b){
  const items = Array.isArray(b.items) ? b.items.slice(0, 80).map(i => ({n:str(i.n, 120), d:(Array.isArray(i.d) ? i.d : []).slice(0, 12).map(x => str(x, 160)), p:Math.max(0, Math.min(100000, Math.round(+i.p || 0))), q:Math.max(1, Math.min(99, Math.round(+i.q || 1)))})).filter(i => i.n) : [];
  const f = b.form || {};
  const form = {name:str(f.name, 80), phone:str(f.phone, 24), addr:str(f.addr, 400), note:str(f.note, 400), type:f.type === "Gel al" ? "Gel al" : "Paket servis", pay:f.pay === "Kredi kartı" ? "Kredi kartı" : "Nakit"};
  const total = items.reduce((a, i) => a + i.p * i.q, 0);
  return {items, form, total};
}

/* ---------- API ---------- */
async function api(req, env, ctx, url){
  await init(env);
  const p = url.pathname, m = req.method, ip = ipOf(req);

  if (p === "/api/data" && m === "GET"){
    const d = await getData(env);
    return json({data:d.data, rev:d.rev});
  }

  if (p === "/api/order" && m === "POST"){
    if (+(req.headers.get("content-length") || 0) > 40000) return err("Sipariş çok büyük.", 413);
    if (await limited(env, ip, "order", 40, 600000)) return err("Çok fazla deneme, biraz sonra tekrar deneyin.", 429);
    let b; try{ b = await req.json() }catch(e){ return err("Geçersiz istek.") }
    const o = cleanOrder(b);
    if (!o.items.length) return err("Sepet boş.");
    const cno = str(b.cno, 40) || "c" + rnd(8);
    const now = Date.now(), body = JSON.stringify(o);
    const ex = await env.DB.prepare("SELECT id, no FROM orders WHERE cno=?").bind(cno).first();
    if (ex){
      await env.DB.prepare("UPDATE orders SET updated=?, total=?, name=?, phone=?, type=?, body=? WHERE id=?").bind(now, o.total, o.form.name, o.form.phone, o.form.type, body, ex.id).run();
      return json({no:ex.no});
    }
    const r = await env.DB.prepare("INSERT INTO orders (cno, created, updated, status, total, name, phone, type, body, ip) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(cno, now, now, "yeni", o.total, o.form.name, o.form.phone, o.form.type, body, ip).run();
    const id = r.meta.last_row_id, no = "IT-" + (1000 + id);
    await env.DB.prepare("UPDATE orders SET no=? WHERE id=?").bind(no, id).run();
    ctx.waitUntil(Promise.all([hit(env, ip, "order"), sweep(env)]));
    return json({no});
  }

  /* ---- admin ---- */
  if (p === "/api/admin/state" && m === "GET"){
    return json({setup:!(await getAuth(env)), canSetup:!!env.SETUP_CODE});
  }
  if (p === "/api/admin/setup" && m === "POST"){
    if (await getAuth(env)) return err("Şifre zaten belirlenmiş.", 409);
    if (await limited(env, ip, "login", 8, 900000)) return err("Çok fazla deneme. 15 dakika sonra tekrar deneyin.", 429);
    const b = await req.json().catch(() => ({}));
    if (!env.SETUP_CODE || !same(str(b.code, 80).trim(), env.SETUP_CODE)){ await hit(env, ip, "login"); return err("Kurulum kodu hatalı.", 403) }
    const pass = str(b.password, 200);
    if (pass.length < 6) return err("Şifre en az 6 karakter olmalı.");
    const auth = await setPass(env, pass, null);
    return json({token:await makeToken(env, auth)});
  }
  if (p === "/api/admin/login" && m === "POST"){
    const auth = await getAuth(env);
    if (!auth) return err("Önce şifre belirleyin.", 409);
    if (await limited(env, ip, "login", 8, 900000)) return err("Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.", 429);
    const b = await req.json().catch(() => ({}));
    const h = await pbkdf2(str(b.password, 200), auth.salt, auth.iter);
    if (!same(h, auth.hash)){ await hit(env, ip, "login"); return err("Şifre hatalı.", 403) }
    return json({token:await makeToken(env, auth)});
  }

  if (!p.startsWith("/api/admin/")) return err("Bulunamadı.", 404);
  if (!(await authed(req, env))) return err("Oturum süresi doldu, tekrar giriş yapın.", 401);

  if (p === "/api/admin/password" && m === "POST"){
    const b = await req.json().catch(() => ({}));
    const auth = await getAuth(env);
    if (!same(await pbkdf2(str(b.old, 200), auth.salt, auth.iter), auth.hash)) return err("Mevcut şifre hatalı.", 403);
    const np = str(b.password, 200);
    if (np.length < 6) return err("Yeni şifre en az 6 karakter olmalı.");
    const a2 = await setPass(env, np, auth);
    return json({token:await makeToken(env, a2)});
  }
  if (p === "/api/admin/data" && m === "PUT"){
    const txt = await req.text();
    if (txt.length > 900000) return err("Veri çok büyük.", 413);
    let b; try{ b = JSON.parse(txt) }catch(e){ return err("Geçersiz veri.") }
    const bad = checkData(b.data); if (bad) return err(bad);
    const cur = await getData(env);
    if (typeof b.rev === "number" && b.rev !== cur.rev) return err("Menü başka bir cihazdan değiştirilmiş. Sayfayı yenileyip tekrar deneyin.", 409);
    const rev = cur.rev + 1;
    await env.DB.batch([
      env.DB.prepare("INSERT INTO kv (k,v,t) VALUES ('data',?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, t=excluded.t").bind(JSON.stringify(b.data), Date.now()),
      env.DB.prepare("INSERT INTO kv (k,v,t) VALUES ('rev',?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, t=excluded.t").bind(String(rev), Date.now())
    ]);
    dataCache = null;
    return json({ok:true, rev});
  }
  if (p === "/api/admin/orders" && m === "GET"){
    const days = Math.max(1, Math.min(60, +url.searchParams.get("days") || 2));
    const since = Date.now() - days * 86400000;
    const r = await env.DB.prepare("SELECT id, no, created, updated, status, total, name, phone, type, body FROM orders WHERE created>? ORDER BY id DESC LIMIT 400").bind(since).all();
    return json({orders:r.results.map(o => ({...o, body:JSON.parse(o.body || "{}")})), now:Date.now()});
  }
  let mm;
  if ((mm = /^\/api\/admin\/orders\/(\d+)$/.exec(p))){
    if (m === "PATCH"){
      const b = await req.json().catch(() => ({}));
      if (!STATUSES.includes(b.status)) return err("Geçersiz durum.");
      await env.DB.prepare("UPDATE orders SET status=?, updated=? WHERE id=?").bind(b.status, Date.now(), +mm[1]).run();
      return json({ok:true});
    }
    if (m === "DELETE"){ await env.DB.prepare("DELETE FROM orders WHERE id=?").bind(+mm[1]).run(); return json({ok:true}) }
  }
  if (p === "/api/admin/img" && m === "POST"){
    const fd = await req.formData();
    const full = fd.get("full"), thumb = fd.get("thumb");
    if (!full || typeof full === "string") return err("Görsel bulunamadı.");
    const ok = t => /^image\/(jpeg|png|webp)$/.test(t);
    if (!ok(full.type) || (thumb && !ok(thumb.type))) return err("Yalnızca JPG, PNG veya WEBP yüklenebilir.");
    if (full.size > 1800000 || (thumb && thumb.size > 900000)) return err("Görsel çok büyük.", 413);
    const id = Date.now().toString(36) + rnd(4), now = Date.now();
    const st = [env.DB.prepare("INSERT INTO imgs (id, ct, data, created) VALUES (?,?,?,?)").bind(id, full.type, await full.arrayBuffer(), now)];
    if (thumb && typeof thumb !== "string") st.push(env.DB.prepare("INSERT INTO imgs (id, ct, data, created) VALUES (?,?,?,?)").bind(id + "-k", thumb.type, await thumb.arrayBuffer(), now));
    await env.DB.batch(st);
    return json({url:"/u/" + id, thumb:!!thumb});
  }
  return err("Bulunamadı.", 404);
}

/* ---------- yüklenen görseller ---------- */
async function upImg(req, env, ctx, url){
  const id = url.pathname.slice(3);
  if (!/^[a-z0-9]{6,30}(-k)?$/.test(id)) return new Response("Bulunamadı", {status:404});
  const cache = caches.default, key = new Request(url.origin + "/u/" + id);
  let res = await cache.match(key);
  if (res) return res;
  await init(env);
  let row = await env.DB.prepare("SELECT ct, data FROM imgs WHERE id=?").bind(id).first();
  if (!row && id.endsWith("-k")) row = await env.DB.prepare("SELECT ct, data FROM imgs WHERE id=?").bind(id.slice(0, -2)).first();
  if (!row) return new Response("Bulunamadı", {status:404});
  res = new Response(row.data instanceof ArrayBuffer ? row.data : new Uint8Array(row.data), {headers:{"content-type":row.ct, "cache-control":"public, max-age=31536000, immutable", ...SEC}});
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

/* ---------- statik dosyalar ---------- */
const ALLOW = /^\/(index\.html|app\.js|data\.js|admin\/index\.html|admin\/admin\.js|img\/[a-z0-9-]+\.(jpg|png|webp|svg)|fonts\/[a-z0-9-]+\.woff2|robots\.txt)$/;
let verCache = null;
async function siteVer(env){
  if (verCache && Date.now() - verCache.t < 30000) return verCache.v;
  let v = null;
  try{ await init(env); v = await kget(env, "ver") }catch(e){}
  v = v || env.VER || "dev";
  verCache = {t:Date.now(), v};
  return v;
}
async function upstream(env, path, ctx){
  const ver = await siteVer(env);
  const cache = caches.default, key = new Request("https://it-cache.invalid/" + ver + path);
  let r = await cache.match(key);
  if (r) return r;
  for (const base of [env.SRC, env.SRC2].filter(Boolean).map(s => s.replace("{v}", ver))){
    try{
      const u = await fetch(base.replace(/\/$/, "") + path, {cf:{cacheTtl:86400, cacheEverything:true}});
      if (u.ok){
        const ext = path.split(".").pop();
        r = new Response(u.body, {headers:{"content-type":TYPES[ext] || "application/octet-stream", "cache-control":"public, max-age=31536000"}});
        ctx.waitUntil(cache.put(key, r.clone()));
        return r;
      }
    }catch(e){}
  }
  return null;
}
async function stat(req, env, ctx, url){
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("İzin verilmiyor", {status:405});
  let path = url.pathname;
  if (path === "/" || path === "/index.html") path = "/index.html";
  else if (path === "/admin" || path === "/admin/" || path === "/admin/index.html"){ if (path === "/admin") return new Response(null, {status:301, headers:{location:"/admin/"}}); path = "/admin/index.html" }
  if (!ALLOW.test(path)) return notFound();
  const r = await upstream(env, path, ctx);
  if (!r) return path === "/index.html" ? new Response("Site geçici olarak yüklenemedi, lütfen biraz sonra tekrar deneyin.", {status:503, headers:{"content-type":"text/plain; charset=utf-8"}}) : notFound();
  const ext = path.split(".").pop(), ver = (await siteVer(env)).slice(0, 10);
  if (ext === "html"){
    let html = await r.text();
    html = html.replace(/(src|href)="(app\.js|data\.js|admin\.js)"/g, `$1="$2?v=${ver}"`);
    // Görseller ve yazı tipleri doğrudan CDN'den (jsDelivr) yüklenir: ön yüz (Netlify) kotası harcanmaz.
    const cdnT = env.CDN || (/^https:\/\//.test(env.SRC || "") ? env.SRC : ""), cdn = cdnT ? cdnT.replace("{v}", await siteVer(env)).replace(/\/$/, "") : "";
    if (cdn) html = html.replace(/(src|href)="(img|fonts)\//g, `$1="${cdn}/$2/`).replace(/url\((['"]?)(img|fonts)\//g, `url($1${cdn}/$2/`);
    if (path === "/index.html"){
      let inject = cdn ? `<script>window.__IMG=${JSON.stringify(cdn + "/img/")}</script>` : "";
      try{ await init(env); const d = await getData(env); if (d.raw) inject += `<script>window.__D=${d.raw.replace(/</g, "\\u003c")}</script>` }catch(e){}
      html = html.replace("<!--IT_DATA-->", inject);
    }
    const h = {"content-type":TYPES.html, "cache-control":"no-cache", ...SEC};
    if (path.startsWith("/admin/")){ h["x-frame-options"] = "DENY"; h["x-robots-tag"] = "noindex"; h["cache-control"] = "no-store" }
    return new Response(html, {headers:h});
  }
  const h = new Headers(r.headers);
  for (const k in SEC) h.set(k, SEC[k]);
  h.set("cache-control", /^(js)$/.test(ext) && !url.search ? "public, max-age=300" : /^(woff2|js)$/.test(ext) ? "public, max-age=31536000, immutable" : "public, max-age=86400");
  return new Response(req.method === "HEAD" ? null : r.body, {headers:h});
}
function notFound(){
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sayfa bulunamadı</title><body style="font-family:system-ui;text-align:center;padding:60px 20px"><h1 style="color:#D62329">Sayfa bulunamadı</h1><p><a href="/" style="color:#D62329;font-weight:700">Menüye dön</a></p>`, {status:404, headers:{"content-type":TYPES.html, ...SEC}});
}

export default {
  async fetch(req, env, ctx){
    const url = new URL(req.url);
    try{
      if (url.pathname.startsWith("/api/")) return await api(req, env, ctx, url);
      if (url.pathname.startsWith("/u/")) return await upImg(req, env, ctx, url);
      return await stat(req, env, ctx, url);
    }catch(e){
      return url.pathname.startsWith("/api/") ? err("Sunucu hatası: " + (e && e.message || e), 500) : new Response("Bir hata oluştu, lütfen sayfayı yenileyin.", {status:500, headers:{"content-type":"text/plain; charset=utf-8"}});
    }
  }
};
