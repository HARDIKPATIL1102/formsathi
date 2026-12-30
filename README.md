# FormSathi

**FormSathi helps Maharashtra students find MahaDBT scholarships they may qualify for, with exact document checklists, honest deadline guidance, and the common mistakes that get forms sent back.**

Live version: https://muse.ai/s/formsathi-xoy75vhpxaixyc/hrCGi7kwaxGihgNwveWpxj8IZ0toQn1jO7jzUkbxI0I

## Why I built this

I am Hardik, a BTech CSE student from Maharashtra. When I renewed my MahaDBT scholarship, my family's income certificate was rejected twice:

1. The first time, documents the officer expected were not attached, even though the portal never clearly asked for them.
2. The second time, our ration card had our village address while the application had our current address, so it was rejected over residence proof — even though the correct address was in another uploaded document.

Nobody tells students these things. The portal shows fields; it does not show the traps. I spent nights fixing merged PDFs, re-applying, and worrying about deadlines, and I know lakhs of students go through the same thing every year.

So I built FormSathi: answer a few simple questions, see which scholarships may fit you, open the exact document checklist, and read the rejection mistakes before you submit — including the ration-card-address trap that caught me.

## What it does

- **Eligibility checker** — category, family income, course type, year of study, marks and more, checked separately for each of the 12 categories
- **Scheme pages with document checklists** — what you need, plus practical tips from real experience
- **Honest deadline guidance** — if an official closing date is not verified, the app says so instead of inventing one
- **Rejection mistakes guide** — the real reasons forms get sent back, explained before you submit

## Honesty rules built into the product

- Results are labelled as a likely fit or confirm-first, never as a guarantee of eligibility
- No invented deadlines, amounts or eligibility rules
- First-year OBC, VJNT and SBC students are pointed to the National Scholarship Portal when that is where they must apply
- Every scheme links back to the official portal: [mahadbt2.maharashtra.gov.in](https://mahadbt2.maharashtra.gov.in)
- FormSathi never submits forms and never takes money — apply only on the official portal

## Tech

- Next.js (App Router) with React
- Plain CSS, no UI framework, no API keys, zero cost to run

## Run it locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Project structure

```text
app/
  layout.js    # shared header, footer and page metadata
  page.js      # home page
  globals.css  # site-wide styles
```

## Roadmap

- [ ] Eligibility checker page
- [ ] Scheme and category pages with document checklists
- [ ] Guide and FAQ pages
- [ ] Dark mode and WhatsApp checklist sharing
- [ ] More states beyond Maharashtra

## Disclaimer

FormSathi is a student-built guide, not a government website. Scholarship rules, income limits and dates change — always confirm on the official portal and with your college before applying.
