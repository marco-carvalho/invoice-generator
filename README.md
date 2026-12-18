# Invoice generator

Create an invoice in your browser and save it as a PDF.

**Live site:** https://marco-carvalho.github.io/invoice-generator/

## Privacy

Everything you type stays in your browser's local storage. The site has no backend, no analytics and no tracking. Clearing your browser data deletes your invoice, so export a backup if you want to keep it.

## Features

- Issuer and client details, with a custom tax ID label (CNPJ, EIN, VAT, NIP...)
- Line items with quantity and unit price, in any currency your browser supports
- Prorate a monthly fee by calendar days, for a first or last partial month
- **Next invoice** moves the number forward (`2026-001` becomes `2026-002`) and the dates to today, keeping the same payment term
- **Export backup** and **Import backup** save and restore the invoice as a JSON file
- **Print or save as PDF** prints only the A4 invoice; pick "Save as PDF" as the printer. The PDF file name defaults to the invoice number

## Development

Requires Node.js 20 or later.

```sh
npm install
npx playwright install chromium
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run lint` | Lint with oxlint (cyclomatic complexity capped at 10) |
| `npm test` | Unit and component tests in headless Chromium, with 100% coverage required |
| `npm run build` | Type-check and build the site into `dist` |
| `npm run test:e2e` | Smoke tests against the built site, including the print layout |

## Deployment

Every push to `main` runs lint, tests, build and end-to-end tests, then deploys `dist` to GitHub Pages. Pull requests run the same checks without deploying.
