# Students GPA Calculator

Free tools for students: grade and GPA calculators, a citation maker, a study timer, a word counter and an assignment planner. Plain HTML, CSS and JavaScript, with no build tools.

- `make-pages.py`: the words on every page. Run `python3 make-pages.py` after changing it.
- `schools.py`: the grading scale and rules of each university, with its source.
- `core.js` (shared helpers), `grades.js`, `cite.js`, `study.js`: the tools.

Look at it on your computer: `python3 -m http.server 8012`, then open http://127.0.0.1:8012

The font is Atkinson Hyperlegible Next, under the licence in `font-licence.txt`.

`www-redirect/` is a small Cloudflare Worker that sends the www address to the main one.
