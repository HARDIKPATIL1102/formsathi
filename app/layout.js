import "./globals.css";

export const metadata = {
  title: "FormSathi — Find the scholarship you may qualify for",
  description:
    "FormSathi helps Maharashtra students find MahaDBT scholarships they may qualify for, with exact document checklists, honest deadline guidance, and the common mistakes that get forms sent back.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="wrap header-inner">
            <a className="logo" href="/">
              FormSathi
            </a>
            <nav className="site-nav" aria-label="Main">
              <a href="/checker">Eligibility checker</a>
              <a href="/#how-it-works">How it works</a>
              <a href="/#categories">Categories</a>
              <a href="/#honesty">Our honesty rules</a>
              <a
                href="https://mahadbt2.maharashtra.gov.in"
                target="_blank"
                rel="noopener noreferrer"
              >
                Official portal
              </a>
            </nav>
          </div>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          <div className="wrap">
            <p>
              <strong>FormSathi</strong> — built by a student, for students.
            </p>
            <p className="disclaimer">
              Disclaimer: FormSathi is a student-built guide, not a government
              website. Scholarship rules, income limits and dates can change.
              Always confirm on the official portal,{" "}
              <a
                href="https://mahadbt2.maharashtra.gov.in"
                target="_blank"
                rel="noopener noreferrer"
              >
                mahadbt2.maharashtra.gov.in
              </a>
              , and with your college before applying. FormSathi never submits
              forms for you and never takes money.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
