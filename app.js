/* Italian Tekeri – sipariş sitesi */
(function(){
"use strict";
/* ===== veri ===== */
const RAW = window.__D || window.DEFAULT_DATA;
const D = JSON.parse(JSON.stringify(RAW));
const S = D.settings || {};
const SZ = {};
Object.keys(D.sizes || {}).forEach(k => SZ[k] = [D.sizes[k].l, D.sizes[k].s]);
const live = x => x && x.on !== false;
const DRS = D.drinkSizes || [];
const drSize = dr => dr === "k" ? DRS[0] : dr === "s" ? DRS[1] : null;

/* ===== yardımcılar ===== */
const $ = id => document.getElementById(id);
const fmt = n => Number(n || 0).toLocaleString("tr-TR") + " ₺";
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const EN = n => /Margarita|Special|Mix|Yumi/.test(n) ? ' lang="en"' : "";
const ENW = t => String(t).replace(/(Medium|medium)/g, '<span lang="en">$1</span>');
/* büyük harfte marka adları PEPSİ / LİPTON gibi görünmesin */
const ENB = t => esc(t).replace(/\b(Pepsi|Lipton|Ice|Tea|Sprite|Light|Zero|Max|Cola|Fanta|Schweppes|Nestea|Fuse|Cappy)\b/g, '<span lang="en">$1</span>');
const isUrl = s => /^(\/|https?:|data:)/.test(s || "");
const IB = window.__IMG || "img/";
const K = n => !n ? IB + "hero-k.jpg" : isUrl(n) ? (/^\/u\//.test(n) ? n + "-k" : n) : `${IB}${n}-k.jpg`;
const F = n => !n ? IB + "hero.jpg" : isUrl(n) ? n : `${IB}${n}.jpg`;
const tel = s => "+90" + String(s || "").replace(/\D/g, "").replace(/^90/, "").replace(/^0/, "");
const T = s => String(s || "").replace(/\{tel\}/g, S.phone || "");
const waNum = () => String(S.whatsapp || "").replace(/\D/g, "").replace(/^0/, "90");
const hm = s => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(s || "").trim()); return m ? (+m[1]) * 60 + (+m[2]) : null };
const hText = s => String(s || "").replace(":", ".");

/* ===== açık / kapalı ===== */
function nowMin(){
  try{
    const p = new Intl.DateTimeFormat("en-GB", {timeZone:"Europe/Istanbul", hour:"2-digit", minute:"2-digit", hourCycle:"h23"}).formatToParts(new Date());
    return (+p.find(x => x.type === "hour").value) * 60 + (+p.find(x => x.type === "minute").value);
  }catch(e){ const d = new Date(); return d.getHours() * 60 + d.getMinutes() }
}
function isOpen(){
  const o = hm(S.open), c = hm(S.close);
  if (o == null || c == null || o === c) return true;
  const n = nowMin();
  return o < c ? (n >= o && n < c) : (n >= o || n < c);
}
function orderBlock(){
  if (S.ordering === false) return S.closedMsg || "Şu an online sipariş almıyoruz.";
  if (S.hoursLock !== false && !isOpen()) return `Şu an kapalıyız. Sipariş saatlerimiz ${hText(S.open)} – ${hText(S.close)}. Açılış saatinde siparişini gönderebilirsin.`;
  return "";
}

/* ===== katalog ===== */
const P = {};
const GROUPS = (D.groups || []).filter(live);
GROUPS.forEach(g => g.items.filter(live).forEach(it => {
  P[it.id] = {id:it.id, kind:"pizza", group:g.id, n:it.n, d:it.d, img:it.img, badge:it.badge, out:!!it.out,
    opts:Object.keys(SZ).filter(k => g.prices && g.prices[k] > 0).map(k => ({k, l:SZ[k][0], s:SZ[k][1], p:+g.prices[k]})), def:Object.keys(SZ).find(k => g.prices && g.prices[k] > 0)};
}));
const FIRSAT = (D.firsat || []).filter(live);
FIRSAT.forEach(f => P[f.id] = {id:f.id, kind:"side", n:f.n, d:f.d, img:f.img, price:+f.p, opts:null, badge:f.tag, out:!!f.out, firsat:true});
const sideOk = a => { const o = (a.o || []).filter(x => x && x.l && x.p > 0); return o.length > 0 || +a.p > 0 };
const APAR = (D.aparatif || []).filter(live);
const TATLI = (D.tatli || []).filter(a => live(a) && a.n && sideOk(a));
APAR.concat(TATLI).forEach(a => {
  const o = (a.o || []).filter(x => x && x.l && x.p > 0);
  P[a.id] = {id:a.id, kind:"side", n:a.n, d:a.d, img:a.img, price:+a.p, out:!!a.out, opts:o.length ? o.map(x => ({k:x.l, l:x.l, s:"", p:+x.p})) : null, def:o.length ? o[0].l : null};
});
const MENUS = (D.menus || []).filter(live);
const MBY = {}; MENUS.forEach(m => MBY[m.id] = m);
const DRINKS = (D.drinks || []).filter(live);
/* boy başına durum: "on" satışta, "out" tükendi, "off" bu boyda satılmıyor */
const zst = (d, i) => d.out ? "out" : (d.zs && d.zs[i]) || "on";
/* boy başına fotoğraf: kutu ve 1 L ayrı fotoğraf olabilir, yoksa içeceğin fotoğrafı */
const zim = (d, i) => (d.zi && d.zi[i]) || d.img || "kola";
const OTHERS = (D.others || []).filter(live);
const SAUCES = (D.sauces || []).filter(live);
const SAUCE_OK = SAUCES.filter(s => !s.out);

/* ===== durum ===== */
let state = {cart:[], form:{name:"", phone:"", addr:"", note:"", type:"Paket servis", pay:"Nakit"}, no:"", ck:"", sent:""};
const save = () => { try{ localStorage.setItem("it_v4", JSON.stringify(state)) }catch(e){} };
const newNo = () => "IT-" + String(Date.now()).slice(-5);
const newCk = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const count = () => state.cart.reduce((a, c) => a + c.q, 0);
const total = () => state.cart.reduce((a, c) => a + c.q * c.p, 0);
const types = () => { const t = []; if (S.delivery !== false) t.push("Paket servis"); if (S.pickup !== false) t.push("Gel al"); return t.length ? t : ["Gel al"] };

/* ===== kartlar ===== */
const outB = x => x.out ? `<span class="badge so">Tükendi</span>` : "";
function pizzaCard(p){
  const min = p.opts.length ? Math.min(...p.opts.map(o => o.p)) : 0;
  return `<article class="card${p.out ? " is-out" : ""}" ${p.out ? "" : `data-open="${p.id}" tabindex="0"`} aria-label="${esc(p.n)}, ${min} TL'den başlayan fiyatlarla">
    <div class="im"><img src="${K(p.img)}" alt="${esc(p.n)}" loading="lazy" width="600" height="600">${p.out ? outB(p) : p.badge ? `<span class="badge${p.badge === "Acılı" ? " r" : ""}">${esc(p.badge)}</span>` : ""}</div>
    <div class="bd"><h3${EN(p.n)}>${esc(p.n)}</h3><p class="ds">${esc(p.d)}</p>
    <div class="ft"><span class="price">${min}₺<small>'den</small></span>${p.out ? `<span class="only">Tükendi</span>` : `<button class="add" type="button" data-open="${p.id}">Seç</button>`}</div></div>
  </article>`;
}
function firsatCard(f){
  const online = S.firsatOnline === true && !f.out;
  return `<article class="card fr-card${f.out ? " is-out" : ""}" ${online ? `data-direct="${f.id}" tabindex="0"` : ""} aria-label="${esc(f.n)}, ${f.p} TL">
    <div class="im"><img src="${K(f.img)}" alt="${esc(f.n)}" loading="lazy" width="600" height="600">${f.out ? outB(f) : f.tag ? `<span class="badge">${esc(f.tag)}</span>` : ""}</div>
    <div class="bd"><h3>${esc(f.n)}</h3><p class="ds">${esc(f.d)}</p>
    <div class="ft"><span class="price">${f.p}₺</span>${f.out ? `<span class="only">Tükendi</span>` : online ? `<button class="add" type="button" data-direct="${f.id}">Ekle</button>` : `<span class="only">${esc(S.firsatLabel || "Salon ve gel-al")}</span>`}</div></div>
  </article>`;
}
function sideCard(p){
  const min = p.opts ? Math.min(...p.opts.map(o => o.p)) : p.price;
  const act = p.opts ? `data-open="${p.id}"` : `data-direct="${p.id}"`;
  return `<article class="card${p.out ? " is-out" : ""}" ${p.out ? "" : act + ' tabindex="0"'} aria-label="${esc(p.n)}, ${min} TL">
    <div class="im"><img src="${K(p.img)}" alt="${esc(p.n)}" loading="lazy" width="600" height="600">${p.out ? outB(p) : ""}</div>
    <div class="bd"><h3${EN(p.n)}>${esc(p.n)}</h3><p class="ds">${esc(p.d)}${p.opts ? " · " + p.opts.map(o => o.l).join(" / ") : ""}</p>
    <div class="ft"><span class="price">${min}₺${p.opts ? "<small>'den</small>" : ""}</span>${p.out ? `<span class="only">Tükendi</span>` : `<button class="add" type="button" ${act}>${p.opts ? "Seç" : "Ekle"}</button>`}</div></div>
  </article>`;
}
function campCard(m){
  return `<article class="card${m.out ? " is-out" : ""}" ${m.out ? "" : `data-camp="${m.id}" tabindex="0"`} aria-label="${esc(m.n)}, ${m.p} TL">
    <div class="im"><img src="${K(m.img)}" alt="${esc(m.n)}" loading="lazy" width="600" height="600">${m.out ? outB(m) : m.tag ? `<span class="badge${m.big ? " bb" : ""}">${esc(m.tag)}</span>` : ""}</div>
    <div class="bd"><h3${EN(m.n)}>${ENW(esc(m.n))}</h3><p class="ds">${esc(m.inc)}</p>
    <div class="ft"><span class="price">${m.p}₺</span>${m.out ? `<span class="only">Tükendi</span>` : `<button class="add" type="button" data-camp="${m.id}">${(m.pz || []).length || m.dr ? "Seç" : "Ekle"}</button>`}</div></div>
  </article>`;
}
const bnr = (img, title, sub, extra = "", style = "") => `<div class="sec-h bn" style="--bi:url('${F(img)}')${style}"><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(T(sub))}</p>` : ""}</div>${extra}</div>`;

function render(){
  const B = S.banners || {};
  /* kampanyalar */
  let k = "";
  if (FIRSAT.length) k += bnr(B.firsat || "hero", S.firsatTitle || "Fırsat tekerler", S.firsatNote) + `<div class="grid" id="g-firsat">${FIRSAT.map(firsatCard).join("")}</div>`;
  if (MENUS.length) k += bnr(B.menus || "sucuklu-tepsi", S.menusTitle || "Teker menüler", S.menusNote, "", FIRSAT.length ? ";margin-top:44px" : "") + `<div class="grid g5" id="g-camps">${MENUS.map(campCard).join("")}</div>`;
  $("kampanyalar").querySelector(".wrap").innerHTML = k;
  $("kampanyalar").hidden = !k;
  /* pizzalar */
  $("pizzalar").innerHTML = GROUPS.map(g => {
    const items = g.items.filter(live).map(it => P[it.id]);
    if (!items.length) return "";
    const sizes = `<div class="sizes">${Object.keys(SZ).filter(s => g.prices[s] > 0).map(s => `<span>${SZ[s][0]} ${SZ[s][1]} <b>${g.prices[s]} ₺</b></span>`).join("")}</div>`;
    return `<section class="sec" id="${esc(g.id)}"><div class="wrap">${bnr(g.banner || "karisik", g.title, g.sub, sizes)}<div class="grid">${items.map(pizzaCard).join("")}</div></div></section>`;
  }).join("");
  /* aparatif */
  $("aparatif").hidden = !APAR.length;
  $("aparatif").querySelector(".wrap").innerHTML = APAR.length ? bnr(B.aparatif || "citir-mix", "Aparatifler", S.aparatifNote) + `<div class="grid">${APAR.map(a => sideCard(P[a.id])).join("")}</div>` : "";
  /* tatlı */
  $("tatli").hidden = !TATLI.length;
  $("tatli").querySelector(".wrap").innerHTML = TATLI.length ? bnr(B.tatli || "sufle", S.tatliTitle || "Tatlılar", S.tatliNote) + `<div class="grid">${TATLI.map(a => sideCard(P[a.id])).join("")}</div>` : "";
  /* içecek: her içecek ve her boy ayrı kart (kutu, 1 L, sonra ayran / soda / su) */
  const ds = DRS.map((z, i) => ({...z, i})).filter(z => z && z.p > 0);
  const tag = S.drinkTag !== false;
  const dCard = (n, v, p, im, out, lab, bd) => {
    const a = `data-drink="${esc(n)}|${esc(v)}|${p}" data-im="${esc(im)}"`;
    return `<article class="card dk${out ? " is-out" : ""}" ${out ? "" : a} aria-label="${esc(lab)}, ${p} TL">
    <div class="im"><img src="${K(im)}" alt="${esc(lab)}" loading="lazy" width="600" height="600">${bd ? `<span class="badge">${esc(bd)}</span>` : ""}</div>
    <div class="bd"><h3>${ENB(n)}</h3><div class="ft"><span class="price">${p}₺</span>${out ? `<span class="only">Tükendi</span>` : `<button class="add" type="button" ${a} aria-label="${esc(lab)} ekle, ${p} TL">Ekle</button>`}</div></div>
  </article>`;
  };
  const cards = ds.map(z => DRINKS.filter(d => zst(d, z.i) !== "off").map(d => dCard(d.n, z.l, z.p, zim(d, z.i), zst(d, z.i) === "out", `${d.n} ${z.l}`, tag ? z.s : "")).join("")).join("")
    + OTHERS.map(o => dCard(o.n, "", o.p, o.img || "ice-tea", !!o.out, o.n, "")).join("");
  $("icecek").querySelector(".wrap").innerHTML = cards ? bnr(B.icecek || "kola", S.icecekTitle || "İçecekler", S.icecekNote || "Pizzanın yanına soğuk içecekler.") + `<div class="grid dg">${cards}</div>` : "";
  const icOk = !!cards;
  $("icecek").hidden = !icOk;
  /* sos */
  $("sos-ban").src = K(B.sos || "soslar");
  $("l-sos").innerHTML = SAUCES.map(s => `<div class="li${s.out ? " is-out" : ""}"><b>${esc(s.n)}</b><span class="op">${s.out ? `<span class="pill off">Tükendi</span>` : `<button class="pill" type="button" data-drink="${esc(s.n)}||${s.p}" data-im="soslar">Ekle <strong>${s.p} ₺</strong></button>`}</span></div>`).join("");
  $("sos").hidden = !SAUCES.length;
  /* sekmeler ve kategoriler */
  const secs = [["kampanyalar", "Kampanyalar", !!k]].concat(GROUPS.filter(g => g.items.some(live)).map(g => [g.id, g.title.split(" ").map(w => w.replace(/^./, c => c.toLocaleUpperCase("tr"))).join(" "), true]), [["aparatif", "Aparatifler", APAR.length > 0], ["tatli", "Tatlılar", TATLI.length > 0], ["icecek", "İçecekler", icOk], ["sos", "Soslar", SAUCES.length > 0]]).filter(x => x[2]);
  $("tabs").innerHTML = secs.map(([id, t]) => `<a href="#${id}" data-t="${id}">${esc(t)}</a>`).join("");
  document.querySelectorAll(".cats a").forEach(a => { const id = a.getAttribute("href").slice(1); a.hidden = !document.getElementById(id) || document.getElementById(id).hidden });
  document.querySelectorAll('.foot li a[href^="#"]').forEach(a => { const el = document.getElementById(a.getAttribute("href").slice(1)); if (el && el.tagName === "SECTION") a.parentNode.hidden = el.hidden });
}

/* ===== afiş ===== */
function renderSlides(){
  const list = (D.slides || []).filter(live);
  const btn = s => {
    if (s.btn === "call") return `<a class="btn btn-yel js-call" href="tel:${tel(S.phone)}" data-num="${esc(S.phone)}">${esc(s.label || "Ara: " + S.phone)}</a>`;
    if (s.btn === "menu" && MBY[s.menu] && !MBY[s.menu].out) return `<button class="btn btn-yel" type="button" data-camp="${esc(s.menu)}">${esc(s.label || "Sepete ekle")}</button>`;
    if (s.btn === "menu" && P[s.menu] && !P[s.menu].out) return `<button class="btn btn-yel" type="button" ${P[s.menu].kind === "pizza" || P[s.menu].opts ? `data-open="${esc(s.menu)}"` : `data-direct="${esc(s.menu)}"`}>${esc(s.label || "Sepete ekle")}</button>`;
    if (s.btn === "link") return `<a class="btn btn-yel" href="${esc(s.href || "#kampanyalar")}">${esc(s.label || "Menüyü gör")}</a>`;
    return "";
  };
  $("track").innerHTML = list.map((s, i) => `<article class="slide ${esc(s.style || "s1")}" aria-label="${i + 1} / ${list.length}">
    <div class="pic"><img src="${F(s.img)}" width="900" height="900" alt="${esc(s.title)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></div>
    <div class="txt">${s.tag ? `<span class="tag">${esc(s.tag)}</span>` : ""}<h2${s.big ? ' class="cm2"' : ""}>${ENW(esc(s.title))}</h2>${s.price ? `<div class="big">${esc(s.price)}<small>₺</small>${s.suffix ? `<span>${esc(s.suffix)}</span>` : ""}</div>` : ""}${s.sub ? `<p class="sub">${esc(T(s.sub))}</p>` : ""}
    <div class="acts">${btn(s)}${s.btn2 ? `<a class="btn btn-line" href="#kampanyalar">Tüm kampanyalar</a>` : ""}</div></div></article>`).join("");
  $("dots").innerHTML = list.map((_, i) => `<button class="d${i ? "" : " on"}" type="button" aria-label="${i + 1}. slayt"></button>`).join("");
  $("hero").hidden = !list.length;
  $("slider").classList.toggle("one", list.length < 2);
}

/* ===== ürün penceresi ===== */
let cur = null;
function openModal(html, {title, desc, img, btn, onAdd, q = true}){
  $("m-h").innerHTML = ENW(esc(title)); $("m-h").lang = EN(title) ? "en" : "tr"; $("m-d").textContent = desc || ""; $("m-img").src = F(img); $("m-img").alt = title;
  $("m-opts").innerHTML = html; $("m-q").textContent = "1";
  $("m-minus").parentElement.style.display = q ? "" : "none";
  cur = {onAdd, btn}; updBtn();
  show("modal");
}
function updBtn(){ if (!cur) return; const q = +$("m-q").textContent; $("m-add").textContent = `Sepete ekle · ${fmt(cur.btn() * q)}` }
const DOT = {M:27, L:33, J:39};
const sizeOpts = p => `<div class="grp"><h4>${p.kind === "pizza" ? "Boy seçin" : "Porsiyon seçin"} <small>Zorunlu</small></h4><div class="opts${p.opts.length === 3 ? " o3" : ""}">${p.opts.map(o => `<label class="opt"><input type="radio" name="sz" value="${esc(o.k)}" ${o.k === p.def ? "checked" : ""}><span class="${p.kind === "pizza" ? "withdot" : ""}">${p.kind === "pizza" ? `<i class="sz-dot" style="width:${DOT[o.k] || 30}px;height:${DOT[o.k] || 30}px"></i>` : ""}<span class="tx"><b>${esc(o.l)}</b><small>${p.kind === "pizza" ? esc(o.s) : "Porsiyon"}</small><em>${fmt(o.p)}</em></span></span></label>`).join("")}</div></div>`;
const sauceOpts = () => SAUCE_OK.length ? `<div class="grp"><h4>Yanına sos <small>İsteğe bağlı</small></h4><div class="opts chk">${SAUCE_OK.map((s, i) => `<label class="opt"><input type="checkbox" name="ex" value="${i}"><span><b style="font-size:14px">${esc(s.n)}</b><em>+${s.p} ₺</em></span></label>`).join("")}</div></div>` : "";
function openProduct(id){
  const p = P[id]; if (!p || p.out) return;
  const sel = () => { const k = document.querySelector('#m-opts input[name="sz"]:checked')?.value; return p.opts.find(x => x.k === k) || p.opts[0] };
  const exs = () => [...document.querySelectorAll('#m-opts input[name="ex"]:checked')].map(c => SAUCE_OK[+c.value]);
  const price = () => sel().p + exs().reduce((a, s) => a + s.p, 0);
  openModal(sizeOpts(p) + (p.kind === "pizza" ? sauceOpts() : ""), {title:p.n, desc:p.d, img:p.img, btn:price, onAdd:q => {
    const o = sel();
    const det = [p.kind === "pizza" ? `${o.l} boy${o.s ? " (" + o.s + ")" : ""}` : o.l];
    exs().forEach(s => det.push("+ " + s.n));
    add({n:p.n, d:det, p:price(), img:p.img}, q);
  }});
}
function openCamp(id){
  const m = MBY[id]; if (!m || m.out) return;
  const pz = m.pz || [];
  const gs = GROUPS.filter(g => g.inMenus !== false);
  const pizzaSel = (s, j) => `<div class="grp"><h4>${pz.length > 1 ? (j + 1) + ". pizza" : "Pizzanız"} · ${SZ[s] ? SZ[s][0] + " boy " + SZ[s][1] : ""} <small>Zorunlu</small></h4><select class="sel" name="pz${j}" aria-label="${j + 1}. pizza seçimi"><option value="">Pizza seçin</option>${gs.map(g => `<optgroup label="${esc(g.title)}">${g.items.filter(x => live(x) && !x.out).map(x => `<option>${esc(x.n)}</option>`).join("")}</optgroup>`).join("")}</select></div>`;
  const dz = drSize(m.dr), di = DRS.indexOf(dz);
  const drOk = dz ? DRINKS.filter(d => zst(d, di) === "on") : [];
  const drinkSel = dz ? `<div class="grp"><h4>İçecek · ${esc(dz.l)} <small>Zorunlu</small></h4>${drOk.length ? `<select class="sel" name="dr">${drOk.map(d => `<option>${esc(d.n)}</option>`).join("")}</select>` : `<p class="warn">Bu boyda içecek şu an kalmadı, içeceğinizi sipariş notuna yazabilirsiniz.</p>`}</div>` : "";
  openModal(pz.map(pizzaSel).join("") + drinkSel, {title:m.n, desc:m.inc, img:m.img, btn:() => m.p, onAdd:q => {
    const det = []; let bad = null;
    pz.forEach((s, j) => { const el = document.querySelector(`#m-opts select[name="pz${j}"]`); el.classList.toggle("err", !el.value); if (!el.value && !bad) bad = el; else if (el.value) det.push(`${pz.length > 1 ? (j + 1) + ". pizza" : "Pizza"}: ${el.value} (${SZ[s] ? SZ[s][0].toLocaleLowerCase("tr") + " boy" : ""})`) });
    if (bad){ bad.focus(); return false }
    if (/patates/i.test(m.inc)) det.push("Patates"); if (m.x) det.push(m.x);
    const drEl = document.querySelector('#m-opts select[name="dr"]');
    if (dz && drEl) det.push(`İçecek: ${drEl.value} (${dz.s})`);
    add({n:m.n, d:det, p:m.p, img:m.img}, q);
  }});
}
function quickCamp(id){
  const m = MBY[id]; if (!m || m.out) return;
  if ((m.pz || []).length || m.dr) openCamp(id);
  else add({n:m.n, d:[m.inc.split(". ")[0]], p:m.p, img:m.img});
}

/* ===== sepet ===== */
function add(item, q = 1){
  const key = item.n + "|" + item.d.join("|") + "|" + item.p;
  const f = state.cart.find(c => c.key === key);
  if (f) f.q += q; else state.cart.push({key, n:item.n, d:item.d, p:item.p, q, img:item.img});
  if (!state.no){ state.no = newNo(); state.ck = newCk() }
  state.sent = "";
  save(); updCount();
  $("t-img").src = K(item.img || "hero"); $("t-b").textContent = (q > 1 ? q + " x " : "") + item.n;
  $("toast").classList.add("on"); clearTimeout(add.t); add.t = setTimeout(() => $("toast").classList.remove("on"), 1900);
  fly(item.img);
  const b = $("open-cart"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
}
let lastImg = null;
function fly(img){
  const src = lastImg && lastImg.isConnected ? lastImg : null; lastImg = null;
  if (!src || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = src.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
  const tgt = (innerWidth < 900 ? $("mbar-b") : $("open-cart")).getBoundingClientRect();
  const f = document.createElement("img"); f.className = "fly"; f.src = K(img || "hero"); f.alt = "";
  const s = 64, x = r.left + r.width / 2 - s / 2, y = r.top + r.height / 2 - s / 2;
  f.style.left = x + "px"; f.style.top = y + "px"; document.body.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transform = `translate(${tgt.left + tgt.width / 2 - s / 2 - x}px,${tgt.top + tgt.height / 2 - s / 2 - y}px) scale(.25)`; f.style.opacity = ".2" }));
  setTimeout(() => f.remove(), 760);
}
function updCount(){
  const n = count(), t = total();
  $("hdr-n").textContent = n; $("hdr-n").classList.toggle("on", n > 0);
  $("hdr-t").textContent = n ? fmt(t) : "Sepetim";
  $("mbar-n").textContent = n; $("mbar-n").classList.toggle("z", !n); $("mbar-t").textContent = fmt(t);
  const open = $("drawer").classList.contains("on") || $("modal").classList.contains("on") || $("search").classList.contains("on");
  $("mbar").classList.toggle("on", !open);
  $("fab").classList.toggle("off", open);
  if ($("drawer").classList.contains("on") && step !== "form") renderDrawer();
}
let step = "cart", busy = false;
function ups(){
  const u = [];
  const ay = OTHERS.find(o => !o.out); if (ay) u.push({n:ay.n, d:[], p:+ay.p, img:ay.img || "ice-tea"});
  const tt = TATLI.find(a => !a.out); if (tt){ const o = (tt.o || []).filter(x => x.p > 0); u.push(o.length ? {n:tt.n, d:[o[0].l], p:+o[0].p, img:tt.img} : {n:tt.n, d:[], p:+tt.p, img:tt.img}) }
  APAR.filter(a => !a.out).forEach(a => { const o = (a.o || []).filter(x => x.p > 0); u.push(o.length ? {n:a.n, d:[o[0].l], p:+o[0].p, img:a.img} : {n:a.n, d:[], p:+a.p, img:a.img}) });
  if (SAUCE_OK[0]) u.push({n:SAUCE_OK[0].n, d:[], p:+SAUCE_OK[0].p, img:"soslar"});
  return u.filter(x => x.p > 0);
}
let UPS = [];
function renderDrawer(){
  const n = count();
  $("d-back").hidden = step !== "form";
  if (!n && step !== "done") { step = "cart"; $("d-back").hidden = true }
  $("d-h").textContent = step === "form" ? "Sipariş bilgileri" : step === "done" ? "Teşekkürler" : `Sepetim${n ? " (" + n + ")" : ""}`;
  if (!n && step !== "done"){
    $("d-b").innerHTML = `<div class="empty"><div class="ph"><img src="${K("hero")}" alt=""></div><b>Sepetin boş</b>Menüden bir pizza seç, burada görünsün.</div>`;
    $("d-f").innerHTML = `<button class="btn btn-red" type="button" id="d-go">Menüye göz at</button>`; return;
  }
  if (step === "done"){
    $("d-b").innerHTML = `<div class="done"><div class="ck"><svg><use href="#i-check"/></svg></div><h4>Siparişin WhatsApp'a hazır</h4><p>Açılan WhatsApp sohbetinde <b>gönder</b> tuşuna basmayı unutma. Mesaj bize ulaşınca siparişin hazırlanmaya başlar.</p><span class="no">Sipariş no: ${esc(state.no)}</span></div>`;
    $("d-f").innerHTML = `<a class="wa" id="wa-again" href="${esc(waLink())}" target="_top"><svg><use href="#i-wa"/></svg>WhatsApp'ı tekrar aç</a><button class="btn" type="button" id="d-new" style="width:100%;margin-top:8px;background:var(--bg)">Yeni sipariş başlat</button>`;
    return;
  }
  const blk = orderBlock();
  if (step === "cart"){
    UPS = ups();
    $("d-b").innerHTML = (blk ? `<div class="warn">${esc(blk)}</div>` : "") + state.cart.map((c, i) => `<div class="it"><img src="${K(c.img || "hero")}" alt=""><div><b>${esc(c.n)}</b>${c.d.length ? `<ul>${c.d.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div><span class="p">${fmt(c.p * c.q)}</span>
      <div class="ctl"><div class="qty"><button type="button" data-q="${i}" data-dd="-1" aria-label="Azalt">−</button><span>${c.q}</span><button type="button" data-q="${i}" data-dd="1" aria-label="Artır">+</button></div><button class="rm" type="button" data-rm="${i}"><svg class="ico" style="width:16px;height:16px"><use href="#i-trash"/></svg>Kaldır</button></div></div>`).join("");
    const u = UPS.map((x, i) => [x, i]).filter(([x]) => !state.cart.some(c => c.n === x.n)).slice(0, 4);
    if (u.length) $("d-b").insertAdjacentHTML("beforeend", `<div class="ups"><h4>Yanına iyi gider</h4><div class="row">${u.map(([x, i]) => `<button type="button" data-up="${i}"><img src="${K(x.img)}" alt="" loading="lazy"><span><b>${esc(x.n)}</b>${x.d[0] ? esc(x.d[0]) + " · " : ""}<em>+${x.p} ₺</em></span></button>`).join("")}</div></div>`);
    $("d-f").innerHTML = `<div class="sum"><span>Toplam</span><b>${fmt(total())}</b></div><button class="btn btn-red" type="button" id="d-next" ${blk ? "disabled" : ""}>${blk ? "Şu an sipariş alınmıyor" : "Siparişi tamamla"}</button>`;
    return;
  }
  /* form */
  const f = state.form, ty = types();
  if (!ty.includes(f.type)) f.type = ty[0];
  const min = +S.minOrder || 0;
  $("d-b").innerHTML = `<form id="of" novalidate autocomplete="on">
    ${blk ? `<div class="warn">${esc(blk)}</div>` : ""}
    <div class="fld"><label>Teslimat şekli</label><div class="seg${ty.length < 2 ? " one" : ""}">${ty.map(t => `<label><input type="radio" name="type" value="${t}" ${f.type === t ? "checked" : ""}><span><svg class="ico"><use href="#i-${t === "Gel al" ? "store" : "scooter"}"/></svg>${t}</span></label>`).join("")}</div></div>
    <div class="fld" id="w-name"><label for="f-name">Ad soyad</label><input id="f-name" name="name" autocomplete="name" autocapitalize="words" enterkeyhint="next" value="${esc(f.name)}" placeholder="Adınız ve soyadınız"><p class="e">Lütfen adınızı yazın.</p></div>
    <div class="fld" id="w-phone"><label for="f-phone">Telefon</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next" maxlength="17" value="${esc(f.phone)}" placeholder="05XX XXX XX XX"><p class="e">Geçerli bir telefon numarası yazın.</p></div>
    <div class="fld" id="w-addr" ${f.type === "Paket servis" ? "" : "hidden"}><label for="f-addr">Açık adres</label><textarea id="f-addr" name="addr" autocomplete="street-address" rows="3" placeholder="Mahalle, sokak, bina no, daire, adres tarifi">${esc(f.addr)}</textarea><p class="e">Paket servis için açık adres gerekli.</p></div>
    <div class="fld"><label>Ödeme</label><div class="seg">${["Nakit"].concat(S.card !== false ? ["Kredi kartı"] : []).map(p => `<label><input type="radio" name="pay" value="${p}" ${f.pay === p ? "checked" : ""}><span>${p}</span></label>`).join("")}</div></div>
    <div class="fld"><label for="f-note">Sipariş notu <span style="font-weight:500;color:var(--muted)">(isteğe bağlı)</span></label><textarea id="f-note" name="note" rows="2" enterkeyhint="done" placeholder="Örn. zili çalmayın, soğansız olsun">${esc(f.note)}</textarea></div>
    <div class="mini"><span>${count()} ürün</span><b>${fmt(total())}</b></div>
    <p class="warn" id="w-min" ${min && f.type === "Paket servis" && total() < min ? "" : "hidden"}>Paket servis için en az sipariş tutarı ${fmt(min)}.</p>
    <button type="submit" hidden></button>
  </form>`;
  $("d-f").innerHTML = `<button class="wa" id="send" type="button" ${blk ? "disabled" : ""}><svg><use href="#i-wa"/></svg><span>WhatsApp ile gönder · ${fmt(total())}</span></button><p class="hint">Butona basınca WhatsApp açılır, hazır mesajı göndermen yeterli.</p>`;
}
function validate(){
  const f = state.form, d = f.phone.replace(/\D/g, "");
  const ok = {name:f.name.trim().length >= 2, phone:/^(0?5\d{9}|90 ?5\d{9}|0?[2-4]\d{9})$/.test(d) || (d.length >= 10 && d.length <= 13), addr:f.type !== "Paket servis" || f.addr.trim().length >= 8};
  for (const k in ok){ const w = $("w-" + k); w && w.classList.toggle("err", !ok[k]) }
  const bad = Object.keys(ok).find(k => !ok[k]);
  if (bad){ const el = $("f-" + bad); el && (el.focus(), el.scrollIntoView({block:"center", behavior:"smooth"})) }
  const min = +S.minOrder || 0;
  if (!bad && min && f.type === "Paket servis" && total() < min){ $("w-min").hidden = false; $("w-min").scrollIntoView({block:"center"}); return false }
  return !bad;
}
function message(){
  const f = state.form, L = [`*${S.name || "Italian Tekeri"} – Yeni sipariş*`, "Sipariş no: " + (state.no || newNo()), ""];
  state.cart.forEach(c => { L.push(`${c.q} x ${c.n} – ${fmt(c.p * c.q)}`); c.d.forEach(d => L.push("   • " + d)) });
  L.push("", "*Toplam: " + fmt(total()) + "*", "", "Teslimat: " + f.type, "Ad soyad: " + f.name.trim(), "Telefon: " + f.phone.trim());
  if (f.type === "Paket servis") L.push("Adres: " + f.addr.trim());
  L.push("Ödeme: " + f.pay + (f.type === "Paket servis" ? " (kapıda)" : ""));
  if (f.note.trim()) L.push("Not: " + f.note.trim());
  L.push("", "(Web sitesinden gönderildi)");
  return L.join("\n");
}
const waLink = () => "https://wa.me/" + waNum() + "?text=" + encodeURIComponent(message());
async function postOrder(){
  if (!/^https?:$/.test(location.protocol)) return null;
  if (!state.ck) state.ck = newCk();
  const body = JSON.stringify({cno:state.ck, items:state.cart.map(c => ({n:c.n, d:c.d, p:c.p, q:c.q})), total:total(), form:state.form});
  try{
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 2500);
    const r = await fetch("/api/order", {method:"POST", headers:{"content-type":"application/json"}, body, signal:ctl.signal, keepalive:true});
    clearTimeout(t);
    if (!r.ok) return null; const j = await r.json(); return j && j.no ? j.no : null;
  }catch(e){ return null }
}
async function sendOrder(btn){
  if (busy) return;
  const blk = orderBlock(); if (blk){ renderDrawer(); return }
  document.activeElement && document.activeElement.blur && document.activeElement.blur();
  if (!validate()) return;
  busy = true; btn.disabled = true; btn.querySelector("span").textContent = "WhatsApp açılıyor…";
  const no = state.sent ? null : await postOrder();
  if (no) state.no = no;
  state.sent = state.no; save();
  const url = waLink();
  step = "done"; renderDrawer(); busy = false;
  go2(url);
}
function go2(url){
  if (inFrame){ try{ const w = window.open(url, "_blank", "noopener"); if (w) return }catch(e){} try{ window.top.location.href = url; return }catch(e){} }
  location.href = url;
}

/* ===== pencere yönetimi ===== */
let lastFocus = null;
function show(id){ lastFocus = document.activeElement; $(id).classList.add("on"); $("veil").classList.add("on"); document.body.classList.add("lock"); updCount(); fitVV(); setTimeout(() => $(id).querySelector(".x")?.focus({preventScroll:true}), 60) }
function hide(){ ["modal", "drawer", "search"].forEach(i => $(i).classList.remove("on")); $("veil").classList.remove("on"); document.body.classList.remove("lock"); cur = null; if (step === "form") step = "cart"; updCount(); lastFocus?.focus?.({preventScroll:true}) }
function openDrawer(){ step = state.sent && state.sent === state.no && count() ? "done" : "cart"; renderDrawer(); show("drawer") }
/* klavye açıkken çekmeceyi görünen alana sığdır (iPhone + Android) */
const vv = window.visualViewport;
function fitVV(){
  const dr = $("drawer");
  if (!vv || !dr.classList.contains("on") || innerWidth >= 900){ dr.style.height = ""; dr.style.top = ""; return }
  dr.style.top = vv.offsetTop + "px"; dr.style.height = vv.height + "px";
}
if (vv){ vv.addEventListener("resize", fitVV); vv.addEventListener("scroll", fitVV) }
document.addEventListener("focusin", e => { if (e.target.closest && e.target.closest("#of")) setTimeout(() => e.target.scrollIntoView({block:"center", behavior:"smooth"}), 280) });

/* ===== olaylar ===== */
document.addEventListener("click", e => {
  const t = e.target.closest("button,a,[data-open],[data-camp],[data-direct],[data-drink]");
  if (!t){ if (e.target.closest("#d-b") && !e.target.closest("input,textarea,label,select")) document.activeElement?.blur?.(); return }
  if (t.disabled) return;
  const d = t.dataset;
  const img = t.closest(".card,.r,.li,.ups button")?.querySelector("img") || (t.closest("#modal") ? $("m-img") : null) || (t.closest(".slide") ? t.closest(".slide").querySelector("img") : null) || (t.closest("#sos") ? $("sos-ban") : null);
  if (img) lastImg = img;
  const fromSearch = !!t.closest("#search");
  if (fromSearch && (d.open || d.camp !== undefined)) $("search").classList.remove("on");
  if (d.up !== undefined){ add(UPS[+d.up]); return }
  if (d.open){ e.preventDefault(); openProduct(d.open); return }
  if (d.camp !== undefined){ quickCamp(d.camp); return }
  if (d.direct){ const p = P[d.direct]; if (!p || p.out) return; add({n:p.n, d:p.firsat ? [p.d] : [], p:p.price, img:p.img}); if (fromSearch) hide(); return }
  if (d.drink){ const [n, v, p] = d.drink.split("|"); add({n, d:v ? [v] : [], p:+p, img:d.im || "kola"}); if (fromSearch) hide(); t.classList.add("ok"); setTimeout(() => t.classList.remove("ok"), 700); return }
  if (d.q !== undefined){ const c = state.cart[+d.q]; c.q += +d.dd; if (c.q < 1) state.cart.splice(+d.q, 1); if (!state.cart.length){ state.no = ""; state.ck = "" } state.sent = ""; save(); updCount(); return }
  if (d.rm !== undefined){ state.cart.splice(+d.rm, 1); if (!state.cart.length){ state.no = ""; state.ck = "" } state.sent = ""; save(); updCount(); return }
  switch (t.id){
    case "open-cart": case "mbar-b": openDrawer(); return;
    case "open-search": case "mb-search": openSearch(); return;
    case "s-x": hide(); return;
    case "m-x": case "d-x": hide(); return;
    case "m-plus": $("m-q").textContent = Math.min(20, +$("m-q").textContent + 1); updBtn(); return;
    case "m-minus": $("m-q").textContent = Math.max(1, +$("m-q").textContent - 1); updBtn(); return;
    case "m-add": if (cur && cur.onAdd(+$("m-q").textContent) !== false) hide(); return;
    case "d-next": if (orderBlock()) { renderDrawer(); return } step = "form"; renderDrawer(); $("d-b").scrollTop = 0; return;
    case "d-back": step = "cart"; renderDrawer(); return;
    case "d-go": hide(); location.hash = "#kampanyalar"; return;
    case "send": e.preventDefault(); sendOrder(t); return;
    case "wa-again": e.preventDefault(); go2(waLink()); return;
    case "d-new": state.cart = []; state.no = ""; state.ck = ""; state.sent = ""; save(); step = "cart"; hide(); return;
    case "thm": { const dk = document.documentElement.classList.toggle("dark"); try{ localStorage.setItem("it_theme", dk ? "dark" : "light") }catch(e){} themeMeta(); return }
    case "prev": go(idx - 1); return; case "next": go(idx + 1); return;
  }
  if (t.classList.contains("d") && t.parentElement.id === "dots"){ go([...t.parentElement.children].indexOf(t)); return }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("veil").classList.contains("on")) hide();
  if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("card")){ e.preventDefault(); e.target.click() }
  /* telefon klavyesinde "ileri / tamam" tuşu */
  if (e.key === "Enter" && e.target.closest && e.target.closest("#of") && e.target.tagName === "INPUT"){
    e.preventDefault(); nextField(e.target);
  }
});
document.addEventListener("submit", e => { if (e.target.id === "of"){ e.preventDefault(); nextField(document.activeElement) } });
function nextField(el){
  const order = ["f-name", "f-phone", "f-addr", "f-note"].map(id => $(id)).filter(x => x && !x.closest("[hidden]"));
  const i = order.indexOf(el);
  const nx = order.slice(i + 1).find(x => !x.value.trim() || x.id === "f-note");
  if (nx && nx.id !== "f-note") nx.focus();
  else { el && el.blur && el.blur(); setTimeout(() => $("send")?.scrollIntoView({block:"end"}), 50) }
}
$("veil").addEventListener("click", hide);
document.addEventListener("change", e => {
  if (e.target.closest("#m-opts")) updBtn();
  if (e.target.closest("#of") && e.target.type === "radio") e.target.dispatchEvent(new Event("input", {bubbles:true}));
  if (e.target.classList.contains("sel")) e.target.classList.remove("err");
});
document.addEventListener("input", e => {
  const el = e.target; if (!el.closest || !el.closest("#of")) return;
  state.form[el.name] = el.value;
  if (el.name === "type"){ $("w-addr").hidden = el.value !== "Paket servis"; const min = +S.minOrder || 0; $("w-min").hidden = !(min && el.value === "Paket servis" && total() < min) }
  $("w-" + el.name)?.classList.remove("err");
  state.sent = ""; save();
  /* numara tamamlanınca sonraki alana geç (iPhone tuş takımında "tamam" yok) */
  if (el.id === "f-phone"){ const d = el.value.replace(/\D/g, ""); if ((d.length === 11 && d[0] === "0") || (d.length === 10 && d[0] === "5")) nextField(el) }
});

/* ===== arama tuşu: telefonda arama ekranı açılır, açılamazsa numara kopyalanır ===== */
const inFrame = (() => { try{ return window.top !== window.self }catch(e){ return true } })();
function ctoast(t){ const el = $("ctoast"); el.textContent = t; el.classList.add("on"); clearTimeout(ctoast.t); ctoast.t = setTimeout(() => el.classList.remove("on"), 3200) }
function copyNum(n){ const done = () => ctoast("Numara kopyalandı: " + n); if (navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(n.replace(/\s/g, "")).then(done, () => fallbackCopy(n, done)) } else fallbackCopy(n, done) }
function fallbackCopy(n, done){ const ta = document.createElement("textarea"); ta.value = n.replace(/\s/g, ""); ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); let ok = false; try{ ok = document.execCommand("copy") }catch(e){} ta.remove(); ok ? done() : ctoast("Numaramız: " + n) }
document.addEventListener("click", e => {
  const a = e.target.closest("a.js-call"); if (!a) return;
  const n = a.dataset.num;
  if (inFrame){ e.preventDefault(); try{ window.open(a.href, "_top") }catch(_){} copyNum(n); return }
  let left = false; const h = () => { left = true }; window.addEventListener("blur", h, {once:true}); document.addEventListener("visibilitychange", h, {once:true});
  setTimeout(() => { if (!left && !document.hidden) copyNum(n) }, 1200);
}, true);

/* ===== arama ===== */
const norm = s => String(s).toLocaleLowerCase("tr").replace(/[ıi̇]/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");
let IDX = [];
function buildIndex(){
  IDX = [];
  if (S.firsatOnline === true) FIRSAT.filter(f => !f.out).forEach(f => IDX.push({g:"Kampanyalar", n:f.n, d:f.d, img:f.img, pr:fmt(f.p), a:`data-direct="${f.id}"`}));
  MENUS.filter(m => !m.out).forEach(m => IDX.push({g:"Kampanyalar", n:m.n, d:m.inc, img:m.img, pr:fmt(m.p), a:`data-camp="${m.id}"`}));
  GROUPS.forEach(g => g.items.filter(x => live(x) && !x.out).forEach(it => { const p = P[it.id]; IDX.push({g:"Pizzalar", n:p.n, d:p.d, img:p.img, pr:Math.min(...p.opts.map(o => o.p)) + " ₺'den", a:`data-open="${p.id}"`}) }));
  [["Aparatifler", APAR], ["Tatlılar", TATLI]].forEach(([gname, arr]) => arr.filter(a => !a.out).forEach(a => { const p = P[a.id]; IDX.push({g:gname, n:p.n, d:p.d, img:p.img, pr:(p.opts ? Math.min(...p.opts.map(o => o.p)) + " ₺'den" : fmt(p.price)), a:p.opts ? `data-open="${p.id}"` : `data-direct="${p.id}"`}) }));
  DRINKS.forEach(d => DRS.forEach((z, i) => { if (z.p > 0 && zst(d, i) === "on") IDX.push({g:"İçecekler", n:d.n, d:z.l, img:zim(d, i), pr:z.p + " ₺", a:`data-drink="${esc(d.n)}|${esc(z.l)}|${z.p}" data-im="${esc(zim(d, i))}"`}) }));
  OTHERS.filter(o => !o.out).forEach(o => IDX.push({g:"İçecekler", n:o.n, d:"", img:o.img || "ice-tea", pr:fmt(o.p), a:`data-drink="${esc(o.n)}||${o.p}" data-im="${esc(o.img || "ice-tea")}"`}));
  SAUCE_OK.forEach(s => IDX.push({g:"Soslar", n:s.n, d:"", img:"soslar", pr:fmt(s.p), a:`data-drink="${esc(s.n)}||${s.p}" data-im="soslar"`}));
  IDX.forEach(x => x.k = norm(x.n + " " + x.d + " " + x.g));
}
function runSearch(q){
  const nq = norm(q.trim());
  if (!nq){ $("sres").innerHTML = `<p class="no">Örneğin <b>sucuk</b>, <b>mantar</b>, <b>jumbo</b> ya da <b>ayran</b> yazın.</p>`; return }
  const list = IDX.filter(x => nq.split(/\s+/).every(w => x.k.includes(w)));
  if (!list.length){ $("sres").innerHTML = `<p class="no">“${esc(q)}” için sonuç bulamadık.</p>`; return }
  let html = "", g = "";
  list.slice(0, 40).forEach(x => { if (x.g !== g){ g = x.g; html += `<h5>${g}</h5>` } html += `<button type="button" class="r" ${x.a}><img src="${K(x.img)}" alt="" loading="lazy"><span><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span><span class="pr">${esc(x.pr)}</span></button>` });
  $("sres").innerHTML = html;
}
function openSearch(){
  if (!IDX.length) buildIndex();
  $("s-chips").innerHTML = ["Sucuk", "Mantar", "Tavuk", "Jumbo", "Menü", "Patates", "Ayran"].map(c => `<button type="button" data-chip="${c}">${c}</button>`).join("");
  $("sq").value = ""; runSearch("");
  lastFocus = document.activeElement; $("search").classList.add("on"); $("veil").classList.add("on"); document.body.classList.add("lock"); updCount();
  setTimeout(() => $("sq").focus(), 80);
}
document.addEventListener("input", e => { if (e.target.id === "sq") runSearch(e.target.value) });
document.addEventListener("click", e => { const c = e.target.closest("[data-chip]"); if (c){ $("sq").value = c.dataset.chip; runSearch(c.dataset.chip) } });

/* ===== görsel yükleme + görünme ===== */
document.addEventListener("load", e => { if (e.target.tagName === "IMG") e.target.classList.add("ld") }, true);
document.addEventListener("error", e => { const i = e.target; if (i.tagName !== "IMG") return; const s = i.getAttribute("src") || "";
  if (!i.dataset.fb && IB !== "img/" && s.indexOf(IB) === 0){ i.dataset.fb = 1; i.src = "img/" + s.slice(IB.length); return }
  if (i.dataset.fb !== "2"){ i.dataset.fb = 2; i.src = /-k\.jpg$|-k$/.test(s) ? "img/hero-k.jpg" : "img/hero.jpg" } }, true);
function markLoaded(){ document.querySelectorAll(".card .im img").forEach(i => { if (i.complete && i.naturalWidth) i.classList.add("ld") }) }
function reveal(){
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target) } }), {rootMargin:"0px 0px -6% 0px"});
  document.querySelectorAll(".grid .card,.split>*").forEach((el, i) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) return; el.classList.add("rv"); el.style.setProperty("--dl", (i % 4) * 60 + "ms"); io.observe(el) });
}

/* ===== slayt ===== */
let idx = 0, timer = null, track, slides = [], dots = [];
function go(i){ if (!slides.length) return; idx = (i + slides.length) % slides.length; track.scrollTo({left:slides[idx].offsetLeft, behavior:"smooth"}); mark() }
function mark(){ dots.forEach(d => d.classList.remove("on")); void $("dots").offsetWidth; dots.forEach((d, j) => d.classList.toggle("on", j === idx)); slides.forEach((s, j) => s.setAttribute("aria-hidden", j !== idx)) }
function auto(){ clearInterval(timer); if (slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return; timer = setInterval(() => { if (!document.hidden) go(idx + 1) }, 6000) }
function sliderInit(){
  track = $("track"); slides = [...track.children]; dots = [...$("dots").children];
  track.addEventListener("scroll", () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== idx && slides[i]){ idx = i; mark() } }, {passive:true});
  $("slider").addEventListener("pointerenter", () => { clearInterval(timer); $("slider").classList.add("paused") }); $("slider").addEventListener("pointerleave", () => { $("slider").classList.remove("paused"); auto() });
  $("slider").addEventListener("focusin", () => clearInterval(timer));
}

/* ===== sekmeler ve başlık ===== */
function watch(){
  const tabs = [...document.querySelectorAll("#tabs a")];
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ const id = en.target.id; tabs.forEach(a => { const on = a.dataset.t === id; a.classList.toggle("on", on); if (on) a.parentElement.scrollTo({left:a.offsetLeft - 16, behavior:"smooth"}) }) } }), {rootMargin:"-45% 0px -50% 0px"});
  document.querySelectorAll("main .sec").forEach(s => io.observe(s));
  const menuTop = () => ($("kampanyalar").hidden ? $("tabs") : $("kampanyalar")).getBoundingClientRect().top + scrollY - 200;
  const navAct = () => { const inMenu = scrollY > menuTop(); document.querySelectorAll("[data-mb]").forEach(a => a.classList.toggle("on", (a.dataset.mb === "menu") === inMenu)) };
  addEventListener("scroll", () => { $("hdr").classList.toggle("sc", scrollY > 40); navAct() }, {passive:true}); navAct();
  addEventListener("resize", () => { updCount(); fitVV() });
}
function contact(){
  const ph = S.phone || S.phone2 || "", wa = "https://wa.me/" + waNum();
  document.querySelectorAll(".js-wa").forEach(a => a.href = wa);
  document.querySelectorAll(".js-ig").forEach(a => a.href = "https://www.instagram.com/" + String(S.instagram || "").replace(/^@/, "") + "/");
  /* üst şerit + başlık */
  $("pm-t").textContent = S.promo || ""; $("pm-t").hidden = !S.promo; $("pm-dot").hidden = !S.promo;
  document.querySelectorAll(".js-ph").forEach(a => { a.href = "tel:" + tel(ph); a.dataset.num = ph; a.hidden = !ph });
  document.querySelectorAll(".js-ph-t").forEach(s => s.textContent = ph);
  /* durum */
  const blk = orderBlock(), op = isOpen();
  const st = $("status");
  if (S.ordering === false){ st.hidden = false; st.className = "status off"; st.innerHTML = `<b>Online sipariş kapalı.</b> ${esc(S.closedMsg || "")}` }
  else if (blk){ st.hidden = false; st.className = "status off"; st.innerHTML = `<b>Şu an kapalıyız.</b> Siparişlerimiz ${esc(hText(S.open))}'de açılıyor. Menüye göz atıp sepetini hazırlayabilirsin.` }
  else st.hidden = true;
  /* alt bilgi */
  $("ft-about").textContent = S.about || "";
  $("ft-info").textContent = S.info || "";
  const li = [];
  if (S.phone) li.push(`<li><a class="js-call" href="tel:${tel(S.phone)}" data-num="${esc(S.phone)}"><svg class="ico"><use href="#i-phone"/></svg>${esc(S.phone)}</a></li>`);
  if (S.phone2) li.push(`<li><a class="js-call" href="tel:${tel(S.phone2)}" data-num="${esc(S.phone2)}"><svg class="ico"><use href="#i-phone"/></svg>${esc(S.phone2)}</a></li>`);
  if (S.whatsapp) li.push(`<li><a href="${wa}" target="_blank" rel="noopener"><svg class="ico"><use href="#i-wa"/></svg>WhatsApp sipariş</a></li>`);
  if (S.address) li.push(`<li><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(S.address)}" target="_blank" rel="noopener"><svg class="ico"><use href="#i-pin"/></svg>${esc(S.address)}</a></li>`);
  if (S.open && S.close) li.push(`<li><span class="hrs"><svg class="ico"><use href="#i-clock"/></svg>Çalışma saatlerimiz: ${esc(hText(S.open))} – ${esc(hText(S.close))}<i class="op ${op ? "on" : ""}">${op ? "Şu an açık" : "Şu an kapalı"}</i></span></li>`);
  if (S.instagram) li.push(`<li><a href="https://www.instagram.com/${esc(String(S.instagram).replace(/^@/, ""))}/" target="_blank" rel="noopener"><svg class="ico"><use href="#i-ig"/></svg>@${esc(String(S.instagram).replace(/^@/, ""))}</a></li>`);
  $("ft-contact").innerHTML = li.join("");
  $("yr").textContent = new Date().getFullYear();
}
function themeMeta(){ const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = document.documentElement.classList.contains("dark") ? "#121110" : "#D62329" }

/* ===== başlat ===== */
function start(){
  try{ const s = JSON.parse(localStorage.getItem("it_v4") || "null"); if (s && Array.isArray(s.cart)){ state.cart = s.cart; state.form = {...state.form, ...(s.form || {})}; state.no = s.no || ""; state.ck = s.ck || ""; state.sent = s.sent || "" } }catch(e){}
  contact(); renderSlides(); render(); sliderInit(); markLoaded(); updCount(); watch(); mark(); auto(); themeMeta(); reveal();
  setInterval(() => { contact(); if ($("drawer").classList.contains("on") && step === "cart") renderDrawer() }, 60000);
  if (location.hash && document.querySelector(location.hash)) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 60);
}
start();
})();
