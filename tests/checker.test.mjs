// Scripted checker path-matrix tests. Run: npm test
import * as Data from "../lib/data.js";
import * as Checker from "../lib/checker.js";
let pass = 0, fail = 0; const failures = [];
function ok(cond, label) { if (cond) pass++; else { fail++; failures.push(label); } }
function base(over) {
  return Object.assign({
    domicile: "maharashtra", gender: "male", category: "open", appType: "fresh",
    ncl: "na", income: 200000, childOrder: "first2", level: "ug",
    courseType: "professional", admission: "cap", year: "1", marks: 72,
    collegeType: "govt", gap: "none", attendance: "above75", prevResult: "passed", living: "home",
    minority: "no", employed: "no", disability: "no", certificate: "yes"
  }, over || {});
}
function statusOf(a, id) { return Checker.evaluate(a).results.find(r => r.id === id).status; }
function matched(a) { return Checker.evaluate(a).results.filter(r => r.status !== "no"); }

// 1. All 12 categories: sensible match exists, no crash, statuses valid
for (const c of Data.CATEGORIES) {
  const a = base({ category: c.id, ncl: "yes", income: 200000 });
  const r = Checker.evaluate(a).results;
  ok(r.length === 18, c.id + ": 18 results");
  ok(r.every(x => ["likely", "confirm", "no"].includes(x.status)), c.id + ": valid statuses");
  ok(matched(a).length >= 1, c.id + ": at least one match at 2L");
}
// 2. Income boundaries exactly at limits (inclusive)
ok(statusOf(base({ category: "sc", income: 250000 }), "sc-post") === "likely", "SC exactly 250000 scholarship likely");
ok(statusOf(base({ category: "sc", income: 250001 }), "sc-post") === "no", "SC 250001 scholarship no");
ok(statusOf(base({ category: "sc", income: 250001 }), "sc-free") === "confirm", "SC freeship ceiling unstated = confirm");
ok(statusOf(base({ category: "obc", ncl: "yes", income: 250000 }), "obc-post") === "confirm", "OBC exactly 250000 fresh = confirm (NSP wording)");
ok(statusOf(base({ category: "obc", ncl: "yes", income: 250000, appType: "renewal" }), "obc-post") === "likely", "OBC exactly 250000 renewal likely");
ok(statusOf(base({ category: "obc", ncl: "yes", income: 150000 }), "obc-post") === "likely", "OBC 150000 scholarship likely (old limit not used)");
ok(statusOf(base({ category: "obc", ncl: "yes", income: 200000 }), "obc-post") === "likely", "OBC 200000 scholarship likely (2.5L official)");
ok(statusOf(base({ income: 800000 }), "ebc-open") === "likely", "Open exactly 800000 EBC likely");
ok(statusOf(base({ income: 800001 }), "ebc-open") === "no", "Open 800001 EBC no");
ok(statusOf(base({ level: "pg", income: 75000, marks: 75 }), "eklavya") !== "no", "Eklavya exactly 75000 fits");
ok(statusOf(base({ level: "pg", income: 75001, marks: 75 }), "eklavya") === "no", "Eklavya 75001 no");
ok(statusOf(base({ income: 0 }), "ebc-open") === "likely", "Income 0 does not crash / fits");
// 3. NCL states: never likely without valid NCL
for (const ncl of ["expired", "no", "unsure", "na"]) {
  for (const cat of ["obc", "vja", "ntb", "ntc", "ntd", "sbc"]) {
    ok(statusOf(base({ category: cat, ncl, income: 200000 }), cat === "obc" ? "obc-post" : cat === "sbc" ? "sbc-post" : "vjnt-post") === "confirm", cat + " NCL=" + ncl + " confirm not likely");
  }
  ok(statusOf(base({ category: "sebc", ncl, income: 400000 }), "ebc-sebc") === "confirm", "SEBC NCL=" + ncl + " confirm");
}
// 4. Fresh / direct2 / renewal / unsure routes
for (const cat of Data.OBC_FAMILY) {
  ok(Checker.routeFor(base({ category: cat, appType: "fresh", income: 200000 })).portal === "nsp", cat + " fresh -> NSP");
  ok(Checker.routeFor(base({ category: cat, appType: "direct2", income: 200000 })).portal === "nsp", cat + " direct2 -> NSP");
  ok(Checker.routeFor(base({ category: cat, appType: "renewal", income: 200000 })).portal === "mahadbt", cat + " renewal -> MahaDBT");
  ok(Checker.routeFor(base({ category: cat, appType: "unsure", income: 200000 })).portal === "confirm", cat + " unsure -> confirm route");
  ok(Checker.routeFor(base({ category: cat, appType: "fresh", income: 300000 })).portal === "mahadbt", cat + " fresh above 2.5L -> MahaDBT freeship");
}
for (const cat of ["open", "sc", "st", "ews", "sebc", "neo"]) {
  ok(Checker.routeFor(base({ category: cat, appType: "fresh", income: 200000 })).portal === "mahadbt", cat + " fresh -> MahaDBT");
}
// 5. College types / admission / gap / child order guards
ok(statusOf(base({ collegeType: "deemed" }), "ebc-open") === "no", "Deemed + EBC = no");
ok(statusOf(base({ category: "obc", ncl: "yes", income: 400000, collegeType: "deemed" }), "obc-free") === "confirm", "Deemed + OBC freeship = confirm (official conflict)");
ok(statusOf(base({ admission: "institute" }), "ebc-open") === "no", "Institute-level + EBC professional = no");
ok(statusOf(base({ admission: "direct" }), "ebc-open") === "confirm", "Direct admission unknown CAP = confirm");
ok(statusOf(base({ gap: "2plus" }), "ebc-open") === "no", "Gap 2+ + EBC = no");
ok(statusOf(base({ childOrder: "later" }), "ebc-open") === "no", "Third child + EBC Open = no");
ok(statusOf(base({ category: "sebc", ncl: "yes", childOrder: "later", income: 400000 }), "ebc-sebc") === "no", "Third child + SEBC = no (consistent)");
ok(statusOf(base({ category: "ews", childOrder: "later", income: 400000 }), "ebc-ews") === "no", "Third child + EWS = no");
ok(statusOf(base({ collegeType: "unsure" }), "ebc-open") === "confirm", "College unsure = confirm");
// 6. Gender
ok(statusOf(base({ gender: "female" }), "ebc-open") === "likely", "Female EBC likely");
ok(statusOf(base({ gender: "other" }), "ebc-open") === "confirm", "Gender Other = confirm % not blocked");
// 7. Levels / special schemes
ok(statusOf(base({ level: "11-12", minority: "yes" }), "minority") === "no", "Minority Class 11 = no (course gate)");
ok(statusOf(base({ level: "ug", minority: "yes", category: "sc", income: 300000 }), "minority") === "likely", "Minority UG professional sole main = likely");
ok(statusOf(base({ level: "ug", minority: "yes", courseType: "nonprofessional" }), "minority") === "confirm", "Minority Part-II quota = confirm");
ok(statusOf(base({ level: "11-12", year: "11", category: "sc", marks: 80 }), "merit") === "likely", "Merit SC 80% Class11 likely");
ok(statusOf(base({ level: "11-12", category: "sc", marks: 75 }), "merit") === "confirm", "Merit exactly 75 = confirm (official conflict)");
ok(statusOf(base({ level: "11-12", year: "11", category: "ntb", ncl: "yes", marks: 90 }), "merit") === "likely", "Merit NT-B included");
ok(statusOf(base({ level: "11-12", category: "sc", marks: 74 }), "merit") === "no", "Merit 74 = no");
ok(statusOf(base({ level: "11-12", category: "sc", marks: null }), "merit") === "confirm", "Merit marks missing = confirm");
ok(statusOf(base({ disability: "yes", income: 900000 }), "disability") === "confirm", "Disability limit unstated = confirm");
ok(statusOf(base({ disability: "no" }), "disability") === "no", "Disability no = no");
ok(statusOf(base({ level: "pg", employed: "yes", income: 50000, marks: 80 }), "eklavya") === "no", "Eklavya employed = no");
ok(statusOf(base({ level: "pg", income: 50000, marks: 65 }), "eklavya") === "confirm", "Eklavya 65% stream-dependent = confirm");
ok(statusOf(base({ level: "pg", income: 50000, marks: 55 }), "eklavya") === "no", "Eklavya 55% = no");
// 8. Hostel
ok(statusOf(base({ living: "home" }), "hostel") === "no", "Hostel at home = no");
ok(statusOf(base({ living: "relatives" }), "hostel") === "no", "Hostel with relatives = no");
ok(statusOf(base({ living: "pg", income: 400000 }), "hostel") === "confirm", "Hostel PG professional >1L = confirm (amount/seats)");
ok(statusOf(base({ living: "pg", courseType: "nonprofessional", income: 200000 }), "hostel") === "no", "Hostel non-prof >1L = no");
ok(statusOf(base({ living: "rented", courseType: "nonprofessional", income: 100000 }), "hostel") === "confirm", "Hostel non-prof exactly 1L fits (confirm amount)");
// 9. Domicile
ok(matched(base({ domicile: "other" })).length === 0, "Other domicile = no matches");
// 10. Full matrix sweep: invariants over thousands of combos
let combos = 0, likelyCount = 0;
for (const c of Data.CATEGORIES) for (const income of [0, 75000, 100000, 150000, 250000, 250001, 400000, 800000, 800001, 1500000])
  for (const ncl of ["yes", "expired", "no"]) for (const gender of ["male", "female", "other"])
    for (const appType of ["fresh", "renewal"]) for (const level of ["11-12", "diploma", "ug", "pg"]) {
      const a = base({ category: c.id, income, ncl, gender, appType, level, marks: 80, minority: "yes", disability: "yes", living: "pg" });
      const { results } = Checker.evaluate(a); combos++;
      for (const r of results) {
        if (r.status === "likely") {
          likelyCount++;
          if (r.scheme.incomeMax !== null && income > r.scheme.incomeMax) ok(false, "likely above income max " + r.id);
          if (income < r.scheme.incomeMin) ok(false, "likely below income min " + r.id);
          if (r.scheme.ncl && ncl !== "yes") ok(false, "likely without valid NCL " + r.id);
          if (r.scheme.cats !== "any" && !r.scheme.cats.includes(c.id)) ok(false, "likely wrong category " + r.id);
          if (!r.scheme.levels.includes(level)) ok(false, "likely wrong level " + r.id);
        }
        if (r.status !== "no" && r.scheme.cats !== "any" && !r.scheme.cats.includes(c.id)) ok(false, "match wrong category " + r.id);
      }
    }
ok(combos > 5000, "matrix combos > 5000 (got " + combos + ")");
ok(likelyCount > 0, "some likely results exist");
// 12. Data integrity
ok(Data.SCHEMES.length === 18, "18 schemes");
ok(Data.CATEGORIES.length === 12, "12 categories");
ok(new Set(Data.SCHEMES.map(s => s.id)).size === 18, "scheme ids unique");
ok(Data.SCHEMES.every(s => s.source && s.source.startsWith("https://")), "every scheme has https source");
ok(!JSON.stringify(Data).includes("30 January 2027"), "no invented MahaDBT 30 Jan deadline anywhere in data");
ok(!JSON.stringify(Data).toLowerCase().includes("utm_"), "no tracking parameters in links");

// 13. Attendance / progress / mismatch guards (review round 1)
ok(statusOf(base({ category: "sbc", ncl: "yes", attendance: "below75" }), "sbc-post") === "no", "SBC attendance below 75 = no");
ok(statusOf(base({ category: "obc", ncl: "yes", attendance: "unsure" }), "obc-post") === "confirm", "OBC attendance unsure = confirm");
ok(statusOf(base({ prevResult: "failed" }), "ebc-open") === "confirm", "Failed previous year = confirm, never likely");
ok(statusOf(base({ level: "11-12", year: "3", category: "sc", marks: 80 }), "merit") === "confirm", "Level/year mismatch = confirm");

// 14. Review round fixes: hostile guards, mutual exclusivity
ok(statusOf(base({ category: "sc", attendance: "below75" }), "sc-post") === "confirm", "SC below75 attendance = confirm");
ok(statusOf(base({ category: "st", admission: "institute" }), "st-post") === "confirm", "ST institute admission = confirm");
ok(statusOf(base({ category: "ews", certificate: "no", income: 800000 }), "ebc-ews") === "confirm", "EWS no certificate = confirm");
ok(statusOf(base({ minority: "yes" }), "minority") === "confirm", "Open+minority mutual exclusivity = confirm");
ok(statusOf(base({ minority: "yes" }), "ebc-open") === "confirm", "Open+minority EBC also confirm");
ok(Checker.routeFor(base({ domicile: "other", category: "obc" })).portal === "confirm", "Other domicile route = confirm");
ok(statusOf(base({ level: "diploma", minority: "yes" }), "minority") !== "no", "Minority diploma not screened out");

console.log("combos swept:", combos, "| likely results in sweep:", likelyCount);
console.log("PASS", pass, "FAIL", fail);
if (failures.length) { console.log(failures.slice(0, 40).join("\n")); process.exit(1); }

