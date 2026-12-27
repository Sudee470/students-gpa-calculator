"""Grading scales of Canadian universities, copied from each university's own page (checked December 2026).
Each scale is: letter, points, lowest percent (or None when the university publishes no percent)."""
FULL = "A+ A A- B+ B B- C+ C C- D+ D D- F".split()
CUTS = [90, 85, 80, 77, 73, 70, 67, 63, 60, 57, 53, 50, 0]
def scale(points, letters=FULL, cuts=CUTS): return list(zip(letters, points, cuts))
TWELVE = scale(range(12, -1, -1))

# slug: name, short name, kind of scale, scale, word for credits, usual course weight, official page, lead, facts, questions
SCHOOLS = [
 dict(slug="uoft-gpa-calculator", name="University of Toronto", short="U of T", system="4.0", top=4, unit="credits", weight=.5, places=2,
  scale=scale([4.0, 4.0, 3.7, 3.3, 3.0, 2.7, 2.3, 2.0, 1.7, 1.3, 1.0, .7, 0]), url="https://utsc.utoronto.ca/registrar/u-t-grading-scheme", page="U of T Scarborough Registrar",
  facts=["An A and an A+ are both worth 4.0. For your GPA, 85% and 100% count the same.", "A half course is 0.5 credits and a full-year course is 1.0, so a full-year course counts twice as much.", "Courses you take as Credit/No Credit don’t change your GPA."],
  qa=[("What is the difference between sessional and cumulative GPA?", "Sessional GPA covers one term. Cumulative GPA (CGPA) covers every course you’ve passed or failed. Add each term here to see both."), ("Is 80% a 4.0 at U of T?", "No. 80–84% is an A−, which is 3.7. The 4.0 starts at 85%.")]),
 dict(slug="york-gpa-calculator", name="York University", short="York", system="4.0", top=4, unit="credits", weight=3, places=2,
  scale=scale([4.0, 3.9, 3.7, 3.3, 3.0, 2.7, 2.3, 2.0, 1.7, 1.3, 1.0, .7, 0]), url="https://secretariat.info.yorku.ca/files/Grading-Scheme-Policy-Approved-by-Senate-20201126-effective-20230901.pdf", page="York’s grading policy (PDF)",
  facts=["York changed to this 4.0 scale on September 1, 2023. Before that it used 9 points, so older charts online are out of date.", "An A is worth 3.9 here, not 4.0. Only an A+ (90% and up) gives the full 4.0.", "York’s minimum CGPA is 2.00 for honours progression and 1.70 for good academic standing. Your program may ask for more."],
  qa=[("Does York still use the 9-point scale?", "Not for undergraduate courses. The policy that replaced it took effect on September 1, 2023."), ("Is Osgoode the same?", "No. Osgoode’s JD program has its own scale, where an A is 3.8 and there are no minus grades.")]),
 dict(slug="tmu-gpa-calculator", name="Toronto Metropolitan University", short="TMU", system="4.33", top=4.33, unit="credits", weight=1, places=2,
  scale=scale([4.33, 4.0, 3.67, 3.33, 3.0, 2.67, 2.33, 2.0, 1.67, 1.33, 1.0, .67, 0]), url="https://www.torontomu.ca/calendar/2026-2027/policies-and-procedures/enrolment-records/academic-information/", page="TMU’s 2026–2027 calendar",
  facts=["TMU (formerly Ryerson) counts an A+ as 4.33, so a GPA above 4.0 is possible.", "Most courses have a weight of 1. A course with a weight of 2 counts twice.", "If you repeat a course, the newer grade replaces the old one in your GPA, even if it’s lower. Enter only the newer one."],
  qa=[("Can I enter my old Ryerson grades?", "Yes. TMU and Ryerson are the same university. If an older transcript shows a different scale, use the one printed on it."), ("What is a 4.0 at TMU?", "An A average, which is 85–89%. The top of the scale is 4.33.")]),
 dict(slug="mcmaster-gpa-calculator", name="McMaster University", short="McMaster", system="12-point", top=12, unit="units", weight=3, places=2,
  scale=TWELVE, url="https://registrar.mcmaster.ca/?p=24125", page="McMaster Registrar",
  facts=["McMaster uses 12 points instead of 4. An A+ is 12 and each step down is one point less.", "Most one-term courses are 3 units. A B+ in one earns 3 × 9 = 27 course points.", "If you repeated a course after September 1, 2018, the earlier attempt no longer counts.", "Transfer credits and Pass grades are left out."],
  qa=[("How do I turn a McMaster GPA into a 4.0 GPA?", "There’s no single answer, because every school converts it differently. Most start again from each course’s letter grade, so change the scale on our <a href=\"./\">main GPA calculator</a> and enter your letters."), ("What percent is a 9.0 at McMaster?", "A B+, which is 77–79%.")]),
 dict(slug="waterloo-gpa-calculator", name="University of Waterloo", short="Waterloo", system="percent", top=100, unit="units", weight=.5, places=2, percent=True, floor=32,
  scale=[(l, v, c) for l, v, c in zip("A+ A A- B+ B B- C+ C C- D+ D D- F+ F F-".split(), [95, 89, 83, 78, 75, 72, 68, 65, 62, 58, 55, 52, 46, 38, 32], [90, 85, 80, 77, 73, 70, 67, 63, 60, 57, 53, 50, 42, 35, 0])], url="https://uwaterloo.ca/science-undergraduate-office/academic-information/grades-and-academic-standings", page="Waterloo’s Science Undergraduate Office",
  facts=["Waterloo doesn’t use GPA points. Your “GPA” on Quest is an average of your percentages.", "Each course counts by its units, so a 0.25 lab has half the weight of a 0.5 lecture.", "Any mark below 32% counts as 32% in your average, and this page does the same.", "The chart below is only for courses that show a letter, such as those taken at Laurier."],
  qa=[("How do I convert my Waterloo average to a 4.0 GPA?", "Convert each course on its own, not the average. Then use the chart of the school you’re applying to. Many graduate schools ask for your percentages and do it themselves."), ("Can I enter a Laurier course?", "Yes. Use Waterloo’s number for the letter. An A+ is 95, an A is 89 and an A− is 83.")]),
 dict(slug="laurier-gpa-calculator", name="Wilfrid Laurier University", short="Laurier", system="12-point", top=12, unit="credits", weight=.5, places=2,
  scale=TWELVE, url="https://students.wlu.ca/academics/support-and-advising/gpa-calculator/", page="Laurier’s GPA page",
  facts=["Laurier uses 12 points. An A+ is 12, and each step down is one point less.", "Most one-term courses are 0.5 credits. A 1.0 credit course counts twice as much.", "Your official GPA is on LORIS. Laurier says its own calculator is unofficial too."],
  qa=[("What is a 10 at Laurier?", "An A− average, which is 80–84%."), ("How do I find what I need next term?", "Fill in “I already have a GPA” with your GPA and credits from LORIS, then type the GPA you want under “Reach a goal”.")]),
 dict(slug="carleton-gpa-calculator", name="Carleton University", short="Carleton", system="12-point", top=12, unit="credits", weight=.5, places=2, cut=True,
  scale=TWELVE, url="https://calendar.carleton.ca/undergrad/regulations/academicregulationsoftheuniversity/grading/", page="Carleton’s undergraduate calendar",
  facts=["Carleton cuts your CGPA off at two decimals and never rounds it up. A 7.999 shows as 7.99, and this page does the same.", "A 0.5 credit course earns half the points. An A+ in one is 6 grade points, not 12.", "CR and NR don’t affect your CGPA."],
  qa=[("What is an 8.0 at Carleton?", "A B average, which is 73–76%."), ("Is it the same scale as McMaster?", "The points and percentages match. The rules around them, such as rounding and repeated courses, are different.")]),
 dict(slug="uottawa-gpa-calculator", name="University of Ottawa", short="uOttawa", system="10-point", top=10, unit="units", weight=3, places=2,
  scale=scale([10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0], "A+ A A- B+ B C+ C D+ D E F".split(), [90, 85, 80, 75, 70, 65, 60, 55, 50, 40, 0]), url="https://www.uottawa.ca/about-us/leadership-governance/policies-regulations/a-3-grading-system", page="uOttawa’s academic regulations",
  facts=["uOttawa uses 10 points, and there’s no B−, C− or D−.", "The bands are wider than at most Ontario schools. A B+ starts at 75%, not 77%.", "Averages are rounded to two decimals, so 7.005 becomes 7.01."],
  qa=[("What is the difference between TGPA and CGPA?", "TGPA is one term. CGPA is every course you’ve taken, passed or failed. Add each term here to see both."), ("What percent is an 8.0 at uOttawa?", "An A−, which is 80–84%.")]),
 dict(slug="queens-gpa-calculator", name="Queen’s University", short="Queen’s", system="4.3", top=4.3, unit="units", weight=3, places=2,
  scale=scale([4.3, 4.0, 3.7, 3.3, 3.0, 2.7, 2.3, 2.0, 1.7, 1.3, 1.0, .7, 0]), url="https://www.queensu.ca/registrar/academic-info/grades/official-gpa-scale", page="Queen’s Registrar",
  facts=["An A+ is worth 4.3, so a GPA above 4.0 is possible.", "Your cumulative GPA hasn’t been printed on official Queen’s transcripts since January 2014, so it’s useful to work it out.", "Law, Education and a few other programs have their own scales. This one is for most undergraduate programs."],
  qa=[("Is a 4.3 at Queen’s the same as a 4.0 elsewhere?", "It means every grade was an A+. Many schools cap an A+ at 4.0, so they would count it as 4.0."), ("Does a CR grade count?", "No. CR gives you the credit but is left out of your GPA.")]),
 dict(slug="sfu-gpa-calculator", name="Simon Fraser University", short="SFU", system="4.33", top=4.33, unit="units", weight=3, places=2,
  scale=scale([4.33, 4.0, 3.67, 3.33, 3.0, 2.67, 2.33, 2.0, 1.67, 1.0, 0], "A+ A A- B+ B B- C+ C C- D F".split(), [None] * 11), url="https://www.sfu.ca/students/calendar/2027/spring/fees-and-regulations/grading-policy/grading-systems-and-policies.html", page="SFU’s Spring 2027 calendar",
  facts=["An A+ is worth 4.33, and there’s no D+ or D−.", "SFU’s calendar gives no percent for each letter. Your instructor decides, so check your course outline.", "For graduation, only the higher grade of a repeated course counts.", "A CGPA and upper division GPA of 3.50 or more gives you “with distinction” on a first degree."],
  qa=[("What is UDGPA?", "Your upper division GPA. To work it out, enter only your upper division courses."), ("Does an N grade count?", "Yes, as 0.00. An N means you didn’t write the final or finish the course. Choose F here to include it.")]),
 dict(slug="ucalgary-gpa-calculator", name="University of Calgary", short="UCalgary", system="4.0", top=4, unit="units", weight=3, places=2,
  scale=scale([4.0, 4.0, 3.7, 3.3, 3.0, 2.7, 2.3, 2.0, 1.7, 1.3, 1.0, 0], "A+ A A- B+ B B- C+ C C- D+ D F".split(), [None] * 12), url="https://ucalgary.ca/pubs/calendar/archives/2023/f-1-1.html", page="UCalgary’s calendar",
  facts=["An A+ and an A are both worth 4.0. The A+ is only a mark of outstanding work.", "There is no D−, so the lowest pass is a D at 1.0.", "UCalgary makes no official link between letters and percentages. Each instructor sets their own.", "CG and CR grades are left out of your GPA."],
  qa=[("What percent is an A at UCalgary?", "It depends on the course. The university doesn’t set one, so look at the course outline."), ("Is a D a pass?", "Usually, but it may not be enough to take the next course in the same subject, and faculties limit how many D grades they accept.")]),
]
