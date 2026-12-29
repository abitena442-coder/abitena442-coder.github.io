# Abi Tena — Full-Stack Developer

[Visit the portfolio](https://abitena442-coder.github.io/) · [Open the Nexora demo](https://abitena442-coder.github.io/?view=nexora)

A personal portfolio and interactive Nexora demo for a photo studio and a ceramics shop. Open the project to schedule a service, see a customer's history, order a print or download a sales report.

## GitHub Pages

Serve index.html at the repository root. It includes the application, fonts and illustrations in one file. No external script, environment variable or server is required for this edition.

## Build

Use Node.js 22 or later. Run npm install, then npm run build. Publish the updated index.html. To preview locally, serve this directory with python -m http.server 8080 and visit http://localhost:8080.

## Code map

- app/page.tsx and app/showcase.tsx — portfolio, project notes and illustration.
- app/nexora — dashboard, schedules, customer records, stock, storefront, receipts and sales reports.
- lib/nexora.ts — validation, pricing, booking constraints and sample data.
- app/api-guide — description of the separate hosted API contract.
- build.mjs — static edition packaging and route rewriting.

The public demo uses browser storage and fictional data. It supports two example businesses, one-hour bookings in East Africa Time and USD amounts in integer cents. The revision check catches stale records, with the Web Locks API serializing updates where supported. Reset one business from Administration to return to the sample records. No real orders, charges or messages are sent.

The hosted edition uses a signed-in workspace and a Cloudflare D1 conditional update. GitHub Pages serves the client-only version. The portfolio illustrations use example figures.

## Credits

Inter, DM Mono, React, Lucide and related license notices are included in THIRD_PARTY.txt.
