"use strict";
/* Turns the details of a source into APA 7, MLA 9 and Chicago 18 (notes and bibliography).
   Italic text sits between the marks \u0001 and \u0002 until it is shown. */
const it = s => s ? "\u0001" + s + "\u0002" : "";
const stop = s => !s ? "" : /[.?!][\u0002”’]*$/.test(s) ? s : s + ".";
const quote = (s, mark = ".") => !s ? "" : "“" + (/[?!]$/.test(s) ? s : s + mark) + "”";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
const nth = n => { const v = parseInt(n, 10); if (!v) return n; const t = v % 100; return v + (t > 10 && t < 14 ? "th" : ["th", "st", "nd", "rd"][v % 10] || "th"); };
const edition = s => { if (!s || /^(1|1st|first)$/i.test(s.trim())) return ""; const t = s.trim().replace(/\s*(ed\.?|edition)$/i, ""); return (/^\d+$/.test(t) ? nth(t) : t) + " ed."; };
const range = s => (s || "").trim().replace(/\s*[-–—]\s*/g, "–");
const initials = first => first.trim().split(/\s+/).filter(Boolean).map(w => w.split("-").map(p => p[0] ? p[0].toUpperCase() + "." : "").join("-")).join(" ");
const people = list => (list || []).map(a => ({ first: (a.first || "").trim(), last: (a.last || "").trim() })).filter(a => a.last || a.first).map(a => a.last ? a : { first: "", last: a.first });
const full = a => [a.first, a.last].filter(Boolean).join(" ");
const turned = a => a.first ? `${a.last}, ${a.first}` : a.last;
const same = (a, b) => a && b && a.trim().toLowerCase() === b.trim().toLowerCase();
const spread = (l, and) => l.length < 2 ? l.join("") : l.length === 2 ? l.join(` ${and} `) : l.slice(0, -1).join(", ") + `, ${and} ` + l[l.length - 1];
const link = s => s.doi ? "https://doi.org/" + s.doi.trim().replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, "") : (s.url || "").trim();
const join = (...parts) => parts.filter(Boolean).join(" ");
const bare = s => s.replace(/[\u0001\u0002]/g, "");
const when = (s, style) => {
  const y = s.year, m = +s.month, d = +s.day; if (!y) return "";
  if (style === "mla") return [m && d ? d : "", m ? SHORT[m - 1] : "", y].filter(Boolean).join(" ");
  if (style === "apa") return y + (m ? `, ${MONTHS[m - 1]}${d ? " " + d : ""}` : "");
  return m ? `${MONTHS[m - 1]} ${d ? d + ", " : ""}${y}` : y;
};
const seen = (s, style) => { if (!s.accessed) return ""; const [y, m, d] = s.accessed.split("-"); return when({ year: y, month: m, day: +d }, style); };

const STYLES = {
  apa(s) {
    const a = people(s.authors), e = people(s.editors), names = a.map(p => p.first ? `${p.last}, ${initials(p.first)}` : p.last);
    const author = names.length > 20 ? names.slice(0, 19).join(", ") + ", . . . " + names[names.length - 1] : names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + ", & " + names[names.length - 1];
    const long = ["web", "video", "news"].includes(s.type), date = `(${s.year ? long ? when(s, "apa") : s.year : "n.d."}).`;
    const own = ["web", "video", "book"].includes(s.type), ed = edition(s.edition), title = s.title || "Title";
    let head = own ? it(title) : title, tail = "";
    if (s.type === "book") { head += ed ? ` (${ed})` : ""; tail = stop(same(s.publisher, a[0] && full(a[0])) ? "" : s.publisher); }
    if (s.type === "web") tail = same(s.site, a[0] && full(a[0])) ? "" : stop(s.site);
    if (s.type === "video") { head += " [Video]"; tail = stop(s.site); }
    if (s.type === "news") tail = stop(it(s.site));
    if (s.type === "journal") tail = stop([it(s.site), (s.volume ? it(s.volume) : "") + (s.issue ? `(${s.issue})` : ""), range(s.pages)].filter(Boolean).join(", "));
    if (s.type === "chapter") {
      const by = e.map(p => join(initials(p.first), p.last)), who = by.length ? (by.length === 2 ? by.join(" & ") : spread(by, "&")) + ` (${by.length > 1 ? "Eds." : "Ed."}), ` : "";
      const more = [ed, s.pages ? (/[-–,]/.test(s.pages) ? "pp. " : "p. ") + range(s.pages) : ""].filter(Boolean).join(", ");
      tail = join(stop(`In ${who}${it(s.site)}${more ? ` (${more})` : ""}`), stop(s.publisher));
    }
    const entry = author ? join(stop(author), date, stop(head), tail, link(s)) : join(stop(head), date, tail, link(s));
    const last = a.map(p => p.last), cite = !last.length ? (own ? it(title) : `“${title},”`) : last.length > 2 ? last[0] + " et al." : last.join(" & ");
    const page = s.quoted ? `, ${/[-–,]/.test(s.quoted) ? "pp." : "p."} ${range(s.quoted)}` : "", year = s.year || "n.d.";
    const told = !last.length ? "" : last.length > 2 ? last[0] + " et al." : last.join(" and ");
    return { entry, inText: [["In brackets", `(${cite}${cite.endsWith(",”") ? "" : ","} ${year}${page})`], ...(told ? [["In a sentence", `${told} (${year}${page})`]] : [])] };
  },
  mla(s) {
    const a = people(s.authors), e = people(s.editors), title = s.title || "Title";
    const author = !a.length ? "" : a.length > 2 ? `${turned(a[0])}, et al` : a.length === 2 ? `${turned(a[0])}, and ${full(a[1])}` : turned(a[0]);
    const where = link(s).replace(s.doi ? /^$/ : /^https?:\/\//, ""), ed = edition(s.edition), pages = s.pages ? (/[-–,]/.test(s.pages) ? "pp. " : "p. ") + range(s.pages).replace(/–/g, "-") : "";
    const end = parts => { const t = parts.filter(Boolean).join(", "); return t ? t + "." : ""; };
    const looked = s.accessed && !s.year ? `Accessed ${seen(s, "mla")}.` : "", by = !e.length ? "" : "edited by " + (e.length > 2 ? full(e[0]) + " et al." : e.map(full).join(" and "));
    let body;
    if (s.type === "book") body = join(stop(it(title)), end([ed, s.publisher, s.year, where]));
    else if (s.type === "journal") body = join(quote(title), end([it(s.site), s.volume && "vol. " + s.volume, s.issue && "no. " + s.issue, s.year, pages, where]));
    else if (s.type === "chapter") body = join(quote(title), end([it(s.site), by, ed, s.publisher, s.year, pages, where]));
    else if (s.type === "video") body = join(quote(title), end([it(s.site), a.length && "uploaded by " + spread(a.map(full), "and"), when(s, "mla"), where]), looked);
    else body = join(quote(title), end([it(s.site), same(s.publisher, s.site) ? "" : s.publisher, when(s, "mla"), where]), looked);
    const shown = s.type !== "video" && author, entry = shown ? join(stop(author), body) : body;
    const last = a.map(p => p.last), short = title.split(/[:?.]/)[0].split(/\s+/).slice(0, 5).join(" ");
    const cite = !shown ? (s.type === "book" ? it(short) : `“${short}”`) : last.length > 2 ? last[0] + " et al." : last.join(" and ");
    return { entry, inText: [["In brackets", `(${cite}${s.quoted ? " " + range(s.quoted).replace(/–/g, "-") : ""})`]] };
  },
  chicago(s) {
    const a = people(s.authors), e = people(s.editors), title = s.title || "Title", ed = edition(s.edition), where = link(s);
    const names = a.length > 6 ? [turned(a[0]), full(a[1]), full(a[2])].join(", ") + ", et al" : a.length < 2 ? a.map(turned).join("") : [turned(a[0]), ...a.slice(1, -1).map(full)].join(", ") + ", and " + full(a[a.length - 1]);
    const noteNames = a.length > 2 ? full(a[0]) + " et al." : a.map(full).join(" and "), page = s.quoted ? range(s.quoted) : "";
    const date = when(s, "chicago") || (s.accessed ? "accessed " + seen(s, "chicago") : ""), Date_ = date.replace(/^a/, "A"), eds = e.length > 2 ? full(e[0]) + " et al." : e.map(full).join(" and ");
    const list = parts => parts.filter(Boolean).join(", ");
    let entry, note;
    if (s.type === "book") {
      entry = join(stop(it(title)), stop(ed), stop(list([s.publisher, s.year])), stop(where));
      const press = list([s.publisher, s.year]); note = list([noteNames, list([it(title), ed]) + (press ? ` (${press})` : ""), page, where]);
    } else if (s.type === "journal") {
      const issue = join(it(s.site), s.volume) + (s.issue ? `, no. ${s.issue}` : "") + (s.year ? ` (${s.year})` : "");
      entry = join(quote(title), stop(issue + (s.pages ? ": " + range(s.pages) : "")), stop(where)); note = list([noteNames, join(quote(title, ","), issue + (page ? ": " + page : "")), where]);
    } else if (s.type === "chapter") {
      entry = join(quote(title), stop("In " + list([it(s.site), ed, eds && "edited by " + eds])), stop(list([s.publisher, s.year])), stop(where));
      const press = list([s.publisher, s.year]); note = list([noteNames, join(quote(title, ","), "in " + list([it(s.site), ed, eds && "ed. " + eds]) + (press ? ` (${press})` : "")), page, where]);
    } else if (s.type === "news") {
      entry = join(quote(title), stop(list([it(s.site), date])), stop(where)); note = list([noteNames, join(quote(title, ","), list([it(s.site), date])), where]);
    } else {
      const site = same(s.site, a[0] && full(a[0])) ? "" : s.site, kind = s.type === "video" ? "video" : "";
      entry = join(quote(title), stop(site), stop(Date_), kind && "Video.", stop(where)); note = list([noteNames, join(quote(title, ","), list([site, date, kind])), where]);
    }
    if (names) entry = join(stop(names), entry);
    const short = title.split(/[:?.]/)[0], lasts = a.length > 2 ? a[0].last + " et al." : a.map(p => p.last).join(" and "), named = s.type === "book" ? it(short) : `“${short}${page ? "," : "."}”`;
    return { entry, inText: [["Footnote", "1. " + stop(note)], ["Next time", "2. " + stop((lasts ? lasts + ", " : "") + named + (page ? (s.type === "book" ? ", " : " ") + page : ""))]] };
  }
};
const sortKey = s => { const a = people(s.authors); return (s.type === "video" && !a.length || !a.length ? s.title || "" : a.map(turned).join(" ")).toLowerCase().replace(/^(a|an|the)\s+/, "").replace(/^[^\p{L}\p{N}]+/u, ""); };
const listTitle = { apa: "References", mla: "Works Cited", chicago: "Bibliography" };

if (typeof document !== "undefined") {
  const FIELDS = ["title", "site", "publisher", "edition", "volume", "issue", "pages", "year", "month", "day", "url", "doi", "accessed", "quoted"];
  // What each kind of source asks for, and what its "site" box is called.
  const KINDS = {
    web: ["Website name", "publisher day url accessed"], book: ["", "publisher edition url doi quoted"], journal: ["Journal name", "volume issue pages url doi quoted"],
    chapter: ["Book title", "publisher edition pages url doi editors quoted"], news: ["Newspaper or magazine", "day url"], video: ["Where it is, such as YouTube", "day url accessed"]
  };
  const blank = () => ({ type: "web", authors: [{ first: "", last: "" }], editors: [{ first: "", last: "" }] });
  const clean = o => { const c = blank(); if (!o || typeof o !== "object") return c; if (Object.hasOwn(KINDS, o.type)) c.type = o.type; FIELDS.forEach(f => { if (o[f] != null) c[f] = String(o[f]); }); for (const k of ["authors", "editors"]) if (Array.isArray(o[k]) && o[k].length) c[k] = o[k].map(p => ({ first: String(p?.first || ""), last: String(p?.last || "") })); return c; };
  let now = clean(load("cite-draft")), list = (load("cite-list", []) || []).map(clean), style = document.body.dataset.style || load("cite-style", "apa"), editing = -1;
  if (!Object.hasOwn(STYLES, style)) style = "apa";

  const shown = text => { const f = document.createDocumentFragment(); text.split(/(\u0001[^\u0002]*\u0002)/).forEach(p => f.append(p[0] === "\u0001" ? make("em", p.slice(1, -1)) : p)); return f; };
  const escapeHtml = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const asHtml = text => escapeHtml(text).replace(/\u0001/g, "<i>").replace(/\u0002/g, "</i>");
  const page = entries => entries.map(e => `<p style="margin:0 0 0 .5in;text-indent:-.5in;line-height:2;font-family:'Times New Roman',serif;font-size:12pt">${asHtml(e)}</p>`).join("\n");
  const sorted = () => [...list].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

  function drawPeople(key) {
    $(key).replaceChildren(...now[key].map((p, i) => {
      const li = make("li", null, "row person"), who = key === "authors" ? "Author" : "Editor";
      for (const [k, label] of [["first", "First name"], ["last", "Last name or group"]]) li.append(make("input", null, "", { value: p[k], placeholder: label, ariaLabel: `${who} ${i + 1}, ${label.toLowerCase()}`, autocomplete: "off", oninput: e => { p[k] = e.target.value; preview(); } }));
      li.append(make("button", "×", "x", { type: "button", ariaLabel: `Remove ${who.toLowerCase()} ${i + 1}`, onclick: () => { now[key].splice(i, 1); if (!now[key].length) now[key].push({ first: "", last: "" }); drawPeople(key); preview(); } }));
      return li;
    }));
  }
  function drawForm() {
    const [label, uses] = KINDS[now.type], on = new Set(uses.split(" "));
    document.querySelectorAll("[name=kind]").forEach(r => { r.checked = r.value === now.type; });
    FIELDS.forEach(f => { $(f).value = now[f] || ""; const box = $(f).closest("label"); if (["title", "year", "month"].includes(f)) return; box.hidden = f === "site" ? !label : !on.has(f); });
    $("month").closest("label").hidden = !["web", "news", "video"].includes(now.type);
    $("site-label").textContent = label; $("title-label").textContent = { web: "Page title", book: "Book title", journal: "Article title", chapter: "Chapter title", news: "Article title", video: "Video title" }[now.type];
    $("editors-box").hidden = !on.has("editors"); $("authors-label").textContent = now.type === "video" ? "Channel or creator" : "Authors";
    drawPeople("authors"); drawPeople("editors"); $("add-source").textContent = editing < 0 ? "Add to my list" : "Save changes"; preview();
  }
  function used() { const [label, uses] = KINDS[now.type], keep = new Set(["title", "year", "month", ...uses.split(" "), label ? "site" : ""]), o = clean(now); FIELDS.forEach(f => { if (!keep.has(f)) delete o[f]; }); if (!keep.has("editors")) o.editors = []; return o; }
  function preview() {
    const r = STYLES[style](used()); $("entry").replaceChildren(shown(r.entry));
    $("in-text").replaceChildren(...r.inText.map(([label, text]) => { const d = make("div"), b = make("dd"); b.append(shown(text)); d.append(make("dt", label), b); return d; }));
    $("case-tip").textContent = style === "apa" ? "APA titles use capitals only for the first word, the word after a colon, and names. Check yours." : "Titles in this style Use Capitals for the Main Words. Check yours."; save("cite-draft", now);
  }
  function drawList() {
    const s = sorted(); $("list-title").textContent = listTitle[style]; $("list-box").hidden = !s.length;
    $("list").replaceChildren(...s.map(src => {
      const li = make("li"), p = make("p", null, "hang"), entry = STYLES[style](src).entry, tools = make("div", null, "small-actions"); p.append(shown(entry));
      const btn = (text, fn) => make("button", text, "quiet", { type: "button", onclick: fn, ariaLabel: `${text}: ${src.title || "source"}` });
      tools.append(btn("Copy", () => copy(bare(entry), page([entry]))), btn("Edit", () => { editing = list.indexOf(src); now = clean(src); drawForm(); $("tool").scrollIntoView(); $("title").focus({ preventScroll: true }); }), btn("Remove", () => { const i = list.indexOf(src); list.splice(i, 1); editing = -1; save("cite-list", list); drawList(); drawForm(); flash("Removed"); }));
      li.append(p, tools); return li;
    }));
  }
  const strip = t => new DOMParser().parseFromString(String(t || ""), "text/html").body.textContent.replace(/\s+/g, " ").trim();
  const splitName = n => { const w = strip(n).split(" "); return w.length < 2 ? { first: "", last: w[0] } : { first: w.slice(0, -1).join(" "), last: w[w.length - 1] }; };
  async function find() {
    const text = $("find").value.trim(), doi = text.match(/10\.\d{4,9}\/[^\s"<>]+/), isbn = text.replace(/[\s-]/g, "").match(/^(?:ISBN:?)?(97[89]\d{10}|\d{9}[\dXx])$/i), tell = t => { $("find-said").textContent = t; };
    if (!text) return tell("Paste a DOI, ISBN or web address first.");
    try {
      if (doi) {
        tell("Looking it up…"); const code = doi[0].replace(/[.,;)]+$/, ""), res = await fetch("https://api.crossref.org/works/" + encodeURIComponent(code)); if (!res.ok) throw 0;
        const m = (await res.json()).message, d = (m.published || m.issued || {})["date-parts"]?.[0] || [], many = l => (l || []).map(p => p.family ? { first: strip(p.given), last: strip(p.family) } : { first: "", last: strip(p.name) });
        const type = /chapter|section|part/.test(m.type) ? "chapter" : /book|monograph/.test(m.type) ? "book" : "journal", title = strip(m.title?.[0]) + (m.subtitle?.[0] && !strip(m.title?.[0]).includes(":") ? ": " + strip(m.subtitle[0]) : "");
        now = clean({ type, title, site: strip(m["container-title"]?.[0]), volume: m.volume, issue: m.issue, pages: m.page, publisher: strip(m.publisher), year: d[0], doi: m.DOI, authors: many(m.author), editors: many(m.editor) });
      } else if (isbn) {
        tell("Looking it up…"); const res = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn[1]}&format=json&jscmd=data`); if (!res.ok) throw 0;
        const b = Object.values(await res.json())[0]; if (!b) throw 0;
        now = clean({ type: "book", title: strip(b.title) + (b.subtitle ? ": " + strip(b.subtitle) : ""), publisher: strip(b.publishers?.[0]?.name), year: (b.publish_date || "").match(/\d{4}/)?.[0] || "", authors: (b.authors || []).map(a => splitName(a.name)) });
      } else {
        const u = new URL(/^https?:/i.test(text) ? text : "https://" + text); if (!u.hostname.includes(".")) throw 0;
        const video = /(^|\.)(youtube\.com|youtu\.be)$/.test(u.hostname); now = clean({ type: video ? "video" : "web", url: u.href, site: video ? "YouTube" : "", accessed: day() }); editing = -1; drawForm();
        tell("Added the address. Copy the title, author and date from the page into the boxes below."); $("title").focus(); return;
      }
      editing = -1; drawForm(); tell("Found it. Check every box against the real source before you use it.");
    } catch { tell(doi || isbn ? "Couldn’t find that one. Check the number, or fill in the boxes yourself." : "That doesn’t look like a DOI, ISBN or web address."); }
  }
  $("find-form").onsubmit = e => { e.preventDefault(); find(); };
  $("tool").addEventListener("input", e => { if (FIELDS.includes(e.target.id)) { now[e.target.id] = e.target.value; preview(); } });
  document.querySelectorAll("[name=kind]").forEach(r => { r.onchange = () => { now.type = r.value; drawForm(); }; });
  document.querySelectorAll("[name=style]").forEach(r => { r.checked = r.value === style; r.onchange = () => { style = r.value; save("cite-style", style); preview(); drawList(); }; });
  for (const k of ["authors", "editors"]) $("add-" + k).onclick = () => { now[k].push({ first: "", last: "" }); drawPeople(k); $(k).lastElementChild.querySelector("input").focus(); };
  $("copy-entry").onclick = () => { const e = STYLES[style](used()).entry; copy(bare(e), page([e])); };
  $("add-source").onclick = () => { if (!(now.title || "").trim()) { flash("Add a title first."); $("title").focus(); return; } const s = used(); if (editing < 0) list.push(s); else list[editing] = s; editing = -1; save("cite-list", list); now = blank(); now.type = s.type; $("find").value = ""; $("find-said").textContent = ""; drawForm(); drawList(); flash("Saved to your list"); };
  $("clear").onclick = () => { now = blank(); editing = -1; drawForm(); };
  $("copy-list").onclick = () => { const e = sorted().map(s => STYLES[style](s).entry); copy(e.map(bare).join("\n"), page(e)); };
  $("word-list").onclick = () => download(listTitle[style] + ".doc", "application/msword", `\ufeff<html><head><meta charset="utf-8"></head><body><p style="text-align:center;line-height:2;font-family:'Times New Roman',serif;font-size:12pt">${style === "apa" ? "<b>References</b>" : listTitle[style]}</p>${page(sorted().map(s => STYLES[style](s).entry))}</body></html>`);
  $("empty-list").onclick = () => { if (confirm("Remove every source from your list?")) { list = []; editing = -1; save("cite-list", list); drawList(); drawForm(); } };
  drawForm(); drawList();
}
