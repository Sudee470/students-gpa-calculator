#!/usr/bin/env python3
"""Writes every page of Students GPA Calculator. Change the words here, then run: python3 make-pages.py"""
import json
from html import escape
from pathlib import Path
from schools import SCHOOLS

NAME = "Students GPA Calculator"
SITE = "https://studentsgpacalculator.ca"  # change this if the site gets another address
HERE = Path(__file__).parent
ADS = '<meta name="google-adsense-account" content="ca-pub-5485156668753678">'
# Proves to Google Search Console that the site is ours. Keep it.
VERIFY = '<meta name="google-site-verification" content="FJ97373cVQq3xipMO-sh_xw3w4wHQhXZt0ckQtVYHDs">'
LOGO = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="#ffabd6" d="M6 3h5v12H6z"/><path fill="#ffe94a" d="M13.500 1h5v14h-5z"/><path fill="#9cf0b0" d="M21 4h5v11h-5z"/><path fill="#3a35d0" d="M2 12h28v15a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z"/><path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M12 21h8"/></svg>'

GROUPS = [
    ("Canadian universities", "orange", [("gpa-scales-canada", "Compare all scales", "")] + [(u["slug"], u["short"], "") for u in SCHOOLS]),
    ("Grades", "yellow", [
        ("final-grade-calculator", "Final grade calculator", "What you need on the final"),
        ("index", "GPA calculator", "Term and overall GPA, with a goal planner"),
        ("high-school-gpa-calculator", "High school GPA", "Weighted for honors, AP and IB"),
        ("grade-calculator", "Class grade tracker", "Your grade so far, from every mark"),
        ("percent-to-gpa", "Percent to GPA", "Percent, letter and 4.0 scale")]),
    ("Writing", "blue", [
        ("citation-generator", "Citation maker", "APA, MLA and Chicago from a DOI, ISBN or link"),
        ("apa-citation-generator", "APA 7 citations", "References and in-text"),
        ("mla-citation-generator", "MLA 9 citations", "Works Cited and in-text"),
        ("chicago-citation-generator", "Chicago citations", "Footnotes and bibliography"),
        ("word-counter", "Word counter", "Words, pages and speaking time")]),
    ("Time", "pink", [
        ("study-timer", "Study timer", "Focus and break rounds, with a streak"),
        ("assignment-planner", "Assignment planner", "Turns a due date into small steps")]),
    ("Guides", "green", [
        ("how-to-raise-your-gpa", "How to raise your GPA", "What moves it, with real numbers"),
        ("how-to-cite-a-website", "How to cite a website", "In all three styles, even with no author"),
        ("how-to-study-for-finals", "How to study for finals", "A two-week plan that works")])]
ICONS = {  # simple 24 by 24 line drawings
    "final-grade-calculator": "M5 3h10l4 4v14H5zM15 3v4h4M8.500 14l2.500 2.500 4.500-5",
    "index": "M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01",
    "high-school-gpa-calculator": "M2 9l10-5 10 5-10 5zM6 11.500V17c3 2.500 9 2.500 12 0v-5.500M22 9v6",
    "grade-calculator": "M4 20V11M10 20V5M16 20v-7M21 20H2",
    "percent-to-gpa": "M19 5L5 19M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    "citation-generator": "M4 17c3 0 5-2 5-6V7H4v5h4M14 17c3 0 5-2 5-6V7h-5v5h4",
    "apa-citation-generator": "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6",
    "mla-citation-generator": "M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14",
    "chicago-citation-generator": "M4 6h16M4 11h16M4 18h7M15 15l2-1v6",
    "word-counter": "M4 6h16M4 11h16M4 16h9M17 14v6M14 17h6",
    "study-timer": "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M9 2h6",
    "assignment-planner": "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",
    "how-to-raise-your-gpa": "M3 17l6-6 4 4 8-9M15 6h6v6",
    "how-to-cite-a-website": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
    "how-to-study-for-finals": "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.6.5.8 1 .8 1.500h5.400c0-.5.2-1 .8-1.500A6 6 0 0 0 12 3z"}
icon = lambda n: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{ICONS[n]}"/></svg>'
ART = '''<svg class="art" viewBox="0 0 300 130" aria-hidden="true"><g class="float a"><rect x="34" y="22" width="78" height="96" rx="7" fill="#fff" stroke="#1b1b3a" stroke-width="3" transform="rotate(-8 73 70)"/><g transform="rotate(-8 73 70)"><path d="M48 78h50M48 90h50M48 102h32" stroke="#c6cbe8" stroke-width="4" stroke-linecap="round"/><path d="M53 62l10-28 10 28M57 53h12M82 40v14M75 47h14" fill="none" stroke="#e0406a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></g><g class="float b"><g transform="rotate(32 170 66)"><path d="M160 20h20v72h-20z" fill="#ffd23c" stroke="#1b1b3a" stroke-width="3"/><path d="M160 92h20l-10 22z" fill="#ffe7c2" stroke="#1b1b3a" stroke-width="3" stroke-linejoin="round"/><path d="M167 107l3 7 3-7z" fill="#1b1b3a"/><path d="M160 8h20v12h-20z" fill="#ff8fc4" stroke="#1b1b3a" stroke-width="3"/></g></g><g class="float c"><circle cx="252" cy="62" r="33" fill="#8fe8a8" stroke="#1b1b3a" stroke-width="3"/><path d="M237 63l11 11 20-23" fill="none" stroke="#1b1b3a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'''
TONE = {n: tone for _, tone, items in GROUPS for n, _, _ in items}
href = lambda n: "./" if n == "index" else n + ".html"
listed = []

def tools(now=""):
    def group(g, tone, items):
        items = [i for i in items if i[0] != now]
        if tone == "orange": return f'<h3>{"GPA calculator for your university" if now == "index" else g}</h3><ul class="chips orange">' + "".join(f'<li><a href="{href(n)}">{t}</a></li>' for n, t, _ in sorted(items, key=lambda i: i[0] == "gpa-scales-canada")) + "</ul>"
        return f'<h3>{g}</h3><ul class="tools {tone}">' + "".join(f'<li><a href="{href(n)}">{icon(n)}<div><b>{t}</b><span>{d}</span></div></a></li>' for n, t, d in items) + "</ul>"
    return '<section class="wrap" id="all"><h2>' + ("More free student tools" if now == "index" else "More tools") + "</h2>" + "".join(group(*g) for g in GROUPS) + "</section>"

def faq(items): return '<section class="wrap"><h2>Common questions</h2>' + "".join(f"<h3>{q}</h3><p>{a}</p>" for q, a in items) + "</section>"

def page(name, title, about, h1, lead, body, tool="", scripts=(), style="", net="'none'", kind="tool", school=None):
    tone = TONE.get(name, "yellow"); url = f"{SITE}/{'' if name == 'index' else name}"; root = "/" if name == "404" else ""
    assert name == "404" or (len(title) <= 60 and 60 <= len(about) <= 165), (name, len(title), len(about))
    nav = "".join(f'<a href="{href(n)}"{" aria-current=page" if n == name else ""}><span>{t}</span></a>' for n, t in [("index", "GPA"), ("final-grade-calculator", "Final"), ("citation-generator", "Cite"), ("study-timer", "Timer")]) + ('<a href="#all">All tools</a>' if 'id="all"' in body else '<a href="./#all">All tools</a>')
    me = {"@type": "Person", "name": "Sudeep Bhattarai", "url": "https://sudeepbhattarai.pages.dev/"}
    data = {"@context": "https://schema.org", "@type": "WebApplication", "name": title, "url": url, "description": about, "applicationCategory": "EducationalApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}} if kind == "tool" else {"@context": "https://schema.org", "@type": "Article", "headline": title, "description": about, "url": url, "author": me}
    if name == "index": data = [data, {"@context": "https://schema.org", "@type": "WebSite", "name": NAME, "url": url}]
    elif name != "404":
        data = [data, {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": NAME, "item": SITE + "/"}, {"@type": "ListItem", "position": 2, "name": title, "item": url}]}]
    search = '<meta name="robots" content="noindex">' if name == "404" else f'''<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{NAME}">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(about)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/share.png">
<meta name="twitter:card" content="summary_large_image">''' + (f'\n<script type="application/ld+json">{json.dumps(data, ensure_ascii=False)}</script>' if kind != "plain" else "") + ("\n" + VERIFY if name == "index" else "")
    html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; manifest-src 'self'; worker-src 'self'; connect-src {net}; base-uri 'none'; form-action 'none'">
{ADS}
<title>{escape(title + (" | " + NAME if len(title + NAME) <= 65 else ""))}</title>
<meta name="description" content="{escape(about)}">
<link rel="icon" href="{root}icon.svg" type="image/svg+xml">
<link rel="icon" href="{root}icon-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="{root}icon-180.png">
<link rel="manifest" href="{root}site.webmanifest">
<meta name="theme-color" content="#3a35d0">
<link rel="stylesheet" href="{root}style.css">
{search}
</head>
<body class="{tone}"{f' data-tool="{tool}"' if tool else ""}{f' data-style="{style}"' if style else ""}{f' data-school="{escape(json.dumps(school))}"' if school else ""}>
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><a class="brand" href="{root or "./"}">{LOGO}{NAME}</a>{"" if name == "404" else f'<nav aria-label="Main tools">{nav}</nav>'}</header>
<main id="main">
''' + (f'<div class="desk"><div class="wrap"><div class="top"><div><h1>{h1}</h1><p class="lead">{lead}</p></div>{ART}</div>\n{body.split("<!--below-->")[0]}</div></div>\n{body.split("<!--below-->")[1]}' if "<!--below-->" in body else f'<div class="wrap prose"><h1>{h1}</h1>{f"<p class=lead>{lead}</p>" if lead else ""}{body.split("<!--tools-->")[0]}</div>{body.split("<!--tools-->")[1] if "<!--tools-->" in body else ""}') + f'''
</main>
<footer><div class="bar"><p>{NAME}. Free, with no sign-up.</p><button class="btn" type="button" id="install" hidden>Install the app</button>{"" if name == "404" else '<p><a href="about.html">About</a><a href="privacy.html">Privacy</a></p>'}</div></footer>
<div id="live" role="status"></div>
{"".join(f'<script src="{s}.js"></script>' for s in (("core",) + tuple(scripts) if scripts else ()))}
</body>
</html>
'''
    (HERE / f"{name}.html").write_text(html)
    if name != "404": listed.append(url)

SAVED = '<p class="fine">Saved in this browser, so it’s here when you come back. Nothing is sent to us.</p>'
NOJS = "<noscript><p>This tool needs JavaScript, which is turned off in your browser.</p></noscript>"
RESULT = '<div class="card result">' + NOJS + '<div class="score"><div id="ring"><output id="big" aria-describedby="said">–</output></div><p id="said" aria-live="polite"></p></div>{more}</div>'

# ---------- Grades ----------
def ask(i, label, small, value): return f'<label class="field">{label}<span class="unit"><input id="{i}" inputmode="decimal" autocomplete="off" value="{value}"></span><small>{small}</small></label>'
FINAL = '<div class="split"><form id="tool" class="card ask" action="#">' + ask("now", "Your grade now", "Before the final", 78) + ask("weight", "The final is worth", "Check your course outline", 40) + ask("want", "You want to finish with", "The grade you’re aiming for", 80) + "</form>" + RESULT.format(more='<div class="btns"><button class="btn main" type="button" id="share-card">Share</button></div><table id="lines"><thead></thead><tbody></tbody></table>') + "</div>"
page("final-grade-calculator", "Final grade calculator: what do I need on the final?", "Work out the mark you need on your final exam to pass or get the grade you want, and see how every possible score would turn out.",
     "What do I need on the <mark>final?</mark>", "Three numbers in, one answer out.", FINAL + "<!--below-->" + faq([
         ("How is this worked out?", "Take the grade you want, subtract the part you’ve already earned, and divide by the weight of the final. With 78% now, a final worth 40% and a goal of 80%: (80 − 78 × 0.6) ÷ 0.4 = 83%."),
         ("How do I find my grade before the final?", 'Use the <a href="grade-calculator.html">class grade tracker</a>. Enter each mark and its weight, and it gives your grade so far.'),
         ("What if I only need to pass?", "Put your school’s passing grade in the last box. It is often 50% or 60%, and some courses also make you pass the final itself. Your course outline will say."),
         ("What if the answer is more than 100%?", "Then that grade needs bonus marks. The page tells you the best you can still reach, so you can set a goal that works."),
         ("What if the final replaces a midterm?", "Work it out twice. Once as normal, and once with the final’s weight and the midterm’s weight added together. Your course uses whichever is better."),
     ]) + tools("final-grade-calculator"), "final", ["grades"])

GPA = lambda school, unit="Credits", uni=False: '<div class="split"><div id="tool" class="card">' + ('' if uni else '<div class="two"><label class="field">Grading scale<select id="scale"><option value="four">4.0 (A+ is 4.0)</option><option value="fourthree">4.3 (A+ is 4.3)</option><option value="twelve">12 points</option><option value="percent">Percent</option><option value="own">My school’s own scale</option></select></label></div>') + '<div id="own" hidden><p class="tip">Type the points your school gives for each letter.</p><div id="own-list"></div></div><div id="terms"></div><div class="btns"><button class="btn" type="button" id="add-term">' + ("Add a year" if school else "Add a term") + '</button><button class="quiet" type="button" id="clear">Start again</button></div></div><div>' + RESULT.format(more='<p id="note" class="note" hidden></p><div class="btns"><button class="btn main" type="button" id="share-card">Share</button><button class="btn" type="button" id="share">Copy a link to this</button></div>') + '<div class="card"><h2>Reach a goal</h2><div class="two"><label class="field">GPA I want<input id="goal-gpa" inputmode="decimal" autocomplete="off"></label><label class="field">' + unit + ' still to take<input id="goal-credits" inputmode="decimal" autocomplete="off"></label></div><p id="goal" class="note" aria-live="polite"></p><details><summary>I already have a GPA</summary><div class="two"><label class="field">GPA so far<input id="prior-gpa" inputmode="decimal" autocomplete="off"></label><label class="field">' + unit + ' so far<input id="prior-credits" inputmode="decimal" autocomplete="off"></label></div></details></div>' + SAVED + "</div></div>"
page("index", "GPA calculator for Canadian university and college", "Free GPA calculator for students in Canada and beyond. Use your own university’s scale, add up every term, and see what you need to reach your goal.",
     "<mark>GPA</mark> calculator for students", "Add your courses. Your GPA updates as you go.", GPA(False) + "<!--below-->" + tools("index") + faq([
         ("How do I work out GPA by hand?", "Multiply each grade’s points by the course’s credits, add those up, and divide by the total credits. An A (4.0) in a 3-credit course and a B (3.0) in a 4-credit course is (12 + 12) ÷ 7 = 3.43."),
         ("Which scale should I pick?", 'Look at your transcript or your school’s website. Most American colleges use 4.0. Canadian universities each have their own, so <a href="gpa-scales-canada.html">find yours in the list</a>. If it isn’t there, choose “My school’s own scale” and type in the points.'),
         ("What about pass or fail courses?", "Leave the grade empty. They usually don’t count in a GPA."),
         ("What if I repeated a course?", "It depends on the school. Many count only the better or the newer grade, so enter just that one. Others average both."),
         ("How do I add earlier years?", "Open “I already have a GPA” and type your GPA and credits so far, or press “Add a term” to enter each one."),
              ("Can I use it like an app?", "Yes, and it works without internet once you’ve opened it. On iPhone or iPad, tap Share in Safari and then “Add to Home Screen”. On Android or a computer, choose “Install” in the browser menu."),
         ("Is it free, and is my work private?", "Yes to both. There is no sign-up, and your grades stay in your own browser. Only a link you copy and share carries them."),
     ]), "gpa", ["grades"])
page("high-school-gpa-calculator", "High school GPA calculator, weighted and unweighted", "Work out your weighted and unweighted high school GPA together, with honors, AP and IB courses counted. Free, with no sign-up.",
     "High school <mark>GPA</mark> calculator", "Weighted and unweighted, side by side.", GPA(True) + "<!--below-->" + faq([
         ("What’s the difference between weighted and unweighted?", "Unweighted treats every class the same, so the most you can get is usually 4.0. Weighted adds points for harder classes, so an A in AP is worth 5.0."),
         ("How many points do honors and AP add?", "This page adds 0.5 for honors and 1.0 for AP or IB, which is common in the United States. Some schools add different amounts, and an F gets nothing extra."),
         ("Which one do colleges look at?", "Often both, and many work out their own version from your transcript. Which courses you took matters too."),
         ("What do I put for credits?", "Use 1 for a full-year class and 0.5 for a half-year class, unless your school does it another way."),
     ]) + tools("high-school-gpa-calculator"), "hsgpa", ["grades"])

page("grade-calculator", "Grade calculator: your class grade so far", "Add your marks and weights to see your grade so far in a class, and what you need on the rest of the course to finish where you want.",
     "Your <mark>grade so far</mark>", "Add each mark as it comes back. Leave the ones you don’t have yet empty.",
     '<div class="split"><div id="tool" class="card"><div class="labels mark-labels" aria-hidden="true"><span>What</span><span>Mark</span><span>Weight</span></div><ul id="rows" class="rows"></ul><div class="btns"><button class="btn" type="button" id="add">Add a mark</button><button class="quiet" type="button" id="clear">Clear all</button></div></div><div>' + RESULT.format(more='<p id="note" class="note" hidden></p><div class="btns"><button class="btn main" type="button" id="share-card">Share</button></div>') + '<div class="card ask"><label class="field">I want to finish with<span class="unit"><input id="want" inputmode="decimal" autocomplete="off"></span></label></div>' + SAVED + "</div></div><!--below-->" + faq([
         ("What is a weight?", "How much of the final grade something counts for. If assignments are worth 20% of the course, their weight is 20. All the weights together should make 100."),
         ("How do I enter several quizzes?", "If quizzes are worth 10% in total and there are five, give each one a weight of 2."),
         ("Why is my grade different from my school’s website?", "Some schools count missing work as zero before it is due, or drop your lowest mark. This page counts only the marks you enter."),
     ]) + tools("grade-calculator"), "class", ["grades"])

LINES = [("97–100", "A+", "4.0"), ("93–96", "A", "4.0"), ("90–92", "A−", "3.7"), ("87–89", "B+", "3.3"), ("83–86", "B", "3.0"), ("80–82", "B−", "2.7"), ("77–79", "C+", "2.3"), ("73–76", "C", "2.0"), ("70–72", "C−", "1.7"), ("67–69", "D+", "1.3"), ("63–66", "D", "1.0"), ("60–62", "D−", "0.7"), ("Below 60", "F", "0.0")]
page("percent-to-gpa", "Percent to GPA converter and 4.0 scale chart", "Turn a percentage into a letter grade and a GPA on the 4.0 scale, with the full chart most American schools use.",
     "<mark>Percent</mark> to GPA", "The usual American 4.0 scale.", '<div class="split"><form id="tool" class="card ask" action="#">' + ask("percent", "My percentage", "Type any mark", 85) + "</form>" + RESULT.format(more="") + "</div><!--below-->" + '<section class="wrap"><h2>GPA scale chart</h2><table><thead><tr><th scope="col">Percent</th><th scope="col">Letter</th><th scope="col">GPA</th></tr></thead><tbody>' + "".join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>' for a, b, c in LINES) + "</tbody></table></section>" + faq([
         ("Is this the same at every school?", 'No. In Canada, for example, 85% is an A at many universities, but a B on this chart. <a href="gpa-scales-canada.html">See the Canadian scales</a>. Always use your own school’s chart for anything official.'),
         ("Can I turn my average into a GPA?", 'Not exactly. Convert each course first and then average, because a GPA is made from letter grades. The <a href="./">GPA calculator</a> does that for you.'),
         ("What if I’m applying to a school in another country?", "Send your marks as they are. The school converts them itself, or asks you to use a service such as WES."),
     ]) + tools("percent-to-gpa"), "percent", ["grades"])

# ---------- Universities ----------
minus = lambda l: l.replace("-", "−")
pts = lambda u, p: f"{p}" if u["system"] in ("12-point", "10-point", "percent") else f"{p:.2f}" if u["system"] == "4.33" else f"{p:.1f}"
def ranges(u):
    low = [c for _, _, c in u["scale"]]
    return [None if c is None else f"{c}–{100 if i == 0 else low[i - 1] - 1}" for i, c in enumerate(low)]
def at(u, percent):
    if u.get("percent"): return f"{percent}%"
    return next((f"{pts(u, p)} ({minus(l)})" for l, p, c in u["scale"] if c is not None and percent >= c), "Set by instructor")
def example(u):
    w = u["weight"]; t = lambda v: f"{v:g}"
    if u.get("percent"): rows = [("85%", 85, w), ("78%", 78, w), ("75% in a lab", 75, w / 2)]
    else: get = {l: p for l, p, _ in u["scale"]}; rows = [("an A", get["A"], w), ("a B+", get["B+"], w), ("a C+", get["C+"], w * 2)]
    total = sum(p * c for _, p, c in rows); credits = sum(c for *_, c in rows); value = total / credits
    shown = f"{int(value * 100 + 1e-7) / 100:.2f}" if u.get("cut") else f"{value + 1e-9:.{u['places']}f}"
    return f"<p>Say you get {rows[0][0]} ({t(rows[0][2])} {u['unit']}), {rows[1][0]} ({t(rows[1][2])}) and {rows[2][0]} ({t(rows[2][2])}).</p><p class=\"sample\">(" + " + ".join(f"{t(p)} × {t(c)}" for _, p, c in rows) + f") ÷ {t(credits)} = <b>{shown}{'%' if u.get('percent') else ''}</b></p>"
for u in SCHOOLS:
    r = ranges(u); has = r[0] is not None; perc = u.get("percent")
    system = "percent average" if perc else f"{u['system']} scale"
    want = "80" if perc else {4: "3.5", 4.3: "3.5", 4.33: "3.5", 4.5: "3.5", 12: "10", 10: "8"}[u["top"]]
    data = {"id": u["slug"].split("-")[0], "name": u["name"], "top": u["top"], "unit": u["unit"], "weight": u["weight"], "want": want, "places": u["places"], "letters": [l for l, _, _ in u["scale"]], "points": [p for _, p, _ in u["scale"]]}
    if has and not perc: data["ranges"] = r
    for k in ("percent", "floor", "cut"):
        if u.get(k): data[k] = u[k]
    chart = "<table><thead><tr><th scope=\"col\">Letter</th>" + ("<th scope=\"col\">Percent</th>" if has else "") + ("" if u.get("no_points") else f"<th scope=\"col\">{'Counts as' if perc else 'Points'}</th>") + "</tr></thead><tbody>" + "".join(f'<tr><th scope="row">{minus(l)}</th>' + (f"<td>{r[i]}</td>" if has else "") + ("" if u.get("no_points") else f"<td>{pts(u, p)}</td>") + "</tr>" for i, (l, p, _) in enumerate(u["scale"])) + "</tbody></table>"
    page(u["slug"], f"{u['short']} GPA calculator: {system}", f"Work out your {u['name']} {'average' if perc else 'GPA'} with the official {system}. Add every term, and see what you need to reach your goal.",
         f"{u['short']} <mark>GPA</mark> calculator", (f"Your average, the way {u['short']} works it out." if perc else f"Uses {u['name'].replace('University of', 'the University of')}’s own {system}."),
         GPA(False, u["unit"].capitalize(), True) + f'<!--below--><section class="wrap"><h2>How it works at {u["short"]}</h2><ul class="facts">' + "".join(f"<li>{f}</li>" for f in u["facts"]) + f'</ul></section><section class="wrap"><h2>{u["short"]} grading scale</h2>{chart}<p class="fine">Source: <a href="{u["url"]}">{u["page"]}</a>, checked December 2026. We aren’t connected to {u["name"].replace("University of", "the University of")}. Your transcript is always the official answer.</p></section><section class="wrap"><h2>An example</h2>{example(u)}</section>' + faq(u["qa"]) + tools(u["slug"]), "gpa", ["grades"], kind="tool", school=data)

page("gpa-scales-canada", "GPA scales at Canadian universities, compared", f"What 90, 85, 80, 75 and 70 percent are worth at {len(SCHOOLS)} Canadian universities, from 4.0 and 4.5 to 10 and 12 points, with a calculator for each.",
     "GPA scales at Canadian universities", "The same mark can be worth something different at every school.", '<div class="wide-table"><table class="compare"><thead><tr><th scope="col">University</th><th scope="col">Scale</th>' + "".join(f'<th scope="col">{p}%</th>' for p in (90, 85, 80, 75, 70)) + "</tr></thead><tbody>" + "".join(f'<tr><th scope="row"><a href="{href(u["slug"])}">{u["name"]}</a></th><td>{u["system"].capitalize()}</td>' + ("".join(f"<td>{at(u, p)}</td>" for p in (90, 85, 80, 75, 70)) if u["scale"][0][2] is not None else '<td colspan="5">Letters only. Your instructor sets the percent.</td>') + "</tr>" for u in SCHOOLS) + """</tbody></table></div>
<p class="fine">From each university’s own page, checked December 2026. Choose a university for its full scale and the source.</p>
<h2>What the table shows</h2><ul><li><b>An 85% can be a 3.9 or a 4.0.</b> U of T gives 4.0 from 85% up. York gives 3.9 and keeps 4.0 for 90%.</li><li><b>A 75% isn’t always the same letter.</b> At uOttawa it’s a B+. At U of T, York and McMaster it’s a B.</li><li><b>An A+ can go past 4.0.</b> It’s 4.3 at Queen’s, Concordia and Dalhousie, 4.33 at TMU and SFU, and 4.5 at Manitoba.</li></ul>
<h2>Can I convert one scale to another?</h2><p>Not exactly. Dividing a 12-point GPA by 3 looks right but gives the wrong answer. An A at McMaster is 11, and 11 ÷ 3 is 3.67, but an A is 4.0 on most 4-point scales. Convert each course by its letter, then work out the average again.</p>
<h2>Applying to medical or law school in Ontario?</h2><p>The application centre (OUAC) uses its own conversion table instead of your university’s GPA. Use <a href="https://www.ouac.on.ca/guide/omsas-gpa-calculations/">OUAC’s instructions</a> for that.</p>
<h2>My university isn’t here</h2><p>Open the <a href="./">GPA calculator</a>, choose “My school’s own scale” and type the points from your transcript or calendar.</p><!--tools-->""" + tools("gpa-scales-canada"), kind="article")

# ---------- Citations ----------
def box(i, label, small="", kind="text", extra=""): return f'<label class="field"><span id="{i}-label">{label}</span><input id="{i}" type="{kind}" autocomplete="off"{extra}>{f"<small>{small}</small>" if small else ""}</label>'
pill = lambda name, items: "".join(f'<label><input type="radio" name="{name}" value="{v}"><span>{t}</span></label>' for v, t in items)
MONTH = '<label class="field"><span>Month</span><select id="month"><option value="">None</option>' + "".join(f'<option value="{i}">{m}</option>' for i, m in enumerate("January February March April May June July August September October November December".split(), 1)) + "</select></label>"
CITE = '<div class="split"><div id="tool" class="card stack"><form id="find-form" action="#"><label class="label" for="find">Fill it in for me</label><div class="find"><input id="find" autocomplete="off" placeholder="Paste a DOI, ISBN or link"><button class="btn main">Find</button></div><p id="find-said" class="tip" role="status"></p></form><fieldset class="pills"><legend>What are you citing?</legend>' + pill("kind", [("web", "Website"), ("journal", "Journal article"), ("book", "Book"), ("chapter", "Book chapter"), ("news", "News"), ("video", "Video")]) + '</fieldset><div><p class="label" id="authors-label">Authors</p><ul id="authors" class="rows"></ul><button class="quiet" type="button" id="add-authors">Add another</button></div>' + box("title", "Title") + '<p id="case-tip" class="tip"></p><div class="two">' + box("site", "Website name") + box("publisher", "Publisher") + box("edition", "Edition", "If not the first", extra=' inputmode="numeric"') + box("volume", "Volume") + box("issue", "Issue") + box("pages", "Pages", "Such as 12–30") + box("year", "Year", extra=' inputmode="numeric" maxlength="4"') + MONTH + box("day", "Day", extra=' inputmode="numeric" maxlength="2"') + '</div><div id="editors-box"><p class="label">Editors of the book</p><ul id="editors" class="rows"></ul><button class="quiet" type="button" id="add-editors">Add another</button></div>' + box("doi", "DOI", "Use this instead of a link if there is one") + box("url", "Web address", kind="url") + '<div class="two">' + box("accessed", "Date you looked at it", "For pages with no date", kind="date") + box("quoted", "Page you’re quoting", "Goes in the in-text citation") + '</div></div><div><div class="card result"><fieldset class="pills"><legend>Style</legend>' + pill("style", [("apa", "APA 7"), ("mla", "MLA 9"), ("chicago", "Chicago")]) + '</fieldset>' + NOJS + '<p id="entry" class="hang" aria-live="polite"></p><dl id="in-text"></dl><div class="btns"><button class="btn main" type="button" id="add-source">Add to my list</button><button class="btn" type="button" id="copy-entry">Copy</button><button class="quiet" type="button" id="clear">Clear</button></div></div><p class="fine">Saved in this browser. When you look up a DOI or ISBN, only that number is sent, to Crossref or Open Library.</p></div></div><!--below--><section class="wrap keep" id="list-box" hidden><h2 id="list-title">References</h2><ol id="list"></ol><div class="btns"><button class="btn main" type="button" id="copy-list">Copy the whole list</button><button class="btn" type="button" id="word-list">Download for Word</button><button class="quiet" type="button" id="empty-list">Remove all</button></div></section>'
NET = "https://api.crossref.org https://openlibrary.org"
CHECK = ("Is it always right?", "It follows the published rules, but it can only use what you type. Check names, capitals and dates against the real source, and follow your teacher’s instructions if they differ.")
page("citation-generator", "Free citation generator: APA, MLA and Chicago", "Make APA 7, MLA 9 and Chicago citations from a DOI, ISBN or link. Build your reference list and copy it into Word. No sign-up.",
     "<mark>Citation</mark> maker", "Paste a DOI, ISBN or link, or fill in the boxes.", CITE + faq([
         ("What is a DOI?", "A permanent number for a journal article, such as 10.1038/s41586-020-2649-2. It’s usually on the first page or beside the title online. Paste it here and the details fill in by themselves."),
         ("Can I switch styles later?", "Yes. Your list is saved as details, not text, so press another style and every citation changes."),
         ("How do I get the list into my essay?", "Press “Copy the whole list” and paste it into Word or Google Docs. The italics and hanging indents come with it. You can also download it as a Word file."),
         ("Which style should I use?", "Your course outline or assignment will say. APA is common in psychology, education and nursing, MLA in English and languages, and Chicago in history."),
         CHECK]) + tools("citation-generator"), "cite", ["cite"], net=NET)

def sample(rows): return "".join(f'<h3>{h}</h3><div class="sample"><p class="hang">{t}</p></div>' for h, t in rows)
page("apa-citation-generator", "APA citation generator (7th edition)", "Make APA 7th edition references and in-text citations for websites, journal articles, books and videos, with clear examples.",
     "<mark>APA 7</mark> citation maker", "References and in-text citations.", CITE + '<section class="wrap"><h2>APA 7 examples</h2>' + sample([
         ("Website", "Bologna, C. (2019, October 31). <em>Why some people with anxiety love watching horror movies</em>. HuffPost. https://…"),
         ("Journal article", "Rybaczewska, M., &amp; Sparks, L. (2022). Ageing consumers and e-commerce activities. <em>Ageing and Society</em>, <em>42</em>(8), 1879–1898. https://doi.org/10.1017/S0144686X20001932"),
         ("Book", "Sapolsky, R. M. (2017). <em>Behave: The biology of humans at our best and worst</em>. Penguin Books."),
         ("YouTube video", "Harvard University. (2019, August 28). <em>Soft robotic gripper for jellyfish</em> [Video]. YouTube. https://…")]) + "</section>" + faq([
         ("How do I cite in the text?", "Put the author’s last name and the year in brackets: (Sapolsky, 2017). For a direct quote add the page: (Sapolsky, 2017, p. 12). With three or more authors, use the first name and “et al.”"),
         ("What if there’s no author?", "Move the title to the front, and use the title in the text."),
         ("What if there’s no date?", "Write n.d., which means “no date”: (Smith, n.d.)."),
         ("What do I call the list?", "References, in bold and centred at the top of a new page. Put it in alphabetical order, double spaced, with a hanging indent."), CHECK]) + tools("apa-citation-generator"), "cite", ["cite"], style="apa", net=NET)
page("mla-citation-generator", "MLA citation generator (9th edition)", "Make MLA 9th edition Works Cited entries and in-text citations for websites, books, articles and videos, with clear examples.",
     "<mark>MLA 9</mark> citation maker", "Works Cited entries and in-text citations.", CITE + '<section class="wrap"><h2>MLA 9 examples</h2>' + sample([
         ("Book", "Mantel, Hilary. <em>Wolf Hall</em>. Picador, 2010."),
         ("Article on a website", "Deresiewicz, William. “The Death of the Artist—and the Birth of the Creative Entrepreneur.” <em>The Atlantic</em>, 28 Dec. 2014, theatlantic.com/…"),
         ("Journal article", "Goldman, Anne. “Questions of Transport: Reading Primo Levi Reading Dante.” <em>The Georgia Review</em>, vol. 64, no. 1, spring 2010, pp. 69-88.")]) + "</section>" + faq([
         ("How do I cite in the text?", "Put the author’s last name and the page in brackets, with no comma: (Mantel 12). A website has no pages, so use only the name."),
         ("What if there’s no author?", "Start with the title. In the text, use a short version of the title."),
         ("Do I need the date I looked at a website?", "Only if the page has no date, or your teacher asks for it. Fill in the date and it’s added when the year is empty."),
         ("What do I call the list?", "Works Cited, centred at the top of a new page. Put it in alphabetical order, double spaced, with a hanging indent."), CHECK]) + tools("mla-citation-generator"), "cite", ["cite"], style="mla", net=NET)
page("chicago-citation-generator", "Chicago citation generator: footnotes, 18th edition", "Make Chicago style footnotes and bibliography entries (18th edition) for books, chapters, articles and websites, with clear examples.",
     "<mark>Chicago</mark> citation maker", "Footnotes, short notes and a bibliography.", CITE + '<section class="wrap"><h2>Chicago examples</h2>' + sample([
         ("Book, in the bibliography", "Lash, Scott, and John Urry. <em>Economies of Signs &amp; Space</em>. Sage Publications, 1994."),
         ("Book, as a footnote", "1. Scott Lash and John Urry, <em>Economies of Signs &amp; Space</em> (Sage Publications, 1994), 241–51."),
         ("Journal article", "MacDonald, Susan Peck. “The Erasure of Language.” <em>College Composition and Communication</em> 58, no. 4 (2007): 585–625."),
         ("Website with no date", "“Band.” Casa de Calexico. Accessed October 27, 2017. http://www.casadecalexico.com/band.")]) + "</section>" + faq([
         ("Which kind of Chicago is this?", "Notes and bibliography, which history and the arts use. Chicago also has an author and date version, which this page doesn’t make."),
         ("What’s new in the 18th edition?", "You no longer need the city where a book was published. Footnotes list up to two authors, then use “et al.” for three or more."),
         ("When do I use the short footnote?", "The first time you cite a source, use the full note. After that, use the short one with the name, short title and page."), CHECK]) + tools("chicago-citation-generator"), "cite", ["cite"], style="chicago", net=NET)

page("word-counter", "Word counter for essays, with pages and time", "Count words, characters, sentences and double-spaced pages, and see how long your essay or speech takes to read. Saves as you type.",
     "<mark>Word</mark> counter", "Paste your essay, or write it here.", '<div class="split"><div id="tool" class="card stack"><label class="hide" for="text">Your text</label><textarea id="text" placeholder="Start typing or paste your text"></textarea><div class="two"><label class="field">Word goal<input id="goal" inputmode="numeric" autocomplete="off" placeholder="Such as 1500"></label></div><button class="quiet" type="button" id="clear">Clear</button></div><div>' + RESULT.replace('<div id="ring">', "<div>").format(more='<progress id="bar" max="1" value="0" aria-label="Progress to your goal" hidden></progress><table id="lines" class="words"><thead></thead><tbody></tbody></table><div id="often" hidden><h3>Words you use a lot</h3><ul id="often-list"></ul></div>') + SAVED + "</div></div><!--below-->" + faq([
         ("How many pages is 1,000 words?", "About 3.6 pages double spaced, or a bit under 2 single spaced, in 12-point Times New Roman."),
         ("How long is a 5-minute speech?", "Around 650 words at a normal speaking speed of 130 words a minute. Practise out loud, because most people speed up when nervous."),
         ("Do references count in the word limit?", "Usually the reference list doesn’t and in-text citations do, but schools differ. Check your assignment."),
     ]) + tools("word-counter"), "words", ["study"])

# ---------- Time ----------
sets = "".join(f'<label class="field">{t}<input id="set-{i}" inputmode="numeric" autocomplete="off"></label>' for i, t in [("focus", "Focus minutes"), ("short", "Short break"), ("long", "Long break")])
page("study-timer", "Study timer: free Pomodoro timer with streaks", "A free Pomodoro study timer with focus and break rounds, a to-do list, a daily streak and a chart of your week. No sign-up needed.",
     "<mark>Study</mark> timer", "Focus, take a break, and do it again.", '<div class="split even"><div class="card timer"><fieldset class="pills"><legend class="hide">Focus or break</legend>' + pill("phase", [("focus", "Focus"), ("short", "Short break"), ("long", "Long break")]) + '</fieldset><div id="dial"><p id="phase">Focus</p><p id="clock" role="timer">25:00</p><p id="rounds">Round 1 of 4</p></div><div class="btns"><button class="btn main" type="button" id="go">Start</button><button class="btn" type="button" id="skip">Skip</button><button class="quiet" type="button" id="reset">Reset</button></div>' + NOJS + '<details><summary>Settings</summary><div class="two">' + sets + '</div><p class="checks"><label><input type="checkbox" id="set-sound"> Play a sound</label> <label><input type="checkbox" id="set-auto"> Start the next round by itself</label></p></details></div><div><div class="card"><h2>What are you working on?</h2><form id="task-form" class="find" action="#"><input id="task" aria-label="Add a task" placeholder="Read chapter 4" autocomplete="off" maxlength="120"><button class="btn">Add</button></form><ul id="tasks"></ul></div><div class="card"><div class="stats"><p>Focused today<b id="today">0 min</b></p><p>Streak<b id="streak">0 days</b></p></div><ul id="week" aria-label="Minutes focused in the last 7 days"></ul><div class="btns"><button class="btn" type="button" id="share-card">Share my streak</button></div></div>' + SAVED + "</div></div><!--below-->" + faq([
         ("What is the Pomodoro method?", "You work for 25 minutes, rest for 5, and take a longer break after four rounds. Short rounds make it easier to start, and the breaks help you keep going."),
         ("Is 25 minutes the best length?", "It’s a good start, not a rule. For essays or problem sets, many people like 50 minutes with a 10-minute break. Change it in Settings."),
         ("What should I do in the break?", "Stand up, get water, look out of a window. Try to stay off your phone, because five minutes there tends to turn into twenty."),
         ("Does it work if I open another tab?", "Yes. It goes by the clock, and the time left shows in the tab’s name. On a phone, keep the page open or the sound may not play."),
     ]) + tools("study-timer"), "timer", ["study"])
page("assignment-planner", "Assignment planner: due date to daily steps", "Enter a due date and get a step-by-step plan for your essay, exam, lab report or presentation, then add it to your calendar.",
     "<mark>Assignment</mark> planner", "Turn one scary due date into small steps.", '<div class="split even"><form id="tool" class="card stack" action="#"><label class="field">What is it called?<input id="name" autocomplete="off" maxlength="80" placeholder="History essay"></label><div class="two"><label class="field">What kind?<select id="kind"><option value="essay">Essay</option><option value="exam">Exam</option><option value="slides">Presentation</option><option value="lab">Lab report</option><option value="group">Group project</option></select></label><label class="field">Due date<input id="due" type="date" required></label></div><button class="btn main">Make my plan</button></form><div><div class="card result" id="empty"><h2>Your plans show up here</h2><p>Add your first assignment. You can tick off each step and put the dates in your phone’s calendar.</p></div>' + NOJS + '<ul id="plans"></ul><div class="btns"><button class="btn" type="button" id="all-ics" hidden>Add everything to my calendar</button></div>' + SAVED + "</div></div><!--below-->" + faq([
         ("How do I put it in my calendar?", "Press “Add to my calendar” and open the file it saves. It works with Apple Calendar and Outlook. In Google Calendar on a computer, use Settings, then Import."),
         ("How early should I start an essay?", "Two weeks is comfortable for 1,500 words: a few days to read, two to outline, a few to write, and two to edit. If you have less time, the plan squeezes the same steps in."),
         ("What if I fall behind?", "Late steps turn red. Do the bold one next, or remove the plan and make a new one from today."),
     ]) + tools("assignment-planner"), "planner", ["study"])

# ---------- Guides ----------
def raise_row(g, c, n, v): return f'<tr><th scope="row">{g:.1f} after {c} credits</th><td>{(g * c + v * n) / (c + n):.2f}</td></tr>'
page("how-to-raise-your-gpa", "How to raise your GPA: what really moves it", "How much one good term can lift your GPA, with real numbers, and which changes help most when you have a lot of credits already.",
     "How to raise your GPA", "", '''<p>The more credits you have, the slower your GPA moves. So the best time to fix it is early, and the best plan depends on the numbers.</p>
<h2>What one great term does</h2><p>Say you take 15 credits and average 3.8.</p><table><thead><tr><th scope="col">Your GPA before</th><th scope="col">After</th></tr></thead><tbody>''' + "".join(raise_row(*r, 15, 3.8) for r in [(2.5, 15), (2.5, 45), (2.5, 90), (3.0, 15), (3.0, 45), (3.0, 90)]) + '''</tbody></table><p>Try your own numbers in the <a href="./">GPA calculator</a>, under “Reach a goal”.</p>
<h2>What helps most</h2><ul><li><b>Retake a course you failed,</b> if your school replaces the old grade. Nothing else moves a GPA as fast. Ask your advisor how it works first.</li><li><b>Put your time into courses with more credits.</b> A better grade in a 4-credit class counts twice as much as in a 2-credit one.</li><li><b>Look at the marks still to come.</b> Use the <a href="final-grade-calculator.html">final grade calculator</a> for each course, and spend your time where the grade can still change.</li><li><b>Think about dropping a course before the deadline.</b> A withdrawal usually doesn’t count in your GPA, but it can affect tuition, aid or a visa. Check before you do it.</li><li><b>Go to office hours early.</b> One visit in week three does more than five in the last week.</li></ul>
<h2>Set a goal you can reach</h2><p>Going from 2.5 to 3.5 with 90 credits done isn’t possible in one term. Going to 2.7 is, and an upward trend looks good on an application.</p><!--tools-->''' + tools("how-to-raise-your-gpa"), kind="article")
page("how-to-cite-a-website", "How to cite a website in APA, MLA and Chicago", "How to cite a website in APA 7, MLA 9 and Chicago style, including pages with no author or no date, with examples you can copy.",
     "How to cite a website", "", '''<p>You need five things: the author, the date, the page title, the website’s name and the address. Or paste the link into the <a href="citation-generator.html">citation maker</a> and fill in what it asks for.</p>
<h2>Where to find the details</h2><ul><li><b>Author:</b> under the title, or at the very end. If there’s no person, use the organization that runs the site.</li><li><b>Date:</b> near the title or at the bottom. Use the latest “updated” date for the page itself. The copyright year in the footer doesn’t count.</li><li><b>Website name:</b> the name of the whole site, such as HuffPost, not the web address.</li></ul>
<h2>APA 7</h2><div class="sample"><p class="hang">Bologna, C. (2019, October 31). <em>Why some people with anxiety love watching horror movies</em>. HuffPost. https://…</p></div><p>In your text: (Bologna, 2019)</p>
<h2>MLA 9</h2><div class="sample"><p class="hang">Bologna, Caroline. “Why Some People with Anxiety Love Watching Horror Movies.” <em>HuffPost</em>, 31 Oct. 2019, www.huffpost.com/…</p></div><p>In your text: (Bologna)</p>
<h2>Chicago</h2><div class="sample"><p class="hang">Bologna, Caroline. “Why Some People with Anxiety Love Watching Horror Movies.” HuffPost. October 31, 2019. https://…</p></div>
<h2>No author</h2><p>First check whether an organization wrote it. If so, use its name as the author. If not, start with the title in all three styles.</p>
<h2>No date</h2><ul><li><b>APA:</b> write (n.d.) where the date goes.</li><li><b>MLA:</b> leave the date out and add when you looked at it: Accessed 5 Mar. 2027.</li><li><b>Chicago:</b> write “Accessed March 5, 2027” in place of the date.</li></ul>
<h2>Mistakes teachers notice</h2><ul><li>Only pasting the link. A link by itself isn’t a citation.</li><li>Capitals. APA uses them only for the first word, the word after a colon, and names. MLA and Chicago capitalize the main words.</li><li>Sources in the list that never appear in the essay, or the other way round.</li></ul><!--tools-->''' + tools("how-to-cite-a-website"), kind="article")
page("how-to-study-for-finals", "How to study for finals: a two-week plan", "A simple two-week plan for finals that uses practice tests and spaced review, plus what to do if you only have a few days left.",
     "How to study for finals", "", '''<p>Reading your notes again feels useful, but testing yourself works better. This plan is built around that.</p>
<h2>First, decide where your time goes</h2><p>For each course, work out <a href="final-grade-calculator.html">what you need on the final</a>. Give the most time to courses where the final is worth a lot and your grade can still move.</p>
<h2>The two weeks</h2><ul class="plan-days"><li><b>Days 1 and 2:</b> list every topic for each exam. Mark each one green, yellow or red by how well you know it.</li><li><b>Days 3 to 7:</b> start with red topics. Read a little, close the book, and write down all you remember. Then check what you missed.</li><li><b>Days 8 to 11:</b> do practice questions and old exams. Mix the topics up, because the real exam will.</li><li><b>Days 12 and 13:</b> take a full practice exam with a clock running. Spend the rest of the time on what you got wrong.</li><li><b>Day 14:</b> a light review, pack your bag, and sleep.</li></ul><p>The <a href="assignment-planner.html">assignment planner</a> will put dates on this for you. Choose “Exam”.</p>
<h2>How to use a study day</h2><ul><li>Work in rounds with a <a href="study-timer.html">timer</a>, and stand up in the breaks.</li><li>Change subject every couple of hours.</li><li>Come back to each topic a day or two later. Forgetting a little and pulling it back is what makes it stick.</li><li>Explain a topic out loud to a friend, or to a wall. Where you get stuck is what to study next.</li></ul>
<h2>Only a few days left?</h2><p>Skip making beautiful notes. Get an old exam, try it, and study only what you got wrong. Then do it again. Ask your teacher which topics matter most.</p>
<h2>Don’t trade sleep for study</h2><p>Your brain stores what you learned while you sleep. An all-nighter usually costs more marks than it earns.</p><p>If exams are making you feel overwhelmed, talk to someone. Most schools have free counselling, and a friend or teacher is a good first step.</p><!--tools-->''' + tools("how-to-study-for-finals"), kind="article")

# ---------- Home and the rest ----------
page("about", "About Students GPA Calculator and who made it", "Who made Students GPA Calculator, where the grading scales and citation rules come from, and how to report a problem.", "About", "", '''<p>Students GPA Calculator is a set of free tools for the parts of school that take time but aren’t the learning: working out grades, making citations and planning when to do what.</p>
<p>It was made by Sudeep Bhattarai, an IT support specialist in Waterloo, Ontario. <a href="https://sudeepbhattarai.pages.dev/">See Sudeep’s portfolio</a>.</p>
<h2>Where the rules come from</h2><ul><li><b>APA 7:</b> <a href="https://apastyle.apa.org/style-grammar-guidelines/references/examples">examples from the American Psychological Association</a>.</li><li><b>MLA 9:</b> <a href="https://style.mla.org/works-cited/citations-by-format/">the MLA Style Center</a>.</li><li><b>Chicago, 18th edition:</b> <a href="https://owl.purdue.edu/owl/research_and_citation/chicago_manual_18th_edition/cmos_formatting_and_style_guide/">Purdue University’s guide</a>.</li><li><b>Article and book details:</b> <a href="https://www.crossref.org/">Crossref</a> and <a href="https://openlibrary.org/">Open Library</a>, which are free public libraries of information.</li><li><b>GPA scales:</b> each Canadian university’s own page, linked on its calculator. The other scales are the ones schools use most, and you can type in your own.</li></ul>
<p>Students GPA Calculator isn’t connected to any of these groups or to your school. For anything official, use your school’s own numbers.</p>
<h2>Report a problem</h2><p>Write on the <a href="https://github.com/Sudee470/students-gpa-calculator/issues">project page</a>. Say which tool you used and what went wrong. Anyone can read it, so leave out personal details.</p><!--tools-->''' + tools(), kind="plain")
page("privacy", "Privacy at Students GPA Calculator", "What Students GPA Calculator does with your information: your grades, sources and plans stay in your own browser.", "Privacy", "", '''<p>Your grades, citations, essays and plans stay in your own browser, on your device. We can’t see them, and there are no accounts.</p>
<h2>What is saved</h2><p>Each tool saves your work in your browser’s storage, so it’s there next time. It also keeps a copy of the pages, so they open without internet. To delete it, use the tool’s clear button or clear your browser’s data for this site. On a shared computer, clear it before you leave.</p>
<h2>Looking up a source</h2><p>If you look up a DOI or ISBN in the citation maker, your browser sends that number to <a href="https://www.crossref.org/privacy/">Crossref</a> or <a href="https://archive.org/about/terms.php">Open Library</a>. Like any website, they can see your IP address. If you type the details yourself, nothing is sent.</p>
<h2>Sharing</h2><p>“Share” makes a picture on your own device. It shows only the result you see, never your course names, and it goes only where you send it. “Copy a link to this” is different: it puts your courses and grades inside the link, so anyone you send it to can read them.</p>
<h2>Ads and cookies</h2><p>Students GPA Calculator is free, and plans to show ads from Google AdSense to help pay for it. There are no ads yet, and today the site sets no cookies and has no analytics.</p><p>When ads start, this is how they work:</p><ul><li>Google and other advertising companies use cookies to show ads based on your visits to this website and others.</li><li>To show and measure ads, they receive details such as your IP address, browser type and the page you are on.</li><li>You can turn off personalised ads from Google in <a href="https://adssettings.google.com/">Google’s ad settings</a>, and from many other companies at <a href="https://optout.aboutads.info/">aboutads.info</a>.</li></ul><p>Google explains more in <a href="https://policies.google.com/technologies/partner-sites">how it uses information from sites that use its services</a>. We never give advertisers what you type.</p>''', kind="plain")
page("404", "Page not found", "This page doesn’t exist.", "Page not found", "", '<p>This address doesn’t lead anywhere. <a href="/">Go to the tools</a>.</p>', kind="plain")

(HERE / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{u}</loc></url>\n" for u in listed) + "</urlset>\n")
(HERE / "_redirects").write_text("/gpa-calculator / 301\n/gpa-calculator.html / 301\n")
(HERE / "icon.svg").write_text(LOGO.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '))
(HERE / "site.webmanifest").write_text(json.dumps({"name": NAME, "short_name": "GPA & Study", "description": "GPA, final grades, citations and a study timer.", "start_url": "/", "display": "standalone", "background_color": "#f5f6fd", "theme_color": "#3a35d0", "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, indent=1))
(HERE / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
print(len(listed), "pages")
