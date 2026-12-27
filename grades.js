"use strict";
/* ---------- Final grade ---------- */
function finalNeeded(now, weight, want) { return (want - now * (1 - weight / 100)) / (weight / 100); }
const finalWith = (now, weight, score) => now * (1 - weight / 100) + score * weight / 100;

/* ---------- GPA ---------- */
const LETTERS = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "F"];
const SCALES = {
  four: { top: 4, points: [4, 4, 3.7, 3.3, 3, 2.7, 2.3, 2, 1.7, 1.3, 1, .7, 0] },
  fourthree: { top: 4.3, points: [4.3, 4, 3.7, 3.3, 3, 2.7, 2.3, 2, 1.7, 1.3, 1, .7, 0] },
  twelve: { top: 12, points: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0] },
  percent: { top: 100, percent: true },
  own: { top: 4 }
};
// A university's page brings its own letters and points.
const lettersOf = scale => SCALES[scale].letters || LETTERS;
const showGpa = (s, v) => {
  const { places = 2, cut } = SCALES[s.scale]; if (s.scale === "percent") return tidy(v, 1) + "%";
  return (cut ? Math.floor(v * 10 ** places + 1e-7) / 10 ** places : v + 1e-9).toFixed(places) + (SCALES[s.scale].percent ? "%" : "");
};
const EXTRA = { regular: 0, honors: .5, ap: 1 };
const pointsFor = (s, row, weighted) => {
  const { percent, floor = 0 } = SCALES[s.scale];
  if (percent) { const p = num(row.g); return isNaN(p) ? NaN : clamp(p, floor, 120); }
  const i = lettersOf(s.scale).indexOf(row.g); if (i < 0) return NaN;
  const p = s.scale === "own" ? num(s.own[i]) : SCALES[s.scale].points[i];
  return weighted && row.g !== "F" ? p + EXTRA[row.t] : p;
};
// Returns points and credits, so terms can be added together.
function sum(s, rows, weighted) {
  let points = 0, credits = 0;
  for (const r of rows) { const p = pointsFor(s, r, weighted), c = num(r.c); if (isNaN(p) || !(c > 0)) continue; points += p * c; credits += c; }
  return { points, credits };
}
function gpa(s, weighted) {
  const terms = s.terms.map(t => sum(s, t.rows, weighted)), g = num(s.prior.gpa), c = num(s.prior.credits);
  const all = terms.reduce((a, t) => ({ points: a.points + t.points, credits: a.credits + t.credits }), g >= 0 && c > 0 ? { points: g * c, credits: c } : { points: 0, credits: 0 });
  return { terms, all };
}
// What an unfinished course needs. rows: { got, of, w }
function classGrade(rows) {
  let points = 0, weight = 0;
  for (const r of rows) { const got = num(r.got), of = num(r.of) || 100, w = num(r.w); if (isNaN(got) || !(w > 0)) continue; points += got / of * w; weight += w; }
  return { points, weight, now: weight ? points / weight * 100 : NaN };
}
const LINES = [[97, "A+", 4], [93, "A", 4], [90, "A-", 3.7], [87, "B+", 3.3], [83, "B", 3], [80, "B-", 2.7], [77, "C+", 2.3], [73, "C", 2], [70, "C-", 1.7], [67, "D+", 1.3], [63, "D", 1], [60, "D-", .7], [-Infinity, "F", 0]];
const letterFor = p => LINES.find(l => p >= l[0]);

if (typeof document !== "undefined") {
  const mode = document.body.dataset.tool;

  if (mode === "final") {
    let card;
    sharing(() => card);
    const run = () => {
      card = null;
      const now = num($("now").value), weight = num($("weight").value), want = num($("want").value), out = $("lines");
      if ([now, weight, want].some(isNaN) || weight <= 0 || weight > 100) { answer("–", "Fill in the three boxes. The final’s weight is a number from 1 to 100."); out.hidden = true; ring(0); return; }
      const need = finalNeeded(now, weight, want), most = finalWith(now, weight, 100);
      ring(need / 100, need > 100 ? "hard" : need <= 70 ? "easy" : "");
      answer(tidy(Math.max(0, need), 1) + "%", need <= 0 ? `You’ve already got it. Even a zero on the final leaves you with ${tidy(finalWith(now, weight, 0), 1)}%.`
        : need > 100 ? `That’s more than 100, so ${tidy(want, 1)}% is out of reach without bonus marks. With a perfect final you’d finish with ${tidy(most, 1)}%.`
        : `is what you need on the final to finish with ${tidy(want, 1)}%.` + (need > 90 ? " Tough, but possible." : need < 50 ? " You’re in good shape." : ""));
      out.hidden = false;
      const goal = tidy(want, 1) + "%", shown = tidy(Math.max(0, need), 1) + "%";
      card = need <= 0 ? { big: goal, title: `I’ve already got my ${goal}`, text: "before even writing the final", ask: "What do you need on yours?" }
        : { big: shown, share: need / 100, title: `I need ${shown} on my final`, text: need > 100 ? `to finish with ${goal}. Send bonus marks` : `to finish the course with ${goal}`, ask: "What do you need on yours?" };
      const scores = [...new Set([100, 90, 80, 70, 60, 50, need > 0 && need < 100 ? Math.ceil(need * 10) / 10 : 0])].sort((a, b) => b - a);
      table(out, ["If you get", "You finish with"], scores.map(s => [[tidy(s, 1) + "%", tidy(finalWith(now, weight, s), 1) + "%"], need > 0 && s === Math.ceil(need * 10) / 10]));
      save("final", [$("now").value, $("weight").value, $("want").value]);
    };
    const old = load("final"); if (Array.isArray(old)) ["now", "weight", "want"].forEach((id, i) => { if (typeof old[i] === "string") $(id).value = old[i]; });
    $("tool").addEventListener("input", run); run();
  }

  if (mode === "percent") {
    const run = () => { const p = num($("percent").value); ring(p / 100); if (isNaN(p)) return answer("–", "Type a percentage."); const [, letter, points] = letterFor(p); answer(points.toFixed(1), `is the usual GPA for ${tidy(p, 1)}%, which is ${/^[AF]/.test(letter) ? "an" : "a"} ${letter}.`); };
    $("tool").addEventListener("input", run); run();
  }

  if (mode === "class") {
    let card;
    sharing(() => card);
    const blank = () => ({ n: "", got: "", of: "100", w: "" });
    const clean = r => ({ n: String(r?.n ?? ""), got: String(r?.got ?? ""), of: String(r?.of ?? "100"), w: String(r?.w ?? "") });
    const old = load("class"); let s = { want: String(old?.want ?? "80"), rows: Array.isArray(old?.rows) && old.rows.length ? old.rows.map(clean) : [{ n: "Assignments", got: "42", of: "50", w: "20" }, { n: "Midterm", got: "71", of: "100", w: "30" }, { n: "Final", got: "", of: "100", w: "50" }] };
    const run = () => {
      const g = classGrade(s.rows), left = 100 - g.weight, want = num(s.want), total = s.rows.reduce((a, r) => a + (num(r.w) || 0), 0);
      ring(g.now / 100);
      card = isNaN(g.now) ? null : { big: tidy(g.now, 1) + "%", share: g.now / 100, title: `I have ${tidy(g.now, 1)}% so far`, text: left > 0 ? `with ${tidy(left, 1)}% of the course still to come` : "and every mark is in", ask: "How is your class going?" };
      if (isNaN(g.now)) answer("–", "Add a mark and its weight to see your grade so far.");
      else {
        const need = left > 0 ? (want - g.points) / left * 100 : NaN;
        answer(tidy(g.now, 1) + "%", "is your grade so far. " + (left <= 0 ? "Every mark is in." : isNaN(want) ? "" : need <= 0 ? `You’ve already locked in ${tidy(want, 1)}%.` : need > 100 ? `${tidy(want, 1)}% is out of reach now. The most you can finish with is ${tidy(g.points + left, 1)}%.` : `You need ${tidy(need, 1)}% on the remaining ${tidy(left, 1)}% of the course to finish with ${tidy(want, 1)}%.`));
      }
      $("note").textContent = total > 100.01 ? `Your weights add up to ${tidy(total)}%. They should add up to 100.` : total < 99.99 && total ? `Your weights add up to ${tidy(total)}%. Add the rest of the course to see the whole picture.` : ""; $("note").hidden = !$("note").textContent;
      save("class", s);
    };
    const draw = () => $("rows").replaceChildren(...s.rows.map((r, i) => {
      const li = make("li", null, "row mark-row"), box = (key, label, cls) => make("input", null, cls, { value: r[key], ariaLabel: `${label}, item ${i + 1}`, inputMode: key === "n" ? "text" : "decimal", autocomplete: "off", placeholder: key === "n" ? "Name" : "–", oninput: e => { r[key] = e.target.value; run(); } });
      li.append(box("n", "Name", "wide"), box("got", "Mark"), make("span", "/"), box("of", "Out of"), box("w", "Weight in percent"), make("span", "%"), make("button", "×", "x", { type: "button", ariaLabel: `Remove ${r.n || "item " + (i + 1)}`, onclick: () => { s.rows.splice(i, 1); if (!s.rows.length) s.rows.push(blank()); draw(); run(); } }));
      return li;
    }));
    $("want").value = s.want; $("want").oninput = e => { s.want = e.target.value; run(); };
    $("add").onclick = () => { s.rows.push(blank()); draw(); run(); $("rows").lastElementChild.querySelector("input").focus(); };
    $("clear").onclick = () => { s = { want: "80", rows: [blank(), blank(), blank()] }; $("want").value = s.want; draw(); run(); };
    draw(); run();
  }

  if (mode === "gpa" || mode === "hsgpa") {
    const school = mode === "hsgpa", uni = document.body.dataset.school ? JSON.parse(document.body.dataset.school) : null, unit = uni?.unit || "credits", key = uni ? mode + "-" + uni.id : mode;
    if (uni) SCALES[uni.id] = uni;
    const blank = () => ({ n: "", g: "", c: school ? "1" : String(uni?.weight || 3), t: "regular" });
    const fresh = () => ({ scale: uni?.id || "four", own: SCALES.four.points.map(String), prior: { gpa: "", credits: "" }, want: uni?.want || "3.5", next: school ? "6" : String(5 * (uni?.weight || 3)), terms: [{ n: school ? "Grade 11" : "Fall term", rows: [blank(), blank(), blank(), blank(), blank()] }] });
    const str = (v, other) => typeof v === "string" || typeof v === "number" ? String(v).slice(0, 60) : other;
    const clean = o => { // anything can be in a shared link, so rebuild it piece by piece
      const f = fresh(); if (!o || !Array.isArray(o.terms)) return f;
      return { scale: uni ? uni.id : Object.hasOwn(SCALES, o.scale) ? o.scale : "four", own: f.own.map((v, i) => str(o.own?.[i], v)), prior: { gpa: str(o.prior?.gpa, ""), credits: str(o.prior?.credits, "") }, want: str(o.want, f.want), next: str(o.next, f.next),
        terms: o.terms.slice(0, 20).map((t, i) => ({ n: str(t?.n, "Term " + (i + 1)), rows: (Array.isArray(t?.rows) ? t.rows : []).slice(0, 30).map(r => ({ n: str(r?.n, ""), g: str(r?.g, ""), c: str(r?.c, "3"), t: Object.hasOwn(EXTRA, r?.t) ? r.t : "regular" })) })) };
    };
    let card;
    sharing(() => card);
    let shared = false, cheered = false, ready = false, s;
    try { const h = location.hash.match(/^#g=(.+)$/); if (h) { s = clean(JSON.parse(decodeURIComponent(atob(h[1])))); shared = true; } } catch { /* a broken link just opens the calculator */ }
    s = s || clean(load(key));
    const run = () => {
      const { terms, all } = gpa(s, school), value = all.points / all.credits, top = s.scale === "own" ? Math.max(...s.own.map(num).filter(n => !isNaN(n))) : SCALES[s.scale].top;
      const percent = SCALES[s.scale].percent, show = v => showGpa(s, v), called = uni?.percent ? "average" : "GPA";
      ring(all.credits ? value / (top + (school && !percent ? 1 : 0)) : 0);
      card = !all.credits ? null : { big: show(value), share: value / (top + (school && !percent ? 1 : 0)), title: `My ${called} is ${show(value)}`, text: uni ? `at ${uni.name.replace(/^University of/, "the University of")}` : value >= num(s.want) ? "and I’ve reached my goal" : `and I’m aiming for ${s.want || "higher"}`, ask: "What’s yours?" };
      // Confetti once, when a change takes you past your goal.
      const there = all.credits > 0 && value >= num(s.want); if (there && !cheered && ready) confetti(); cheered = there;
      if (!all.credits) answer("–", `Pick a grade for your first course to see your ${called}.`);
      else if (school) { const plain = gpa(s, false).all; answer(show(value), `is your weighted GPA. Unweighted, it’s ${show(plain.points / plain.credits)}.`); }
      else answer(show(value), `is your ${s.terms.length > 1 || num(s.prior.credits) > 0 ? called + " over everything" : called}, from ${tidy(all.credits)} ${unit}.`);
      [...$("terms").children].forEach((f, i) => { const t = terms[i]; f.querySelector(".term-gpa").textContent = t.credits ? show(t.points / t.credits) : ""; });
      const want = num(s.want), next = num(s.next), need = (want * (all.credits + next) - all.points) / next, most = top + (school && !percent ? 1 : 0);
      $("goal").textContent = !all.credits || isNaN(want) || !(next > 0) ? "Add your grades first, then set a goal." : need <= 0 ? "You’ll stay above that whatever happens." : need > most ? `That can’t be done in ${tidy(next)} ${unit}. The best you could reach is ${show((all.points + most * next) / (all.credits + next))}.` : `You need to average ${show(need)} over your next ${tidy(next)} ${unit}.`;
      if (!shared) save(key, s);
    };
    const course = (t, r, j) => {
      const li = make("li", null, "row" + (school ? " with-type" : "")), set = key => e => { r[key] = e.target.value; run(); };
      const name = make("input", null, "wide", { value: r.n, placeholder: "Course", ariaLabel: `Course ${j + 1} name`, autocomplete: "off", oninput: set("n") });
      let grade;
      if (SCALES[s.scale].percent) grade = make("input", null, "", { value: isNaN(num(r.g)) ? "" : r.g, inputMode: "decimal", placeholder: "%", ariaLabel: `Course ${j + 1} percent`, autocomplete: "off", oninput: set("g") });
      else { grade = make("select", null, "", { ariaLabel: `Course ${j + 1} grade`, onchange: set("g") }); grade.append(new Option("Grade", ""), ...lettersOf(s.scale).map((l, i) => new Option(l.replace("-", "−") + (uni?.ranges?.[i] ? "\u2003\u2003\u2003\u2003" + uni.ranges[i] + "%" : ""), l))); grade.value = lettersOf(s.scale).includes(r.g) ? r.g : ""; }
      li.append(name, grade);
      if (school) { const type = make("select", null, "type", { ariaLabel: `Course ${j + 1} level`, onchange: set("t") }); type.append(new Option("Regular", "regular"), new Option("Honors", "honors"), new Option("AP or IB", "ap")); type.value = r.t; li.append(type); }
      li.append(make("input", null, "credits", { value: r.c, inputMode: "decimal", ariaLabel: `Course ${j + 1} ${unit}`, autocomplete: "off", oninput: set("c") }), make("button", "×", "x", { type: "button", ariaLabel: `Remove course ${j + 1}`, onclick: () => { t.rows.splice(j, 1); if (!t.rows.length) t.rows.push(blank()); draw(); } }));
      return li;
    };
    const draw = () => {
      $("terms").replaceChildren(...s.terms.map((t, i) => {
        const box = make("fieldset", null, "term"), head = make("div", null, "term-head"), list = make("ul", null, "rows");
        box.append(make("legend", t.n || `Term ${i + 1}`, "hide"));
        head.append(make("input", null, "term-name", { value: t.n, ariaLabel: `Name of term ${i + 1}`, autocomplete: "off", oninput: e => { t.n = e.target.value; run(); } }), make("output", "", "term-gpa"));
        if (s.terms.length > 1) head.append(make("button", "Remove", "quiet", { type: "button", ariaLabel: `Remove ${t.n || "term " + (i + 1)}`, onclick: () => { s.terms.splice(i, 1); draw(); } }));
        const labels = make("div", null, "row labels" + (school ? " with-type" : "")); labels.ariaHidden = "true"; labels.append(make("span", "Course"), make("span", "Grade"), ...(school ? [make("span", "Level")] : []), make("span", unit[0].toUpperCase() + unit.slice(1)), make("span", ""));
        list.append(...t.rows.map((r, j) => course(t, r, j)));
        box.append(head, labels, list, make("button", "Add a course", "btn", { type: "button", onclick: () => { t.rows.push(blank()); draw(); $("terms").children[i].querySelector("ul").lastElementChild.querySelector("input").focus(); } }));
        return box;
      }));
      if (!uni) $("scale").value = s.scale; $("own").hidden = s.scale !== "own";
      $("own-list").replaceChildren(...LETTERS.map((l, i) => { const lab = make("label", l.replace("-", "−")); lab.append(make("input", null, "", { value: s.own[i], inputMode: "decimal", autocomplete: "off", oninput: e => { s.own[i] = e.target.value; run(); } })); return lab; }));
      for (const [id, o, k] of [["prior-gpa", s.prior, "gpa"], ["prior-credits", s.prior, "credits"], ["goal-gpa", s, "want"], ["goal-credits", s, "next"]]) { $(id).value = o[k]; $(id).oninput = e => { o[k] = e.target.value; run(); }; }
      run();
    };
    if (!uni) $("scale").onchange = e => { s.scale = e.target.value; draw(); };
    $("add-term").onclick = () => { s.terms.push({ n: "Term " + (s.terms.length + 1), rows: [blank(), blank(), blank(), blank(), blank()] }); draw(); $("terms").lastElementChild.querySelector("input").focus(); };
    $("clear").onclick = () => { if (!confirm("Clear all your courses and start again?")) return; s = fresh(); shared = false; history.replaceState(null, "", location.pathname); draw(); };
    $("share").onclick = () => copy(location.href.split("#")[0] + "#g=" + btoa(encodeURIComponent(JSON.stringify(s))));
    if (shared) { $("note").textContent = "This came from a shared link. Changes you make here won’t replace your own saved courses."; $("note").hidden = false; }
    draw(); ready = true;
  }
}
