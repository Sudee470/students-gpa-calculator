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

/* ---------- Sharing a result as a picture ---------- */
async function drawCard(canvas, { big, share = 1, title, text, ask }) {
  const g = canvas.getContext("2d"), hl = getComputedStyle(document.body).getPropertyValue("--hl").trim() || "#ffe94a", ink = "#1b1b3a";
  canvas.width = canvas.height = 1080;
  await Promise.all([800, 600].map(w => document.fonts.load(`${w} 40px Atkinson`))).catch(() => {});
  const font = (w, size) => { g.font = `${w} ${size}px Atkinson, system-ui, sans-serif`; };
  const fit = (t, w, size, room) => { do { font(w, size); size -= 2; } while (g.measureText(t).width > room && size > 24); };
  g.fillStyle = "#fff"; g.fillRect(0, 0, 1080, 1080); g.globalAlpha = .38; g.fillStyle = hl; g.fillRect(0, 0, 1080, 1080);
  g.strokeStyle = "#fff"; g.lineWidth = 3; g.globalAlpha = .55; g.beginPath(); for (let i = 0; i <= 1080; i += 54) { g.moveTo(i, 0); g.lineTo(i, 1080); g.moveTo(0, i); g.lineTo(1080, i); } g.stroke(); g.globalAlpha = 1;
  g.fillStyle = "#fff"; g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.roundRect(80, 80, 920, 790, 48); g.fill(); g.stroke();
  g.lineWidth = 44; g.strokeStyle = "#e3e6f3"; g.beginPath(); g.arc(540, 335, 180, 0, 7); g.stroke();
  g.strokeStyle = hl; g.lineCap = "butt"; if (share > 0) { g.beginPath(); g.arc(540, 335, 180, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(share, .01, 1)); g.stroke(); }
  g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle"; fit(big, 800, 112, 290); g.fillText(big, 540, 342);
  g.textBaseline = "alphabetic"; fit(title, 800, 70, 820); g.fillText(title, 540, 645); g.fillStyle = "#4b4d6e"; fit(text, 600, 42, 820); g.fillText(text, 540, 712);
  g.fillStyle = "#3a35d0"; fit(ask, 800, 46, 820); g.fillText(ask, 540, 812);
  g.fillStyle = ink; g.beginPath(); g.roundRect(80, 910, 920, 100, 50); g.fill(); g.fillStyle = "#fff"; fit("studentsgpacalculator.ca", 800, 48, 820); g.fillText("studentsgpacalculator.ca", 540, 977);
}
// get() returns what to put on the card, or nothing when there is no result yet.
function sharing(get) {
  if (!$("share-card")) return;
  $("share-card").onclick = async () => {
    const card = get(); if (!card) return flash("Fill in your numbers first.");
    const link = location.origin + location.pathname.replace(/\.html$/, ""), words = `${card.title} ${card.text}. ${card.ask}`;
    const box = make("dialog", null, "share-box", { ariaLabel: "Share your result" }), canvas = make("canvas", null, "", { role: "img", ariaLabel: words }), row = make("div", null, "btns");
    box.append(canvas, row); document.body.append(box); box.onclose = () => box.remove(); box.onclick = e => { if (e.target === box) box.close(); };
    await drawCard(canvas, card); const blob = await new Promise(done => canvas.toBlob(done, "image/png")); if (!blob) { box.remove(); return flash("Your browser couldn’t make the picture."); }
    const file = new File([blob], "my-result.png", { type: "image/png" }), can = navigator.canShare?.({ files: [file] });
    const send = make("button", "Send to friends", "btn main", { type: "button", onclick: () => navigator.share({ files: [file], text: `${words} ${link}` }).then(() => box.close()).catch(() => {}) });
    row.append(...(can ? [send] : []), make("button", "Save picture", can ? "btn" : "btn main", { type: "button", onclick: () => { download("my-result.png", "image/png", blob); say("Picture saved"); } }), make("button", "Copy message", "btn", { type: "button", onclick: async e => { try { await navigator.clipboard.writeText(`${words} ${link}`); e.target.textContent = "Copied"; } catch { e.target.textContent = "Copying was blocked"; } } }), make("button", "Close", "quiet", { type: "button", onclick: () => box.close() }));
    box.showModal();
  };
}

/* ---------- Works offline, and can be installed ---------- */
if (typeof navigator !== "undefined" && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
if (typeof window !== "undefined") window.addEventListener("beforeinstallprompt", e => {
  const b = $("install"); if (!b) return; e.preventDefault(); b.hidden = false; b.onclick = () => { b.hidden = true; e.prompt(); };
});
