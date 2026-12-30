const LIVE_URL =
  "https://muse.ai/s/formsathi-xoy75vhpxaixyc/hrCGi7kwaxGihgNwveWpxj8IZ0toQn1jO7jzUkbxI0I";

const categories = [
  "SC",
  "ST",
  "OBC",
  "VJNT",
  "SBC",
  "SEBC",
  "EWS",
  "Open",
  "Minority",
  "Disability",
  "Merit",
  "Hostel allowance",
];

const steps = [
  {
    title: "Answer a few questions",
    text: "Your category, family income, course, year of study and marks — the details that actually decide which schemes fit you.",
  },
  {
    title: "See likely fits, honestly labelled",
    text: "Schemes are shown as a likely fit or as confirm-first. FormSathi never calls you eligible when a deciding question was not asked.",
  },
  {
    title: "Open the document checklist",
    text: "Every scheme comes with the documents you need and the practical traps that get applications sent back, before you submit.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">For Maharashtra students</p>
          <h1>Find the scholarship you may qualify for — without the rejection stress.</h1>
          <p className="hero-text">
            My family&apos;s income certificate was rejected twice while I was
            renewing my own MahaDBT scholarship. Nobody had told me which
            documents the officer would expect, or that an old address on one
            document could send the whole application back. FormSathi exists
            so you know these things before you submit, not after.
          </p>
          <div className="hero-actions">
            <a className="btn" href={LIVE_URL} target="_blank" rel="noopener noreferrer">
              Try the live eligibility checker
            </a>
            <a className="btn btn-ghost" href="#how-it-works">
              How it works
            </a>
          </div>
          <p className="disclaimer">
            FormSathi is a student-built guide, not a government website.
            Rules change every year, so always confirm on the official portal
            before applying.
          </p>
        </div>
      </section>

      <section id="how-it-works" className="section">
        <div className="wrap">
          <h2>How it works</h2>
          <div className="card-grid">
            {steps.map((step, index) => (
              <article className="card" key={step.title}>
                <p className="step-number">{index + 1}</p>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="categories" className="section section-alt">
        <div className="wrap">
          <h2>Every category, checked separately</h2>
          <p className="section-text">
            Scholarship rules differ by category, so FormSathi treats each one
            on its own instead of mixing them into one confusing list.
          </p>
          <ul className="chip-list">
            {categories.map((category) => (
              <li className="chip" key={category}>
                {category}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="honesty" className="section">
        <div className="wrap">
          <h2>Honesty rules built into the product</h2>
          <ul className="honesty-list">
            <li>
              No invented deadlines. If an official closing date is not
              verified, FormSathi says so and sends you to the official
              portal instead of guessing a date.
            </li>
            <li>
              No false confidence. A result is a likely fit or a
              confirm-first match — never a guarantee.
            </li>
            <li>
              First-year OBC, VJNT and SBC students are pointed to the
              National Scholarship Portal when that is where they must apply.
            </li>
            <li>
              FormSathi never submits a form for you and never takes money.
              You always apply yourself on the official portal.
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
