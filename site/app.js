(() => {
const S = window.SHOP, $ = q => document.querySelector(q), main = $("#main");
const CATS = {phones:"Phones",used:"Second-hand",foldables:"Foldables",tablets:"Tablets",watches:"Watches",audio:"Audio",power:"Power & charging",cases:"Cases"};
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const rs = n => "Rs. " + Number(n).toLocaleString("en-LK");
let products = [], loadError = false, lastOrder = null;
let cart = {};
try { cart = JSON.parse(localStorage.getItem("phone-shop-cart")) || {}; } catch {}
const save = () => { try { localStorage.setItem("phone-shop-cart", JSON.stringify(cart)); } catch {} count(); };
const find = id => products.find(p => p.id === id);
const lines = () => Object.keys(cart).map(id => ({p: find(id), q: cart[id]})).filter(l => l.p);
const total = () => lines().reduce((t, l) => t + l.p.price * l.q, 0);
const count = () => { $("#count").textContent = lines().reduce((t, l) => t + l.q, 0); };
const wa = msg => S.whatsapp ? `https://wa.me/${S.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}` : "";
const toast = t => { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 2500); };

const GRADES = {"Like new":"Looks new, with no marks you can see.","Very good":"Light marks that you only see up close.","Good":"Visible marks on the body. Works fully."};
const used = p => p.category === "used";
const full = p => used(p) ? `${p.name}, second-hand${p.condition ? ", " + p.condition : ""}` : p.name;
const ART = {
 used:'<rect x="44" y="8" width="52" height="102" rx="10" fill="#fff"/><path fill="#a9c7e8" d="M52 20h36v78H52z"/><path d="M58 60l9 9 16-19"/>',
 phones:'<rect x="44" y="8" width="52" height="102" rx="10" fill="#fff"/><path fill="#a9c7e8" d="M52 20h36v78H52z"/><path d="M64 14h12"/>',
 foldables:'<path fill="#fff" d="M18 16l52 8v78l-52 8zM122 16l-52 8v78l52 8z"/><path fill="#a9c7e8" d="M28 30l34 5v58l-34 5z"/>',
 tablets:'<rect x="26" y="12" width="88" height="96" rx="9" fill="#fff"/><path fill="#a9c7e8" d="M36 22h68v76H36z"/>',
 watches:'<path fill="#fff" d="M52 30l5-22h26l5 22M52 88l5 22h26l5-22"/><rect x="40" y="30" width="60" height="58" rx="15" fill="#fff"/><circle cx="70" cy="59" r="18" fill="#a9c7e8"/><path d="M70 48v11l8 5"/>',
 audio:'<path d="M24 76V60a46 46 0 0 1 92 0v16"/><rect x="16" y="66" width="24" height="40" rx="10" fill="#fff"/><rect x="100" y="66" width="24" height="40" rx="10" fill="#fff"/>',
 power:'<rect x="40" y="10" width="60" height="98" rx="12" fill="#fff"/><path fill="#a9c7e8" d="M74 32L54 64h15l-3 24 21-33H72z"/>',
 cases:'<rect x="42" y="8" width="56" height="102" rx="12" fill="#fff"/><rect x="50" y="16" width="26" height="30" rx="8" fill="#a9c7e8"/>'
};
const art = c => `<svg viewBox="0 0 140 118" fill="none" stroke="#1d1d1f" stroke-width="4" aria-hidden="true">${ART[c] || ART.phones}</svg>`;
const shots = p => String(p.image || "").split("|").map(x => x.trim()).filter(x => /^(https:\/\/|images\/)/.test(x));
const pic = p => shots(p).length ? `<img src="${esc(shots(p)[0])}" alt="${esc(p.name)}" data-cat="${esc(p.category)}" loading="lazy">` : art(p.category);
const stock = p => used(p) && p.stock > 0 ? `<span class="in">${p.stock} available</span>` : p.stock < 1 ? '<span class="out">Out of stock</span>' : p.stock <= 3 ? `<span>Only ${p.stock} left</span>` : '<span class="in">In stock</span>';
const nm = p => esc(p.name);
const meta = p => esc(p.brand || CATS[p.category] || "") + (used(p) && p.battery ? ` · Battery ${esc(p.battery)}%` : "");
const was = p => used(p) && p.newPrice > p.price ? `<p class="small">New <s>${rs(p.newPrice)}</s></p>` : "";
const card = p => `<article class="card"><a class="pic" href="#/p/${encodeURIComponent(p.id)}" tabindex="-1" aria-hidden="true">${pic(p)}</a><div class="body">${used(p) && p.condition ? `<span class="badge">${esc(p.condition)}</span>` : ""}
 <p class="small">${meta(p)}</p><h3><a href="#/p/${encodeURIComponent(p.id)}">${nm(p)}</a></h3>
 <div class="buy"><div><p class="price">${rs(p.price)}</p>${was(p)}<p class="small">${stock(p)}</p></div><button class="btn sm" data-add="${esc(p.id)}" aria-label="Add ${esc(full(p))} to cart" ${p.stock < 1 ? "disabled" : ""}>Add</button></div></div></article>`;
const scene = n => `<img src="images/demo/scene-${n}.jpg" alt="" data-scene>`;
const page = (title, html) => `<div class="wrap top"><h1>${title}</h1>${html}</div>`;
const failed = () => `<p style="margin-top:20px">Products could not be loaded. Please refresh the page${S.phone ? " or call us on " + esc(S.phone) : ""}.</p>`;

const BUDGETS = [["Up to 75k",0,75000],["Up to 150k",75000,150000],["Up to 300k",150000,300000],["No limit",300000,Infinity]];
const forBudget = i => { const l = products.filter(p => p.category === "phones" && p.stock > 0 && p.price > BUDGETS[i][1] && p.price <= BUDGETS[i][2]); return l.find(p => p.featured) || l[0]; };
const budgetInfo = (p, i) => `<p class="small" style="font-size:15px">Our pick</p><h3 style="font-size:26px;margin-top:4px">${nm(p)}</h3><p class="small" style="font-size:17px;margin-top:8px">${esc(p.description)}</p><p class="price">${rs(p.price)}</p><div class="acts" style="margin-top:18px"><button class="btn" data-add="${esc(p.id)}">Add to cart</button><a class="btn alt" href="#/shop?cat=phones${i < 3 ? "&max=" + BUDGETS[i][2] : ""}">See all in this budget</a></div>`;
function home() {
 const tile = (img, cls, h, t, link, cta) => `<a class="tile ${cls} t-${img}" href="${link}">${scene(img)}<div><h2>${h}</h2><p>${t}</p><u>${cta}</u></div></a>`;
 const picks = BUDGETS.map((_, i) => forBudget(i)), start = picks[2] ? 2 : picks.findIndex(Boolean), cover = c => products.find(p => p.category === c);
 const slides = [["hero","Your next phone is here.","The latest phones, tablets, watches and accessories, delivered to your door.","#/shop?cat=phones","Shop phones"],
  ["used","Second-hand, like it should be.","Checked, graded and priced below a new one.","#/shop?cat=used","Shop second-hand"],
  ["fold","Big screen. Small pocket.","Foldable phones from Apple, Samsung and Honor.","#/shop?cat=foldables","Shop foldables"],
  ["watch","Your day, on your wrist.","Health, calls and messages at a glance.","#/shop?cat=watches","Shop watches"]];
 const arrow = (d, t, path) => `<button type="button" class="ar" data-slide="${d}" aria-label="${t}"><svg viewBox="0 0 18 18"><path d="${path}"/></svg></button>`;
 return `<section class="hero" aria-label="Highlights"><div class="slides" tabindex="0" aria-label="Swipe to see more">${slides.map(([img,h,t,link,cta], i) => `<div class="slide s-${img}">${scene(img)}<div class="wrap"><h${i ? 2 : 1}>${h}</h${i ? 2 : 1}><p>${t}</p><div class="acts"><a class="btn" href="${link}">${cta}</a></div></div></div>`).join("")}</div>
 <div class="dots">${arrow("prev","Previous","M11 3 5 9l6 6")}${slides.map((x, i) => `<button type="button" data-slide="${i}" aria-label="Slide ${i + 1} of ${slides.length}" aria-current="${!i}"><i></i></button>`).join("")}${arrow("next","Next","m7 3 6 6-6 6")}<button type="button" id="play" aria-label="${autoplay ? "Stop slides changing" : "Let slides change"}">${playIcon()}</button></div></section>
 ${loadError ? `<div class="wrap sec">${failed()}</div>` : `<section class="wrap sec"><div class="sechead"><h2>Find what you need.</h2><a href="#/shop">See all ${products.length} products</a></div><div class="cats">${Object.entries(CATS).filter(([c]) => cover(c)).map(([c,v]) => `<a href="#/shop?cat=${c}"><span>${pic(cover(c))}</span>${esc(v)}</a>`).join("")}</div></section>
 <section class="sec"><div class="wrap sechead"><h2>Popular right now.</h2><div class="arrows"><button type="button" data-rail="-1" aria-label="Previous products"><svg viewBox="0 0 18 18"><path d="M11 3 5 9l6 6"/></svg></button><button type="button" data-rail="1" aria-label="Next products"><svg viewBox="0 0 18 18"><path d="m7 3 6 6-6 6"/></svg></button></div></div><div class="rail" tabindex="0" aria-label="Popular products">${products.filter(p => p.featured).slice(0,14).map(card).join("")}</div></section>
 <section class="sec"><div class="tiles">${tile("fold","light","Foldables","A big screen that fits in your pocket.","#/shop?cat=foldables","Shop foldables")}${tile("watch","","Watches","Health, calls and messages on your wrist.","#/shop?cat=watches","Shop watches")}${tile("tablet","light","Tablets","Room to draw, study and watch.","#/shop?cat=tablets","Shop tablets")}${tile("audio","light","Audio","Earbuds, headphones and speakers.","#/shop?cat=audio","Shop audio")}</div></section>
 ${cover("used") ? `<section class="wrap sec" style="padding-bottom:clamp(64px,8vw,110px)"><div class="sechead"><div><h2>Second-hand, clearly graded.</h2><p style="font-size:20px;color:var(--mute);margin-top:12px;max-width:32em">Every phone is checked, graded and priced below a new one.</p></div><a href="#/shop?cat=used">See all second-hand phones</a></div><div class="grid four">${products.filter(p => used(p) && p.featured && p.stock > 0).slice(0,4).map(card).join("")}</div></section>` : ""}
 ${start >= 0 ? `<section class="kit" style="margin-top:0"><div class="wrap"><div><h2>What is your budget?</h2><div class="seg" role="group" aria-label="Budget in rupees">${BUDGETS.map((b, i) => picks[i] ? `<button type="button" data-budget="${i}" aria-pressed="${i === start}">${b[0]}</button>` : "").join("")}</div><div id="kitinfo" aria-live="polite">${budgetInfo(picks[start], start)}</div></div><div id="kitpic">${pic(picks[start])}</div></div></section>` : ""}`}
 <section class="visit" style="margin-top:0">${scene("tradein")}<div class="wrap"><h2>Swap your old phone for a new one.</h2><p>Tell us what you have. We will reply with a price you can use on your next phone.</p><div class="acts"><a class="btn" href="#/tradein">Get a trade-in price</a></div></div></section>`;
}
function shop(q) {
 const opts = (list, cur, all) => `<option value="">${all}</option>` + list.map(([v,t]) => `<option value="${esc(v)}" ${String(v) === cur ? "selected" : ""}>${esc(t)}</option>`).join("");
 const uniq = k => [...new Set(products.map(p => p[k]).filter(Boolean))].sort((a,b) => a > b ? 1 : -1), g = k => q.get(k) || "";
 const brands = uniq("brand");
 return page("Shop", loadError ? failed() : `<form id="filters"><div class="pills" role="radiogroup" aria-label="Type">${[["","All"], ...Object.entries(CATS)].map(([v,t]) => `<label><input type="radio" name="cat" value="${v}" ${v === g("cat") ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>
 <div class="tools ${brands.length ? "b" : ""}"><label>Search<input type="search" name="q" value="${esc(g("q"))}"></label>
 ${brands.length ? `<label>Brand<select name="brand">${opts(brands.map(b => [b,b]), g("brand"), "All brands")}</select></label>` : ""}
 <label id="condf" ${g("cat") === "used" ? "" : "hidden"}>Condition<select name="cond">${opts(Object.keys(GRADES).map(c => [c,c]), g("cond"), "Any condition")}</select></label>
 <label>Price<select name="max">${opts([50000,100000,200000,300000,500000].map(m => [m, "Up to " + rs(m)]).concat([75000,150000].includes(+g("max")) ? [[+g("max"), "Up to " + rs(g("max"))]] : []).sort((a,b) => a[0] - b[0]), g("max"), "Any price")}</select></label>
 <label>Sort by<select name="sort">${opts([["low","Lowest price"],["high","Highest price"]], g("sort"), "Recommended")}</select></label></div></form><div id="results" aria-live="polite">${results(q)}</div>`);
}
function results(q) {
 const g = k => q.get(k) || "", words = g("q").toLowerCase().split(/\s+/).filter(Boolean);
 let l = products.filter(p => (!g("cat") || p.category === g("cat")) && (!g("brand") || p.brand === g("brand")) && (!g("cond") || p.condition === g("cond")) && (!+g("max") || p.price <= +g("max"))
  && words.every(w => [p.name,p.brand,p.description,p.specs,p.condition,CATS[p.category]].join(" ").toLowerCase().includes(w)));
 if (g("sort")) l = [...l].sort((a,b) => (a.price - b.price) * (g("sort") === "low" ? 1 : -1));
 const clear = q.toString() ? ' · <a href="#/shop">Clear filters</a>' : "";
 const guide = g("cat") === "used" ? `<div class="grades">${Object.entries(GRADES).map(([k,v]) => `<div><b>${k}</b><p>${v}</p></div>`).join("")}</div>` : "";
 return guide + `<p class="small" style="margin-bottom:14px">${l.length} product${l.length === 1 ? "" : "s"}${clear}</p>` + (l.length ? `<div class="grid">${l.map(card).join("")}</div>` : "<p>No products match. Try fewer filters.</p>");
}
function product(id) {
 const p = find(id);
 if (!p) return page("Product not found", loadError ? failed() : '<p style="margin-top:16px"><a href="#/shop">See all products</a></p>');
 const all = String(p.specs || "").split("|").map(s => s.trim()).filter(Boolean), rows = all.filter(s => s.includes(":")).map(s => s.split(/:(.*)/)), points = all.filter(s => !s.includes(":")), ph = shots(p);
 if (used(p) && p.battery) rows.unshift(["Battery health", p.battery + "%"]);
 if (p.warranty) rows.push(["Warranty", p.warranty]);
 const ask = wa(`Hello, I have a question about the ${full(p)} (${p.id}).`);
 const more = products.filter(x => x.id !== p.id && x.category === p.category && x.stock > 0).sort((a,b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0,4);
 return `<div class="wrap top"><a href="#/shop?cat=${esc(p.category)}">${esc(CATS[p.category] || "Shop")}</a><div class="product"><div class="gallery"><div class="pic" id="shot">${pic(p)}</div>${ph.length > 1 ? `<div class="thumbs">${ph.map((u,i) => `<button type="button" data-shot="${esc(u)}" aria-label="Photo ${i + 1} of ${ph.length}" aria-pressed="${!i}"><img src="${esc(u)}" alt=""></button>`).join("")}</div>` : ""}</div><div class="info">${used(p) ? `<p class="small" style="font-size:17px;margin-bottom:8px">Second-hand</p>` : ""}<h1>${nm(p)}</h1><p class="lead">${esc(p.description)}</p><p class="price">${rs(p.price)}</p>${was(p)}<p class="small">${stock(p)} · ${p.brand ? esc(p.brand) + " · " : ""}Code ${esc(p.id)}</p>
 <div class="acts"><button class="btn" data-add="${esc(p.id)}" ${p.stock < 1 ? "disabled" : ""}>Add to cart</button>${ask ? `<a class="btn alt" href="${esc(ask)}" target="_blank" rel="noopener">Ask on WhatsApp</a>` : ""}</div>
 ${used(p) && GRADES[p.condition] ? `<div class="grade"><b>Condition: ${esc(p.condition)}</b><div class="scale">${Object.keys(GRADES).reverse().map(k => `<span class="${k === p.condition ? "on" : ""}">${k}</span>`).join("")}</div><a href="#/help">How we grade and check</a></div>` : ""}
 ${points.length ? `<ul>${points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
 <table>${rows.map(r => `<tr><th scope="row">${esc(r[0].trim())}</th><td>${esc((r[1] || "").trim())}</td></tr>`).join("")}</table></div></div>
 ${more.length ? `<section class="sec"><div class="sechead"><h2>You may also like.</h2></div><div class="grid">${more.map(card).join("")}</div></section>` : ""}</div>`;
}
const summary = () => `<div class="sum"><b>Total</b><span class="price">${rs(total())}</span></div><p class="small">${esc(S.deliveryNote)}</p>`;
function cartPage() {
 const l = lines();
 if (loadError) return page("Your cart", failed());
 if (!l.length) return page("Your cart is empty", '<p style="margin-top:20px"><a class="btn" href="#/shop">See all products</a></p>');
 return page("Your cart", `<div class="two"><div class="panel">${l.map(({p,q}) => `<div class="item"><div class="pic">${pic(p)}</div><div><b><a href="#/p/${encodeURIComponent(p.id)}">${esc(p.name)}</a></b><p class="small">${used(p) ? "Second-hand, " + esc(p.condition) : rs(p.price) + " each"}</p><button class="link" data-qty="${esc(p.id)}" data-d="0" aria-label="Remove ${esc(p.name)}">Remove</button></div>
 <div class="qty"><button data-qty="${esc(p.id)}" data-d="-1" aria-label="One less ${esc(p.name)}">−</button><span>${q}</span><button data-qty="${esc(p.id)}" data-d="1" aria-label="One more ${esc(p.name)}" ${q >= p.stock ? "disabled" : ""}>+</button></div><span class="price">${rs(p.price * q)}</span></div>`).join("")}</div>
 <aside class="panel">${summary()}<a class="btn" style="margin-top:16px;width:100%" href="#/checkout">Checkout</a></aside></div>`);
}
const contactFields = `<label>Name<input name="name" required maxlength="80" autocomplete="name"></label><label>Phone number<input name="phone" type="tel" required maxlength="20" autocomplete="tel" placeholder="077 123 4567"></label>`;
function checkout() {
 if (!lines().length) return cartPage();
 return page("Checkout", `<div class="two"><form class="panel" id="order" data-id="${newId("ORD")}">${contactFields}<label>Delivery address<textarea name="address" rows="3" required maxlength="300" autocomplete="street-address"></textarea></label>
 <fieldset><legend>Payment</legend><label class="radio"><input type="radio" name="payment" value="Cash on delivery" checked>Cash on delivery</label><label class="radio"><input type="radio" name="payment" value="Bank transfer">Bank transfer</label></fieldset>
 <label>Note (optional)<textarea name="note" rows="2" maxlength="300"></textarea></label><p class="err" role="alert" hidden></p><button class="btn">Place order</button></form>
 <aside class="panel">${lines().map(l => `<div class="sum"><span>${esc(full(l.p))} × ${l.q}</span><span>${rs(l.p.price * l.q)}</span></div>`).join("")}<hr>${summary()}</aside></div>`);
}
function tradein() {
 return page("Trade in your old phone", `<p style="margin-top:14px;font-size:21px;color:var(--mute);max-width:34em">Tell us about your phone. We will contact you with a price, and confirm it when we see the phone.</p><div class="two"><form class="panel" id="tradein" data-id="${newId("TRADE")}"><label>Your phone<input name="device" required maxlength="80" placeholder="iPhone 13, 128GB"></label><label>Condition<select name="condition"><option>Like new</option><option>Good, small marks</option><option>Cracked or damaged</option><option>Does not turn on</option></select></label>${contactFields}<label>Your town<input name="address" required maxlength="300"></label><label>Phone you want to buy (optional)<input name="note" maxlength="300"></label><p class="err" role="alert" hidden></p><button class="btn">Get a price</button></form></div>`);
}
const help = () => page("Delivery & warranty", `<div class="text"><h2>Delivery</h2><p>We contact you after each order to confirm stock, the delivery charge and the delivery date.</p><h2>Payment</h2><p>Pay by cash on delivery or bank transfer. Bank transfer orders are sent after the payment is received.</p><h2>Warranty</h2><p>The warranty period is shown on each product page. Keep your invoice and the box, because they are needed for a warranty claim.</p><h2>Second-hand phones</h2><p>We check the screen, cameras, speakers, buttons, charging, battery and network, and that the phone is not locked or reported lost. Then we grade it:</p><p>${Object.entries(GRADES).map(([k,v]) => `<b>${k}.</b> ${v}`).join("<br>")}</p><p>All personal data from the last owner is removed.</p><h2>Trade in</h2><p>The price we send is an estimate. We confirm it after checking the phone. Remove your accounts and back up your data first.</p><h2>Problem with an order?</h2><p><a href="#/contact">Contact us</a> with your order number.</p></div>`);
function contact() {
 const r = [["Phone",S.phone],["Address",S.address],["Opening hours",S.hours]].filter(x => x[1]), w = wa("Hello, I have a question.");
 return page("Contact", `<div class="text" style="margin-top:20px">${r.length ? `<table>${r.map(x => `<tr><th scope="row">${x[0]}</th><td>${esc(x[1])}</td></tr>`).join("")}</table>` : w ? "" : "<p>This is a demo shop. The phone number, address and opening hours will appear here.</p>"}${w ? `<p><a class="btn" href="${esc(w)}" target="_blank" rel="noopener">Message on WhatsApp</a></p>` : ""}</div>`);
}
function done() {
 const o = lastOrder; if (!o) return home();
 const isTrade = o.type === "tradein", link = wa(o.message);
 return page(o.demo ? (isTrade ? "Demo request complete" : "Demo order complete") : o.saved ? (isTrade ? "Request received" : "Order received") : "One more step", `<div class="text" style="margin-top:18px"><p>Your number is <b>${esc(o.id)}</b>.</p>
 <p>${o.demo ? "This is a demo, so nothing was sent. In the live shop, the details go to the shop by WhatsApp." : o.saved ? "We will contact you to confirm." : "Send the message on WhatsApp so we receive it."}</p>${o.payment === "Bank transfer" ? `<h2>Bank details</h2><p class="pre">${esc(S.bankDetails || "We will send you the bank details.")}</p>` : ""}
 ${link ? `<p><a class="btn" id="wasend" href="${esc(link)}" target="_blank" rel="noopener">Send on WhatsApp</a></p>` : ""}</div>`);
}
function newId(prefix) { return prefix + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase(); }

async function send(form) {
 const err = form.querySelector(".err"), btn = form.querySelector(".btn"), f = Object.fromEntries(new FormData(form));
 const fail = t => { err.textContent = t; err.hidden = false; btn.disabled = false; };
 err.hidden = true;
 if (!/^(\+?94|0)\d{9}$/.test(f.phone.replace(/[\s-]/g, ""))) return fail("Enter a phone number like 077 123 4567.");
 const demo = S.sampleMode && !S.sheetUrl && !S.whatsapp;
 if (!demo && !S.sheetUrl && !S.whatsapp) return fail("This shop is not taking orders yet. Nothing was sent.");
 btn.disabled = true;
 const type = form.id, o = {type, id: form.dataset.id, ...f, items: type === "order" ? lines().map(l => ({id: l.p.id, qty: l.q})) : []};
 let saved = false;
 if (S.sheetUrl) try {
  const r = await (await fetch(S.sheetUrl, {method: "POST", body: JSON.stringify(o)})).json();
  if (r.error) return fail(r.error);
  saved = r.ok === true;
 } catch {}
 if (!demo && !saved && !S.whatsapp) return fail("We could not send this. Check your connection and try again.");
 const rows = type === "order" ? lines().map(l => `- ${full(l.p)} (${l.p.id}) x ${l.q} = ${rs(l.p.price * l.q)}`).concat("Total: " + rs(total()) + " + delivery", "Payment: " + f.payment) : ["Phone to trade in: " + f.device, "Condition: " + f.condition];
 o.message = [`${type === "order" ? "New order" : "Trade-in request"} ${o.id}`, ...rows, "", "Name: " + f.name, "Phone: " + f.phone, "Address: " + f.address, f.note && "Note: " + f.note].filter(x => x !== "" && x).join("\n");
 lastOrder = {...o, saved, demo};
 if ((saved || demo) && type === "order") { cart = {}; save(); }
 location.hash = "#/done";
}

function route() {
 nextSlide = Date.now() + SLIDE_MS;
 $("#nav").classList.remove("on"); $("#menu").setAttribute("aria-expanded", "false");
 const [path, qs] = (location.hash.slice(1) || "/").split("?"), q = new URLSearchParams(qs), [, a, b] = path.split("/");
 let id = b || ""; try { id = decodeURIComponent(id); } catch {}
 main.innerHTML = ({shop: () => shop(q), p: () => product(id), cart: cartPage, checkout, tradein, help, contact, done}[a] || home)();
 document.querySelectorAll("nav a").forEach(e => e.getAttribute("href") === "#/" + a + (a === "shop" && q.get("cat") === "used" ? "?cat=used" : "") ? e.setAttribute("aria-current", "page") : e.removeAttribute("aria-current"));
 document.title = a && main.querySelector("h1") ? main.querySelector("h1").textContent + " | " + S.name : S.name;
}
addEventListener("hashchange", () => { if (!location.hash.startsWith("#/") && location.hash) return; route(); scrollTo(0,0); main.focus({preventScroll: true}); });
// Home page slides: change by themselves, and wait while someone is using them.
const SLIDE_MS = 5000, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
let autoplay = !calm, nextSlide = Date.now() + SLIDE_MS, touching = false;
const goSlide = d => { const el = $(".slides"), n = el.children.length, now = Math.round(el.scrollLeft / el.clientWidth), to = d === "next" ? (now + 1) % n : d === "prev" ? (now + n - 1) % n : +d; el.scrollTo({left: to * el.clientWidth, behavior: calm ? "auto" : "smooth"}); };
const playIcon = () => `<svg viewBox="0 0 18 18"><path d="${autoplay ? "M6 4v10M12 4v10" : "M6 3.500v11l8-5.500z"}"/></svg>`;
const playButton = () => { const b = $("#play"); b.innerHTML = playIcon(); b.setAttribute("aria-label", autoplay ? "Stop slides changing" : "Let slides change"); };
setInterval(() => {
 const h = $(".hero"); if (!h || !autoplay) return;
 if (document.hidden || touching || h.getBoundingClientRect().bottom < 150 || h.matches(":has(:focus-visible)") || (matchMedia("(hover:hover)").matches && h.matches(":hover"))) { nextSlide = Math.max(nextSlide, Date.now() + 2500); return; }
 if (Date.now() >= nextSlide) { goSlide("next"); nextSlide = Date.now() + SLIDE_MS; }
}, 250);
addEventListener("touchstart", e => { if (e.target.closest?.(".slides")) touching = true; }, {passive: true});
["touchend", "touchcancel"].forEach(t => addEventListener(t, () => { if (touching) { touching = false; nextSlide = Date.now() + 8000; } }, {passive: true}));
document.addEventListener("click", e => {
 const add = e.target.closest("[data-add]"), qty = e.target.closest("[data-qty]");
 if (e.target.closest(".skip")) { e.preventDefault(); main.focus(); }
 if (add) { const p = find(add.dataset.add), n = cart[p.id] || 0; if (n >= p.stock) return toast("No more in stock"); cart[p.id] = n + 1; save(); toast("Added to cart"); }
 if (qty) { const id = qty.dataset.qty, d = +qty.dataset.d, n = d ? cart[id] + d : 0; if (n < 1) delete cart[id]; else cart[id] = Math.min(n, find(id).stock); save(); route(); ([...document.querySelectorAll("[data-qty]")].find(x => x.dataset.qty === id && x.dataset.d === String(d) && !x.disabled) || main).focus(); }
 const slide = e.target.closest("[data-slide]"), kit = e.target.closest("[data-budget]"), shot = e.target.closest("[data-shot]"), rail = e.target.closest("[data-rail]"), menu = e.target.closest("#menu");
 if (kit) { const i = +kit.dataset.budget, p = forBudget(i), k = $("#kitinfo"); document.querySelectorAll("[data-budget]").forEach(b => b.setAttribute("aria-pressed", b === kit)); $("#kitpic").innerHTML = pic(p); k.innerHTML = budgetInfo(p, i); k.style.animation = "none"; k.offsetWidth; k.style.animation = ""; }
 if (slide) { goSlide(slide.dataset.slide); nextSlide = Date.now() + 8000; }
 if (e.target.closest("#play")) { autoplay = !autoplay; nextSlide = Date.now() + SLIDE_MS; playButton(); }
 if (shot) { document.querySelectorAll("[data-shot]").forEach(b => b.setAttribute("aria-pressed", b === shot)); $("#shot img").src = shot.dataset.shot; }
 if (rail) $(".rail").scrollBy({left: rail.dataset.rail * 318 * Math.max(1, Math.floor(innerWidth / 420)), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"});
 if (menu) $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("on"));
 if (e.target.id === "wasend" && lastOrder.type === "order") { cart = {}; save(); }
});
// If a photo is missing, show the drawing (products) or a plain colour (scenes) instead.
document.addEventListener("error", e => { if (e.target.matches?.("img[data-scene]")) { const im = e.target, t = im.closest(".tile"); if (t) t.classList.add("light", "plain"); im.outerHTML = art({used:"used",fold:"foldables",watch:"watches",tablet:"tablets",audio:"audio"}[im.src.match(/scene-(\w+)/)[1]] || "phones"); return; } if (e.target.matches?.("img[data-cat]")) e.target.outerHTML = art(e.target.dataset.cat); }, true);
document.addEventListener("scroll", e => {
 if (!e.target.classList?.contains("slides")) return;
 const now = Math.round(e.target.scrollLeft / e.target.clientWidth);
 document.querySelectorAll(".dots [aria-current]").forEach((b, i) => b.setAttribute("aria-current", i === now));
}, true);
document.addEventListener("submit", e => { e.preventDefault(); if (e.target.id !== "filters") send(e.target); });
document.addEventListener("input", e => {
 const f = e.target.closest("#filters"); if (!f) return;
 const cf = $("#condf"), isUsed = f.cat.value === "used"; cf.hidden = !isUsed; if (!isUsed) f.cond.value = "";
 const q = new URLSearchParams([...new FormData(f)].filter(x => x[1]));
 history.replaceState(null, "", "#/shop" + (q.toString() ? "?" + q : "")); $("#results").innerHTML = results(q);
});

(async () => {
 $("#brand").textContent = S.name; $("#sample").hidden = !S.sampleMode;
 $("#foot").innerHTML = `<div><b>${esc(S.name)}</b><p>${esc(S.address || "Phones, tablets, watches and accessories.")}</p>${S.phone ? `<p>${esc(S.phone)}</p>` : ""}</div><div><b>Shop</b>${Object.entries(CATS).slice(0,4).map(([k,v]) => `<a href="#/shop?cat=${k}">${esc(v)}</a>`).join("")}</div><div><b>Help</b><a href="#/tradein">Trade in</a><a href="#/help">Delivery &amp; warranty</a><a href="#/contact">Contact</a></div>`;
 let raw = window.PRODUCTS;
 if (S.sheetUrl) { main.innerHTML = '<p class="wrap top">Loading products…</p>'; try { raw = (await (await fetch(S.sheetUrl)).json()).products; if (!Array.isArray(raw)) throw 0; } catch { raw = []; loadError = true; } }
 products = raw.map(p => ({...p, id: String(p.id).trim(), category: String(p.category).trim().toLowerCase(), price: Number(p.price), newPrice: Number(p.newPrice) || 0, stock: Math.floor(Number(p.stock)) || 0, featured: p.featured === true || /^(yes|true)$/i.test(p.featured)})).filter(p => p.id && p.name && p.price > 0);
 if (!loadError) for (const id in cart) { const p = find(id), n = Math.min(Math.floor(cart[id]) || 0, p ? p.stock : 0); if (n < 1) delete cart[id]; else cart[id] = n; }
 count(); route();
})();
})();
