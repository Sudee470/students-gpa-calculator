"use strict";
const $ = id => document.getElementById(id);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const make = (tag, text, cls, more) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return Object.assign(n, more || {}); };
const num = v => { const n = parseFloat(String(v).replace(",", ".").replace(/[^\d.\-]/g, "")); return isFinite(n) ? n : NaN; };
const tidy = (n, places = 2) => String(+n.toFixed(places));
// Work is kept in this browser only.
const load = (key, other) => { try { return JSON.parse(localStorage.getItem("drawer-" + key)) ?? other; } catch { return other; } };
const save = (key, value) => { try { localStorage.setItem("drawer-" + key, JSON.stringify(value)); } catch { /* private window: carry on without saving */ } };
const say = text => { $("live").textContent = ""; requestAnimationFrame(() => { $("live").textContent = text; }); };
let flashing;
const flash = text => { say(text); $("live").classList.add("on"); clearTimeout(flashing); flashing = setTimeout(() => $("live").classList.remove("on"), 2600); };

// The answer gets a stroke of highlighter each time it changes.
function answer(big, text, node = $("big")) {
  if (node.textContent !== big) { node.textContent = big; node.classList.remove("stroke"); void node.offsetWidth; node.classList.add("stroke"); }
  $("said").textContent = text;
}
// The ring around the answer. share is how full it is, from 0 to 1.
function ring(share, mood = "") { const r = $("ring"); if (!r) return; r.style.setProperty("--share", clamp(share || 0, 0, 1)); r.dataset.mood = mood; }
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function confetti() {
  if (calm()) return;
  const box = make("div", null, "confetti"); box.ariaHidden = "true";
  for (let i = 0; i < 46; i++) {
    const bit = make("i"); box.append(bit);
    bit.style.setProperty("--x", (Math.random() * 100).toFixed(1) + "vw"); bit.style.setProperty("--drift", (Math.random() * 160 - 80).toFixed(0) + "px");
    bit.style.setProperty("--wait", (Math.random() * .5).toFixed(2) + "s"); bit.style.setProperty("--turn", (Math.random() * 900 + 300).toFixed(0) + "deg");
  }
  document.body.append(box); setTimeout(() => box.remove(), 3200);
}
function table(node, head, rows) {
  const top = make("tr"); top.append(...head.map(h => make("th", h, "", { scope: "col" })));
  node.tHead.replaceChildren(top);
  node.tBodies[0].replaceChildren(...rows.map(([cells, on]) => { const tr = make("tr", null, on ? "on" : ""); tr.append(...cells.map((c, i) => i ? make("td", c) : make("th", c, "", { scope: "row" }))); return tr; }));
}
async function copy(text, html) {
  try {
    if (html && window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }), "text/html": new Blob([html], { type: "text/html" }) })]);
    else await navigator.clipboard.writeText(text);
    flash("Copied");
  } catch { flash("Your browser blocked copying. Select the text and copy it."); }
}
function download(name, type, text) {
  const a = make("a", null, "", { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const asDate = s => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, m - 1, d, 12); };
const daysApart = (a, b) => Math.round((asDate(b) - asDate(a)) / 864e5);
