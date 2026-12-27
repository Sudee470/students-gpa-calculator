"use strict";
/* ---------- Words ---------- */
function countWords(text) {
  const words = text.match(/[\p{L}\p{N}]+(?:['’.\-][\p{L}\p{N}]+)*/gu) || [];
  return { words: words.length, letters: [...text.replace(/[\r\n]/g, "")].length, noSpaces: [...text.replace(/\s/g, "")].length, sentences: (text.match(/[^.!?…]+[.!?…]+(?=\s|$|["”’)])|[^.!?…]+$/g) || []).filter(s => /[\p{L}\p{N}]/u.test(s)).length, paragraphs: text.split(/\n+/).filter(p => p.trim()).length, list: words };
}
/* ---------- Assignments ---------- */
const PLANS = {
  essay: [["Understand the question and pick a topic", .1], ["Find sources and take notes", .3], ["Write an outline", .4], ["Write the first draft", .7], ["Improve the draft", .85], ["Check citations and proofread", .95], ["Hand it in", 1]],
  exam: [["List the topics and gather your notes", .1], ["Study your weakest topics", .4], ["Do practice questions without notes", .7], ["Take a timed practice exam", .85], ["Go over what you got wrong", .95], ["Exam day", 1]],
  slides: [["Pick your main point", .1], ["Research and collect examples", .35], ["Write what you’ll say", .5], ["Make the slides", .75], ["Practise out loud with a timer", .92], ["Present", 1]],
  lab: [["Read the instructions and mark scheme", .08], ["Put your data into tables and charts", .3], ["Write the method and results", .55], ["Write the discussion", .75], ["Write the introduction and summary", .88], ["Check citations and proofread", .96], ["Hand it in", 1]],
  group: [["Meet, split the work and agree on dates", .08], ["Finish your own research", .35], ["Share first drafts", .6], ["Join the parts together", .75], ["Everyone reads the whole thing", .9], ["Hand it in", 1]]
};
const addDays = (s, n) => { const d = asDate(s); d.setDate(d.getDate() + n); return day(d); };
const planFor = (type, start, due) => { const n = Math.max(0, daysApart(start, due)); return PLANS[type].map(([text, at]) => ({ text, on: at === 1 ? due : addDays(start, Math.min(n, Math.round(n * at))) })); };
function calendar(items) {
  const safe = t => t.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n"), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  // Calendar files allow 75 bytes a line, so long ones are folded.
  const fold = l => { const out = []; let line = "", size = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (size + b > 73) { out.push(line); line = " "; size = 1; } line += ch; size += b; } return [...out, line].join("\r\n"); };
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Students GPA Calculator//Planner//EN", ...items.flatMap(a => a.steps.map((s, i) => ["BEGIN:VEVENT", `UID:${a.id}-${i}@studentsgpacalculator`, "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + s.on.replace(/-/g, ""), "DTEND;VALUE=DATE:" + addDays(s.on, 1).replace(/-/g, ""), "SUMMARY:" + safe(`${a.name}: ${s.text}`), "END:VEVENT"]).flat()), "END:VCALENDAR", ""].map(fold).join("\r\n");
}
/* ---------- Study days ---------- */
function streak(days, today) { let n = 0, d = days[today] > 0 ? today : addDays(today, -1); while (days[d] > 0) { n++; d = addDays(d, -1); } return n; }

if (typeof document !== "undefined") {
  const mode = document.body.dataset.tool;

  if (mode === "words") {
    const run = () => {
      const t = $("text").value, c = countWords(t), goal = num($("goal").value);
      answer(c.words.toLocaleString("en"), c.words === 1 ? "word" : "words" + (goal > 0 ? c.words >= goal ? `. You’re ${(c.words - goal).toLocaleString("en")} over your ${goal.toLocaleString("en")} goal.` : `. ${(goal - c.words).toLocaleString("en")} to go.` : ""));
      $("bar").hidden = !(goal > 0); if (goal > 0) $("bar").value = Math.min(1, c.words / goal);
      const mins = n => { const s = Math.round(c.words / n * 60); return s < 60 ? s + " sec" : `${Math.floor(s / 60)} min ${s % 60 ? s % 60 + " sec" : ""}`.trim(); };
      table($("lines"), ["", "Count"], [["Characters", c.letters.toLocaleString("en")], ["Characters without spaces", c.noSpaces.toLocaleString("en")], ["Sentences", c.sentences], ["Paragraphs", c.paragraphs], ["Pages, double spaced", tidy(c.words / 275, 1)], ["Time to read", mins(238)], ["Time to say out loud", mins(130)]].map(r => [r.map(String)]));
      const dull = new Set("the a an and or but of to in on at for with by from is are was were be been it its this that these those as not i you he she we they his her their our my your have has had do does did will would can could should may might if than then so also which who what when where how there about into over more most some any all no".split(" ")), tally = {};
      c.list.forEach(w => { const k = w.toLowerCase(); if (k.length > 2 && !dull.has(k)) tally[k] = (Object.hasOwn(tally, k) ? tally[k] : 0) + 1; });
      const top = Object.entries(tally).filter(e => e[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 8); $("often").hidden = !top.length; $("often-list").replaceChildren(...top.map(([w, n]) => { const li = make("li", w + " "); li.append(make("b", n)); return li; }));
      save("words", { text: t.slice(0, 400000), goal: $("goal").value });
    };
    const old = load("words"); if (typeof old?.text === "string") { $("text").value = old.text; $("goal").value = old.goal || ""; }
    $("tool").addEventListener("input", run); $("clear").onclick = () => { if (!$("text").value || confirm("Clear your text? This can’t be undone.")) { $("text").value = ""; run(); } }; run();
  }

  if (mode === "planner") {
    let items = load("plans", []); items = Array.isArray(items) ? items.filter(a => a && Array.isArray(a.steps) && /^\d{4}-\d\d-\d\d$/.test(a.due) && a.steps.every(s => typeof s?.text === "string" && /^\d{4}-\d\d-\d\d$/.test(s.on))) : [];
    const nice = s => asDate(s).toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" }), fileName = n => n.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40) || "plan";
    const draw = () => {
      const today = day(); items.sort((a, b) => a.due.localeCompare(b.due)); save("plans", items); $("empty").hidden = !!items.length; $("all-ics").hidden = items.length < 2;
      $("plans").replaceChildren(...items.map(a => {
        const li = make("li", null, "card plan"), left = daysApart(today, a.due), done = a.steps.filter(s => s.done).length, head = make("div", null, "plan-head"), next = a.steps.find(s => !s.done);
        const when = make("p", null, "plan-when"); when.append(make("mark", left < 0 ? "Past due" : left === 0 ? "Today" : left === 1 ? "Tomorrow" : left + " days left"), ` Due ${nice(a.due)}. ${done} of ${a.steps.length} done.`);
        head.append(make("h3", a.name), when, make("progress", null, "", { value: done, max: a.steps.length, ariaLabel: `${a.name} progress` }));
        const ul = make("ul", null, "steps"); ul.append(...a.steps.map((s, i) => { const row = make("li", null, s === next ? "next" : ""), lab = make("label"), box = make("input", null, "", { type: "checkbox", checked: !!s.done, onchange: e => { s.done = e.target.checked; draw(); $("plans").querySelector(`[data-at="${a.id}-${i}"]`)?.focus(); } }); box.dataset.at = `${a.id}-${i}`; lab.append(box, make("span", s.text), make("time", nice(s.on), !s.done && s.on < today ? "late" : "", { dateTime: s.on })); row.append(lab); return row; }));
        const acts = make("div", null, "small-actions"); acts.append(make("button", "Add to my calendar", "quiet", { type: "button", onclick: () => download(fileName(a.name) + ".ics", "text/calendar", calendar([a])) }), make("button", "Remove", "quiet", { type: "button", ariaLabel: `Remove ${a.name}`, onclick: () => { if (confirm(`Remove “${a.name}”?`)) { items = items.filter(x => x !== a); draw(); } } }));
        li.append(head, ul, acts); return li;
      }));
    };
    $("due").min = day(); if (!$("due").value) $("due").value = addDays(day(), 14);
    $("tool").onsubmit = e => { e.preventDefault(); const due = $("due").value; if (!due || due < day()) { flash("Pick a due date from today on."); return; } const type = $("kind").value; items.push({ id: Date.now().toString(36), name: $("name").value.trim() || $("kind").selectedOptions[0].textContent, due, steps: planFor(type, day(), due) }); $("name").value = ""; draw(); flash("Plan added"); };
    $("all-ics").onclick = () => download("assignments.ics", "text/calendar", calendar(items)); draw();
  }

  if (mode === "timer") {
    const old = load("timer", {}) || {}, s = { focus: 25, short: 5, long: 15, sound: true, auto: false, days: {}, tasks: [] };
    for (const k of ["focus", "short", "long"]) if (old[k] >= 1 && old[k] <= 180) s[k] = old[k]; for (const k of ["sound", "auto"]) if (typeof old[k] === "boolean") s[k] = old[k];
    if (old.days && typeof old.days === "object") for (const [d, m] of Object.entries(old.days)) if (/^\d{4}-\d\d-\d\d$/.test(d) && m > 0) s.days[d] = +m; if (Array.isArray(old.tasks)) s.tasks = old.tasks.slice(0, 50).map(t => ({ text: String(t?.text || ""), done: !!t?.done }));
    let phase = "focus", round = 0, left = s.focus * 60, ends = 0, tick, audio, lock; const NAMES = { focus: "Focus", short: "Short break", long: "Long break" }, title = document.title, keep = () => save("timer", s);
    const clock = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
    const show = () => { $("clock").textContent = clock(left); $("phase").textContent = NAMES[phase]; $("go").textContent = ends ? "Pause" : left < s[phase] * 60 ? "Carry on" : "Start"; $("dial").style.setProperty("--done", 1 - left / (s[phase] * 60)); $("dial").dataset.phase = phase; document.title = ends ? `${clock(left)} ${NAMES[phase]}` : title; document.querySelectorAll("[name=phase]").forEach(r => { r.checked = r.value === phase; }); $("rounds").textContent = `Round ${round % 4 + 1} of 4`; };
    const beep = () => { if (!s.sound || !audio) return; [0, .25, .5].forEach((at, i) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = [660, 880, 1100][i]; g.gain.setValueAtTime(.0001, audio.currentTime + at); g.gain.exponentialRampToValueAtTime(.25, audio.currentTime + at + .02); g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + at + .22); o.connect(g).connect(audio.destination); o.start(audio.currentTime + at); o.stop(audio.currentTime + at + .25); }); };
    const awake = async on => { try { if (on) lock = await navigator.wakeLock?.request("screen"); else { await lock?.release(); lock = null; } } catch { /* the screen may sleep, the timer still works */ } };
    const stats = () => { const today = day(), week = [...Array(7)].map((_, i) => addDays(today, i - 6)), most = Math.max(60, ...week.map(d => s.days[d] || 0)), n = streak(s.days, today), m = Math.round(s.days[today] || 0); $("today").textContent = m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : m + " min"; $("streak").textContent = n + (n === 1 ? " day" : " days"); $("week").replaceChildren(...week.map(d => { const li = make("li"), bar = make("i"); bar.style.height = (s.days[d] || 0) / most * 100 + "%"; li.append(make("b", s.days[d] ? Math.round(s.days[d]) : ""), bar, make("span", asDate(d).toLocaleDateString("en", { weekday: "short" }))); li.title = `${Math.round(s.days[d] || 0)} minutes`; return li; })); };
    sharing(() => { const m = s.days[day()] || 0, n = streak(s.days, day()); return m || n ? { big: m ? `${m} min` : `${n} days`, share: m / 120, title: m ? `I studied ${m} minutes today` : `${n} days of studying`, text: n > 1 ? `and my streak is ${n} days` : "and I’m starting a streak", ask: "Study with me?" } : null; });
    const pause = () => { clearInterval(tick); if (ends) left = Math.max(0, Math.round((ends - Date.now()) / 1000)); ends = 0; awake(false); show(); };
    const start = () => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* no sound */ } ends = Date.now() + left * 1000; clearInterval(tick); tick = setInterval(step, 250); awake(true); show(); };
    const go = p => { phase = p; left = s[p] * 60; ends = 0; clearInterval(tick); awake(false); show(); };
    function step() {
      left = Math.max(0, Math.ceil((ends - Date.now()) / 1000)); if (left) return show();
      const was = phase; beep(); if (was === "focus") { confetti(); const d = day(); s.days[d] = (s.days[d] || 0) + s.focus; round++; keep(); stats(); }
      go(was === "focus" ? round % 4 ? "short" : "long" : "focus"); flash(was === "focus" ? "Time for a break." : "Break’s over. Back to it."); if (s.auto) start();
    }
    $("go").onclick = () => ends ? pause() : start(); $("reset").onclick = () => go(phase); $("skip").onclick = () => { if (phase === "focus") round++; go(phase === "focus" ? round % 4 ? "short" : "long" : "focus"); };
    document.querySelectorAll("[name=phase]").forEach(r => { r.onchange = () => go(r.value); });
    for (const k of ["focus", "short", "long"]) { $("set-" + k).value = s[k]; $("set-" + k).onchange = e => { s[k] = clamp(Math.round(num(e.target.value)) || s[k], 1, 180); e.target.value = s[k]; keep(); if (k === phase && !ends) go(phase); }; }
    for (const k of ["sound", "auto"]) { $("set-" + k).checked = s[k]; $("set-" + k).onchange = e => { s[k] = e.target.checked; keep(); }; }
    addEventListener("keydown", e => { if (e.code === "Space" && !e.repeat && !/^(INPUT|BUTTON|SELECT|TEXTAREA|A|SUMMARY)$/.test(document.activeElement.tagName)) { e.preventDefault(); $("go").click(); } });
    document.addEventListener("visibilitychange", () => { if (!document.hidden && ends) { step(); if (ends) awake(true); } });
    const drawTasks = () => { $("tasks").replaceChildren(...s.tasks.map((t, i) => { const li = make("li"), lab = make("label"); lab.append(make("input", null, "", { type: "checkbox", checked: t.done, onchange: e => { t.done = e.target.checked; keep(); } }), make("span", t.text)); li.append(lab, make("button", "×", "x", { type: "button", ariaLabel: `Remove ${t.text}`, onclick: () => { s.tasks.splice(i, 1); keep(); drawTasks(); } })); return li; })); };
    $("task-form").onsubmit = e => { e.preventDefault(); const t = $("task").value.trim(); if (!t) return; s.tasks.push({ text: t, done: false }); $("task").value = ""; keep(); drawTasks(); };
    drawTasks(); stats(); show();
  }
}
