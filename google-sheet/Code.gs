// Paste into Google Sheets > Extensions > Apps Script. Run "setup" once, then deploy as a web app.
const PRODUCT_COLS = ["id","name","category","brand","price","stock","warranty","featured","image","description","specs","condition","battery","newPrice"];
const ORDER_COLS = ["date","number","type","status","name","phone","address","payment","items","total","note"];

function setup() {
  const ss = SpreadsheetApp.getActive();
  [["Products", PRODUCT_COLS], ["Orders", ORDER_COLS]].forEach(([name, cols]) => {
    const s = ss.getSheetByName(name) || ss.insertSheet(name);
    if (s.getLastRow() === 0) { s.appendRow(cols); s.setFrozenRows(1); }
  });
}
function products_() {
  const [head, ...rows] = SpreadsheetApp.getActive().getSheetByName("Products").getDataRange().getValues();
  // Only the known columns are public. Extra columns (e.g. cost price) stay private.
  return rows.filter(r => r[head.indexOf("id")] !== "").map(r => Object.fromEntries(PRODUCT_COLS.map(c => [c, head.includes(c) ? r[head.indexOf(c)] : ""])));
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return json_({products: products_()}); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const o = JSON.parse(e.postData.contents);
    const t = (v, n) => { v = String(v || "").trim().slice(0, n); return /^[=+\-@]/.test(v) ? "'" + v : v; };
    if (!["order", "tradein"].includes(o.type) || !o.id || !o.name || !o.phone || !o.address) return json_({error: "Please fill in all the details."});
    const sheet = SpreadsheetApp.getActive().getSheetByName("Orders"), number = t(o.id, 40);
    if (sheet.getDataRange().getValues().some(r => r[1] === number)) return json_({ok: true});
    let total = "", items = t([o.device, o.condition].filter(Boolean).join(", "), 160);
    if (o.type === "order") {
      if (!Array.isArray(o.items) || !o.items.length || o.items.length > 100) return json_({error: "Your cart is empty."});
      const all = products_(); total = 0; const text = [];
      for (const i of o.items) {
        const p = all.find(x => String(x.id).trim() === String(i.id)), q = Number(i.qty);
        if (!p || !Number.isInteger(q) || q < 1 || q > Number(p.stock)) return json_({error: (p ? p.name : "A product") + " is no longer available in that quantity. Refresh the page and check your cart."});
        total += Number(p.price) * q; text.push(p.name + (p.condition ? ", second-hand, " + p.condition : "") + " (" + p.id + ") x " + q);
      }
      items = text.join("\n");
    }
    sheet.appendRow([new Date(), number, o.type, "New", t(o.name, 80), "'" + String(o.phone).slice(0, 20), t(o.address, 300), t(o.payment, 40), items, total, t(o.note, 300)]);
    return json_({ok: true});
  } catch (err) {
    console.error(err);
    return json_({error: "Something went wrong. Please try again."});
  } finally { lock.releaseLock(); }
}
