// FormSathi checker logic — pure functions, no DOM. Tested by tests/checker.test.js.
// Status meanings: "likely" = every deciding answer fits a verified rule.
// "confirm" = may fit, but something must be confirmed first (never a green tick).
// "no" = a deciding answer rules it out.
import * as Data from "./data.js";

export function inr(n) { return "₹" + Number(n).toLocaleString("en-IN"); }

export function evaluate(a) {
  // a: {domicile, gender, category, appType, ncl, income, childOrder, level,
  //     courseType, admission, year, marks, collegeType, gap, living,
  //     minority, employed, disability}
  var results = Data.SCHEMES.map(function (s) { return evaluateScheme(s, a); });
  var likelyMain = results.filter(function (r) { return r.status === "likely" && r.id !== "merit" && r.id !== "hostel"; });
  if (likelyMain.length > 1) likelyMain.forEach(function (r) {
    r.confirm.push("More than one main scheme fits — generally you must choose ONE main scheme; do not budget on receiving all of them. Confirm with your college which to apply for.");
    r.status = "confirm";
  });
  return { results: results, route: routeFor(a) };
}

export function routeFor(a) {
  if (a.domicile !== "maharashtra") return { portal: "confirm", note: "These schemes are for Maharashtra domicile students — check your own state's scholarship portal and NSP central schemes." };
  var obcFamily = Data.OBC_FAMILY.indexOf(a.category) !== -1;
  if (!obcFamily) return { portal: "mahadbt", note: "Apply on MahaDBT 2.0 (mahadbt2.maharashtra.gov.in) for 2026-27, fresh or renewal." + (["open","ews","sebc"].indexOf(a.category) !== -1 && a.appType !== "renewal" ? " Note: the official NSP notice also names EBC students — if your college tells you to use NSP for a fresh form, follow your college." : "") };
  if (a.income > 250000) return { portal: "mahadbt", note: "Above ₹2,50,000 the freeship route is on MahaDBT 2.0. The NSP fresh-form route is for the post-matric scholarship up to ₹2,50,000." };
  if (a.appType === "fresh" || a.appType === "direct2") {
    return { portal: "nsp", deadline: "31 January 2027", note: "Fresh post-matric form on the National Scholarship Portal (scholarships.gov.in) by 31 January 2027 — MahaDBT 2.0 will not take this fresh form. Institute verification by 15 February 2027. Do One Time Registration (OTR) first." + (a.income === 250000 ? " Your income is exactly ₹2,50,000 and the official NSP notice says “less than ₹2.5 lakh” — confirm with your college immediately, before the date." : "") };
  }
  if (a.appType === "renewal") return { portal: "mahadbt", note: "Renewal stays on MahaDBT 2.0 — do not use NSP for renewal." };
  return { portal: "confirm", note: "Check which portal your form belongs on: fresh/direct second-year post-matric = NSP by 31 January 2027; renewal = MahaDBT 2.0. Ask your college office today — the NSP date is fixed." };
}

export function evaluateScheme(s, a) {
  var why = [], confirm = [], fail = [];
  function done() {
    var status = fail.length ? "no" : (confirm.length ? "confirm" : "likely");
    return { id: s.id, name: s.name, status: status, why: why, confirm: confirm, fail: fail, scheme: s };
  }
  if (a.domicile !== "maharashtra") { fail.push("These schemes are for Maharashtra domicile students."); return done(); }
  // Category gate
  if (s.cats !== "any" && s.cats.indexOf(a.category) === -1) { fail.push("Not for your category."); return done(); }
  if (s.minorityOnly && a.minority === "no") { fail.push("Only for minority-community students."); return done(); }
  if (s.disabilityOnly && a.disability === "no") { fail.push("Only for students with 40% or more disability."); return done(); }
  // Level gate
  if (s.levels.indexOf(a.level) === -1) {
    fail.push(s.id === "minority" ? "This scheme is for diploma, graduation and PG level, not Class 11–12." :
      s.id === "merit" ? "Only for Class 11–12." :
      s.id === "eklavya" ? "Only for postgraduate students." :
      "Not for your course level.");
    return done();
  }
  // Income gate (boundaries inclusive)
  if (a.income < s.incomeMin) fail.push("Your income is in the scholarship band, not this freeship band (above " + inr(s.incomeMin - 1) + ").");
  if (s.incomeMax !== null && a.income > s.incomeMax) fail.push("Family income is above this scheme's limit of " + inr(s.incomeMax) + ".");
  if (fail.length) return done();
  if (s.incomeMax !== null && a.income === s.incomeMax) why.push("Income is exactly at the " + inr(s.incomeMax) + " limit — “up to” includes the limit.");
  else if (s.incomeMax !== null) why.push("Family income is within the " + inr(s.incomeMax) + " limit.");
  else why.push("No income limit is stated on the official page for this scheme.");
  if (s.ceilingUnstated) confirm.push("The official page does not print an upper income ceiling for this scheme — confirm the limit on the portal Details page before counting on it.");
  if (s.id === "disability") confirm.push("No income limit is stated on the official page we read — confirm on the Details page.");
  if (s.id === "minority" && a.courseType !== "professional") confirm.push("Non-professional (Part-II) minority support has a limited fresh-applicant quota — selection is not guaranteed.");
  // Attendance + previous-year progress are deciding conditions on official pages.
  if (["obc-post","vjnt-post","sbc-post"].indexOf(s.id) !== -1) {
    if (a.attendance === "below75") { fail.push("75% attendance is mandatory on the official page for this scholarship."); return done(); }
    if (a.attendance !== "above75") confirm.push("Confirm your attendance is 75% or more — it is mandatory on the official page.");
    else why.push("Attendance 75% or more, as required.");
  }
  if (a.prevResult === "failed") confirm.push("You failed/repeated the previous year: official pages generally do not pay the benefit for a failed year until you are promoted — confirm with your college.");
  // Level/year mismatch = probably a wrong answer somewhere; never a green tick.
  if ((a.level === "11-12" && ["11","12"].indexOf(String(a.year)) === -1) ||
      (a.level !== "11-12" && ["11","12"].indexOf(String(a.year)) !== -1))
    confirm.push("Your course level and current year do not match — re-check those two answers.");
  if (s.amountUnstated) confirm.push("Confirm your exact amount slab (city/course/parents' occupation) on the Details page — no single general amount is printed officially.");

  // Hostel income split: non-professional cap ₹1,00,000
  if (s.id === "hostel") {
    var away = ["college-hostel", "govt-hostel", "private-hostel", "pg", "rented"].indexOf(a.living) !== -1;
    if (!away) { fail.push("Only for students living away from home (hostel/PG/rented). Living at home or with relatives generally does not count."); return done(); }
    why.push("You live away from home, which this allowance requires.");
    if (a.courseType !== "professional" && a.income > 100000) { fail.push("For non-professional courses the income limit is ₹1,00,000."); return done(); }
    if (a.courseType === "professional" && a.income > 100000) confirm.push("Above ₹1,00,000, professional-course seats in a district can be limited/merit-based — confirm with your college.");
  }
  // Certificate possession gate (category-defining document)
  if (a.category !== "open" && s.cats !== "any") {
    if (a.certificate === "yes") why.push("You hold your category certificate.");
    else if (a.certificate === "no") confirm.push("You do not yet hold your category certificate — get it (and caste/tribe validity for professional courses) before applying; the form cannot be approved without it.");
    else confirm.push("Confirm you hold your category certificate (and caste/tribe validity for professional courses) — this scheme cannot be approved without it.");
  }
  if (s.id === "ebc-ews" && a.certificate !== "yes") confirm.push("Confirm your EWS certificate is current for this year.");
  // Hostile/unsure answers must never leave a green tick untouched
  if (["sc-post","st-post","minority"].indexOf(s.id) !== -1) {
    if (a.attendance === "below75") confirm.push("Your attendance is below 75% — many post-matric schemes require 75%; confirm your scheme's attendance rule with your college.");
    else if (a.attendance !== "above75") confirm.push("Confirm your attendance — post-matric schemes commonly require 75%.");
    if (a.courseType === "professional" && a.admission === "institute") confirm.push("Institute-level/management-quota admission: confirm this scheme covers your admission type with your college.");
    else if (a.courseType === "professional" && a.admission !== "cap") confirm.push("Confirm your admission type (CAP vs institute-level) — fee benefit can depend on it.");
  }
  if (a.collegeType === "unsure") confirm.push("Confirm your college type (government/aided, private unaided, deemed) — eligibility and fee percentage can depend on it.");
  if (a.gender === "other") confirm.push("Fee percentages are written as female/male in the rules — confirm your exact percentage with your college/department. Nothing is blocked for you.");
  if (a.childOrder === "unsure" && s.firstTwoChildren) confirm.push("Confirm whether you are among the first two children — this scheme is limited to them.");
  if (a.gap === "unsure") confirm.push("Confirm your education gap — a gap of 2+ years can end some eligibility; upload a gap certificate where asked.");
  if (s.minorityOnly && a.minority === "unsure") confirm.push("Confirm your minority-community status as per your documents.");
  if (s.disabilityOnly && a.disability === "unsure") confirm.push("Confirm your disability percentage on your certificate/UDID — this scheme needs 40% or more.");
  if (s.eklavya && a.employed === "unsure") confirm.push("Confirm your employment status — employed students are not eligible for Eklavya.");
  // Year plausibility
  if (a.level === "diploma" && Number(a.year) > 3) confirm.push("Diploma in year " + a.year + " is unusual — re-check your course level and year answers.");
  if (a.level === "pg" && Number(a.year) > 3) confirm.push("PG in year " + a.year + " is unusual — re-check your course level and year answers.");
  if (a.appType === "renewal" && a.level === "11-12" && String(a.year) === "11") confirm.push("Renewal in Class 11 is unusual — confirm fresh vs renewal with your college.");
  if (a.appType === "direct2" && String(a.year) === "1") confirm.push("Direct second-year admission but current year is 1st — re-check those answers.");
  // NCL gate: never a green tick without a valid NCL
  if (s.ncl) {
    if (a.ncl === "yes") why.push("You have a valid Non-Creamy Layer certificate.");
    else if (a.ncl === "expired") confirm.push("Your Non-Creamy Layer certificate is expired — renew it first; the form cannot be approved with an expired NCL.");
    else if (a.ncl === "no") confirm.push("You need a valid Non-Creamy Layer certificate for this scheme — get it before applying.");
    else confirm.push("Confirm you hold a valid Non-Creamy Layer certificate — this scheme needs one.");
  }
  // First two children (Open/EWS/SEBC fee scheme, consistently)
  if (s.firstTwoChildren) {
    if (a.childOrder === "later") { fail.push("This fee scheme is limited to the first two children of a family."); return done(); }
    if (a.childOrder === "first2") why.push("You are among the first two children, as this scheme requires.");
    else confirm.push("Confirm you are among the first two children of your family — this scheme is limited to them.");
  }
  // CAP gate for professional courses
  if (s.capProfessional && a.courseType === "professional" && a.level !== "11-12") {
    if (a.admission === "cap") why.push("CAP admission, as professional-course schemes require.");
    else if (a.admission === "institute") { fail.push("Professional-course fee benefit generally requires CAP admission — institute-level/management-quota admission is not covered. Confirm with your college before applying."); return done(); }
    else confirm.push("Confirm your admission was through CAP — professional-course benefit generally requires it.");
  }
  // College type
  if (a.collegeType === "deemed") {
    if (s.id.indexOf("ebc-") === 0) { fail.push("Private/self-financed and deemed universities are excluded on the official page for this fee scheme."); return done(); }
    confirm.push("Deemed/private-university eligibility conflicts between official pages — confirm with the department before counting on this.");
  }
  // Gap
  if (a.gap === "2plus") {
    if (s.id.indexOf("ebc-") === 0) { fail.push("A gap of 2 or more years during the course breaks eligibility for this fee scheme (official page)."); return done(); }
    confirm.push("You have a 2+ year gap — upload a gap certificate and confirm the scheme still covers you.");
  }
  // Merit marks (exactly 75 is disputed between official pages)
  if (s.merit75) {
    if (a.marks === null || a.marks === undefined || a.marks === "") confirm.push("Enter your Class 10 marks — this merit scholarship needs 75% or more.");
    else if (Number(a.marks) > 75) why.push("Class 10 marks above 75%, as this merit scholarship requires.");
    else if (Number(a.marks) === 75) confirm.push("Exactly 75%: one official page says “75% or more”, another “more than 75%” — confirm with your college.");
    else { fail.push("Needs 75% or more in Class 10."); return done(); }
    if (a.gap === "2plus") confirm.push("The VJNT/SBC merit page says an education gap is not allowed — confirm.");
  }
  // Eklavya
  if (s.eklavya) {
    if (a.employed === "yes") { fail.push("Employed students are not eligible for Eklavya."); return done(); }
    if (a.marks === null || a.marks === undefined || a.marks === "") confirm.push("Enter your graduation marks — Eklavya needs 60%+ (Arts/Commerce/Law) or 70%+ (Science).");
    else if (Number(a.marks) >= 70) why.push("Graduation marks meet the Eklavya bar for every stream.");
    else if (Number(a.marks) >= 60) confirm.push("60–69% qualifies only if your graduation was Arts/Commerce/Law (Science needs 70%) — confirm your stream qualifies.");
    else { fail.push("Eklavya needs at least 60% in graduation (70% for Science)."); return done(); }
    confirm.push("Selection is on merit — meeting the bar does not guarantee the award.");
  }
  // Gender fee percentage
  if (a.gender === "female" && a.courseType === "professional" && a.level !== "11-12" && (s.id.indexOf("ebc-") === 0 || s.id === "obc-post" || s.id === "obc-free")) why.push("Girls get 100% tuition + exam fee in professional courses (GR 8 July 2024).");
  // NSP route reminder on the scheme itself
  if (s.nspRoute && (a.appType === "fresh" || a.appType === "direct2") && a.income <= 250000) {
    why.push("Route: fresh form on NSP by 31 January 2027 (not MahaDBT).");
    if (a.income === 250000) confirm.push("Exactly ₹2,50,000: the NSP notice says “less than ₹2.5 lakh” — confirm your route with your college before 31 January 2027.");
  }
  if (s.nspRoute && a.appType === "unsure" && a.income <= 250000) confirm.push("Confirm fresh vs renewal: fresh/direct second-year goes on NSP by 31 January 2027; renewal stays on MahaDBT 2.0.");
  return done();
}

