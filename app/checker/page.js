"use client";

import { useState } from "react";
import { CATEGORIES, CHECKED, COMMON_DOCS } from "../../lib/data";
import { evaluate, inr } from "../../lib/checker";

const STEP_NAMES = [
  "About you",
  "Family income",
  "Your course",
  "Where you live",
  "Anything else",
];

const REQUIRED = [
  ["domicile", "gender", "category", "appType", "ncl", "certificate"],
  ["income", "childOrder"],
  [
    "level",
    "courseType",
    "admission",
    "year",
    "collegeType",
    "gap",
    "attendance",
    "prevResult",
  ],
  ["living"],
  ["minority", "employed", "disability"],
];

function SelectField({ name, label, hint, options, value, onChange }) {
  return (
    <div className="field">
      <label htmlFor={`f-${name}`}>{label}</label>
      {hint ? <p className="hint">{hint}</p> : null}
      <select
        id={`f-${name}`}
        value={value || ""}
        onChange={(e) => onChange(name, e.target.value)}
      >
        <option value="">Choose…</option>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

function RadioField({ name, label, hint, options, value, onChange }) {
  return (
    <fieldset className="field radio-field">
      <legend>{label}</legend>
      {hint ? <p className="hint">{hint}</p> : null}
      <div className="radio-row">
        {options.map(([v, text]) => (
          <label key={v}>
            <input
              type="radio"
              name={`f-${name}`}
              value={v}
              checked={value === v}
              onChange={() => onChange(name, v)}
            />{" "}
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function CheckerPage() {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [isExample, setIsExample] = useState(false);

  const set = (name, value) =>
    setAnswers((prev) => ({ ...prev, [name]: value }));

  const select = (name, label, hint, options) => (
    <SelectField
      name={name}
      label={label}
      hint={hint}
      options={options}
      value={answers[name]}
      onChange={set}
    />
  );
  const radio = (name, label, hint, options) => (
    <RadioField
      name={name}
      label={label}
      hint={hint}
      options={options}
      value={answers[name]}
      onChange={set}
    />
  );

  function validateStep() {
    const missing = REQUIRED[step].filter(
      (f) => answers[f] === undefined || answers[f] === "" || answers[f] === null
    );
    if (step === 1 && answers.income > 0 && answers.income < 1000)
      return "That income looks too small — did you mean lakhs? Enter full rupees, for example 250000 for ₹2,50,000.";
    if (step === 1 && answers.income !== undefined && answers.income !== "" && (isNaN(answers.income) || answers.income < 0))
      return "Please enter your total family income per year in rupees — for example, 250000 for ₹2,50,000.";
    if (
      step === 2 &&
      answers.marks !== "" &&
      answers.marks !== undefined &&
      (isNaN(answers.marks) || answers.marks < 0 || answers.marks > 100)
    )
      return "Marks must be between 0 and 100.";
    if (missing.length)
      return "Please answer every question on this step. FormSathi does not guess defaults — a guessed answer can produce a wrong green tick.";
    return "";
  }

  function next(e) {
    e.preventDefault();
    const err = validateStep();
    if (err) {
      setError(err);
      return;
    }
    setError("");
    if (step < 4) setStep(step + 1);
    else {
      setIsExample(false);
      setShowResults(true);
    }
    window.scrollTo({ top: 0 });
  }

  function loadExample(category, income) {
    setAnswers({
      domicile: "maharashtra",
      gender: "male",
      category,
      appType: "renewal",
      ncl: "na",
      certificate: "yes",
      income,
      childOrder: "first2",
      level: "ug",
      courseType: "professional",
      admission: "cap",
      year: "3",
      marks: 72,
      collegeType: "private",
      gap: "none",
      attendance: "above75",
      prevResult: "passed",
      living: "home",
      minority: "no",
      employed: "no",
      disability: "no",
    });
    setIsExample(true);
    setShowResults(true);
    window.scrollTo({ top: 0 });
  }

  function editStep(s) {
    setStep(s);
    setShowResults(false);
    setError("");
    window.scrollTo({ top: 0 });
  }

  const stepFields = [
    <>
      <p className="muted">
        Choose your category exactly as on your caste certificate or admission
        record. Nothing is pre-selected — a wrong default would give you a
        wrong answer with a green tick.
      </p>
      {select("domicile", "Domicile state", "", [
        ["maharashtra", "Maharashtra"],
        ["other", "Another state"],
      ])}
      {radio(
        "gender",
        "Gender",
        "Some fee benefits differ for female and male students in the rules.",
        [
          ["male", "Male"],
          ["female", "Female"],
          ["other", "Other"],
        ]
      )}
      {select(
        "category",
        "Category",
        "",
        CATEGORIES.map((c) => [c.id, c.label])
      )}
      {select("appType", "Fresh or renewal?", "This decides your portal.", [
        ["fresh", "Fresh (new admission this year)"],
        ["direct2", "Direct second-year admission (fresh)"],
        ["renewal", "Renewal (got it last year, same college)"],
        ["unsure", "Not sure"],
      ])}
      {select(
        "ncl",
        "Valid Non-Creamy Layer certificate?",
        "Required for OBC, VJ-A/DT, NT-B/C/D, SBC and SEBC schemes.",
        [
          ["yes", "Yes, valid this year"],
          ["expired", "Expired"],
          ["no", "No"],
          ["unsure", "Not sure"],
          ["na", "Not applicable to my category"],
        ]
      )}
      {select(
        "certificate",
        "Do you hold your category certificate?",
        "Caste/tribe/EWS certificate as applicable; caste/tribe validity is also asked for professional courses.",
        [
          ["yes", "Yes, I have it"],
          ["no", "No, not yet"],
          ["unsure", "Not sure"],
          ["na", "Not applicable (Open category)"],
        ]
      )}
    </>,
    <>
      <p className="muted">
        Full yearly rupees, exactly as on the income certificate. Do not
        convert to lakhs.
      </p>
      <div className="field">
        <label htmlFor="f-income">Total family income per year (₹)</label>
        <p className="hint">
          Examples: 250000 means ₹2,50,000 · 668000 means ₹6,68,000
        </p>
        <input
          type="number"
          id="f-income"
          inputMode="numeric"
          min="0"
          step="1"
          placeholder="e.g. 250000"
          value={answers.income === undefined ? "" : answers.income}
          onChange={(e) =>
            set(
              "income",
              e.target.value === "" ? "" : Math.round(Number(e.target.value))
            )
          }
        />
        {answers.income !== undefined && answers.income !== "" && !isNaN(answers.income) && answers.income >= 0 ? (
          <p className="hint" aria-live="polite">
            That is {inr(answers.income)} a year.
          </p>
        ) : null}
      </div>
      {radio(
        "childOrder",
        "Are you the first or second child of your family?",
        "The Rajarshi Shahu EBC fee scheme is limited to the first two children.",
        [
          ["first2", "Yes, first or second"],
          ["later", "No, third or later"],
          ["unsure", "Not sure"],
        ]
      )}
    </>,
    <>
      {select("level", "Course level", "", [
        ["11-12", "Class 11 / 12"],
        ["diploma", "Diploma"],
        ["ug", "Undergraduate"],
        ["pg", "Postgraduate"],
      ])}
      {select("courseType", "Course type", "", [
        [
          "professional",
          "Professional (BTech / MBBS / BPharm / BAMS / MBA / MCA / LLB…)",
        ],
        ["nonprofessional", "Non-professional (BA / BSc / BCom…)"],
      ])}
      {select(
        "admission",
        "Admission type",
        "Professional-course fee benefit generally requires CAP admission.",
        [
          ["cap", "CAP / centralised admission"],
          ["institute", "Institute-level / management quota"],
          ["direct", "Direct admission"],
        ]
      )}
      {select("year", "Current year", "", [
        ["11", "Class 11"],
        ["12", "Class 12"],
        ["1", "1st year"],
        ["2", "2nd year"],
        ["3", "3rd year"],
        ["4", "4th year"],
        ["5", "5th year or above"],
      ])}
      <div className="field">
        <label htmlFor="f-marks">
          Marks in previous exam (%) — optional
        </label>
        <p className="hint">
          Class 10 marks if entering Class 11; graduation marks if you are a
          PG student. Needed only for merit schemes.
        </p>
        <input
          type="number"
          id="f-marks"
          inputMode="decimal"
          min="0"
          max="100"
          step="0.01"
          placeholder="e.g. 72"
          value={answers.marks === undefined || answers.marks === null ? "" : answers.marks}
          onChange={(e) =>
            set("marks", e.target.value === "" ? "" : Number(e.target.value))
          }
        />
      </div>
      {select(
        "collegeType",
        "College type",
        "Deemed/private universities are generally not covered by fee schemes.",
        [
          ["govt", "Government / aided"],
          ["private", "Private unaided (affiliated)"],
          ["deemed", "Deemed / private university"],
          ["unsure", "Not sure"],
        ]
      )}
      {radio("gap", "Education gap?", "A gap of 2+ years can end some eligibility.", [
        ["none", "No gap / under 2 years"],
        ["2plus", "Gap of 2+ years"],
        ["unsure", "Not sure"],
      ])}
      {select(
        "attendance",
        "Attendance last term",
        "75% attendance is mandatory for OBC/VJNT/SBC post-matric scholarships.",
        [
          ["above75", "75% or more"],
          ["below75", "Below 75%"],
          ["unsure", "Not sure"],
        ]
      )}
      {select(
        "prevResult",
        "Previous year result",
        "A failed/repeat year generally stops payment until promotion.",
        [
          ["passed", "Passed / promoted"],
          ["failed", "Failed / repeating"],
          ["na", "First year / not applicable"],
        ]
      )}
    </>,
    <>
      {select(
        "living",
        "Living arrangement",
        "Hostel allowance needs you to live away from home with proof.",
        [
          ["home", "At home with family"],
          ["college-hostel", "College hostel"],
          ["govt-hostel", "Government hostel"],
          ["private-hostel", "Private hostel"],
          ["pg", "Paying Guest (PG)"],
          ["rented", "Rented room / flat"],
          ["relatives", "With relatives"],
          ["other", "Other"],
        ]
      )}
    </>,
    <>
      {radio(
        "minority",
        "Minority community?",
        "Muslim, Christian, Sikh, Buddhist, Jain, Parsi, Jewish. Neo-Buddhist students: keep the Neo-Buddhist category; you may also answer Yes here.",
        [
          ["no", "No"],
          ["yes", "Yes"],
          ["unsure", "Not sure"],
        ]
      )}
      {radio(
        "employed",
        "Currently in employment?",
        "The Eklavya PG scholarship excludes employed students.",
        [
          ["no", "No"],
          ["yes", "Yes"],
          ["unsure", "Not sure"],
        ]
      )}
      {radio(
        "disability",
        "Disability of 40% or more?",
        "As per your disability certificate / UDID.",
        [
          ["no", "No"],
          ["yes", "Yes, 40% or more"],
          ["unsure", "Not sure"],
        ]
      )}
      <div className="card example-card">
        <h3>Try an example</h3>
        <p className="muted">
          Fills every answer so you can see how results read. Change anything
          afterwards.
        </p>
        <div className="hero-actions">
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => loadExample("open", 668000)}
          >
            Open category, income ₹6,68,000
          </button>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => loadExample("sc", 200000)}
          >
            SC, income ₹2,00,000
          </button>
        </div>
      </div>
    </>,
  ];

  let results = null;
  if (showResults) {
    const out = evaluate(answers);
    const matched = out.results.filter((r) => r.status !== "no");
    const likely = matched.filter((r) => r.status === "likely");
    const confirm = matched.filter((r) => r.status === "confirm");
    const nearMiss = out.results.filter(
      (r) =>
        r.status === "no" &&
        r.scheme.cats !== "any" &&
        r.scheme.cats.indexOf(answers.category) !== -1
    );
    const card = (r) => (
      <article key={r.id} className={`card result-card ${r.status}`}>
        <span className={`status ${r.status}`}>
          {r.status === "likely" ? "Likely fit" : "Confirm first"}
        </span>
        <h3>{r.name}</h3>
        <p>
          <strong>Benefit:</strong> {r.scheme.benefit}
        </p>
        {r.why.length ? (
          <ul>
            {r.why.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : null}
        {r.confirm.length ? (
          <ul className="confirm-list">
            {r.confirm.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : null}
        <p>
          <strong>Practical tip:</strong> {r.scheme.tip}
        </p>
        <details>
          <summary>Documents for this scheme</summary>
          <ul>
            {[...new Set(COMMON_DOCS.concat(r.scheme.docs))].map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </details>
        <p className="muted small">
          Verify on:{" "}
          <a href={r.scheme.source} target="_blank" rel="noopener noreferrer">
            official source page ↗
          </a>{" "}
          · Checked {CHECKED}.
        </p>
      </article>
    );

    results = (
      <div className="results">
        {isExample ? (
          <div className="banner">
            This is an example profile.{" "}
            <button className="chip" type="button" onClick={() => editStep(0)}>
              Change the answers
            </button>
          </div>
        ) : null}
        <div className="banner">
          <strong>Your portal:</strong> {out.route.note}
        </div>
        {answers.domicile !== "maharashtra" ? (
          <>
            <h2>These schemes are for Maharashtra domicile students</h2>
            <p>
              FormSathi covers Maharashtra only right now. Check your own
              state&apos;s scholarship portal and NSP central schemes.
            </p>
          </>
        ) : matched.length ? (
          <>
            <h2>
              {likely.length
                ? `${likely.length} likely fit${likely.length === 1 ? "" : "s"}`
                : "No likely fit yet"}
              {confirm.length ? ` · ${confirm.length} to confirm first` : ""}
            </h2>
            <p className="muted">
              This is an estimate based on your answers. Final eligibility is
              decided on the official portal and during college verification.
              “Likely fit” is not a guarantee, and “Confirm first” is not a
              green tick. If two main schemes appear, you will generally have
              to choose one.
            </p>
            {likely.length ? (
              <div className="card-grid">{likely.map(card)}</div>
            ) : null}
            {confirm.length ? (
              <>
                <h2>Confirm these before you count on them</h2>
                <p className="muted">
                  These are not green ticks. Each card says exactly what to
                  confirm or get first.
                </p>
                <div className="card-grid">{confirm.map(card)}</div>
              </>
            ) : null}
          </>
        ) : (
          <>
            <h2>No scheme matches these answers</h2>
            <p>
              Re-check your category and income first — one wrong answer hides
              every scheme. Then ask your college scholarship desk; they see
              cases this checker does not cover.
            </p>
          </>
        )}
        {nearMiss.length ? (
          <>
            <h2>Schemes in your category that do not fit — and why</h2>
            <div className="card">
              <ul>
                {nearMiss.map((r) => (
                  <li key={r.id}>
                    <strong>{r.name}:</strong> {r.fail.join(" ")}
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : null}
        {answers.gender === "other" ? (
          <div className="banner">
            You selected gender “Other”: no scheme is hidden from you. Only the
            exact female/male fee percentage needs college confirmation.
          </div>
        ) : null}
        <div className="hero-actions">
          <button className="btn btn-ghost" type="button" onClick={() => editStep(0)}>
            Change category
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => editStep(1)}>
            Change income
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => editStep(2)}>
            Change course / college
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => editStep(4)}>
            Change other answers
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Eligibility checker</p>
        <h1 className="page-title">Eligibility checker</h1>
        <p className="hero-text">
          About one minute. Your answers stay in your browser — nothing is sent
          anywhere. Where an answer decides eligibility, the checker asks it;
          where official sources disagree, the result says “Confirm first”
          instead of guessing.
        </p>

        {showResults ? (
          results
        ) : (
          <div className="wizard">
            <p className="muted">
              Step {step + 1} of 5 — <strong>{STEP_NAMES[step]}</strong>
            </p>
            <div
              className="progress"
              role="progressbar"
              aria-valuenow={step + 1}
              aria-valuemin="1"
              aria-valuemax="5"
            >
              <div style={{ width: `${(step + 1) * 20}%` }} />
            </div>
            <ol className="step-dots">
              {STEP_NAMES.map((n, i) => (
                <li key={n}>
                  <button
                    type="button"
                    disabled={i > step}
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => {
                      setStep(i);
                      setError("");
                    }}
                  >
                    {i + 1}. {n}
                  </button>
                </li>
              ))}
            </ol>
            {error ? (
              <div className="error" role="alert">
                {error}
              </div>
            ) : null}
            <form noValidate onSubmit={next}>
              {stepFields[step]}
              <div className="wiz-nav">
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={step === 0}
                  onClick={() => {
                    setStep(Math.max(0, step - 1));
                    setError("");
                  }}
                >
                  ← Back
                </button>
                <button type="submit" className="btn">
                  {step === 4 ? "Show my schemes" : "Continue"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
