# Abi Tena

[Portfolio](https://abitena442-coder.github.io/) · [Nexora demo](https://abitena442-coder.github.io/?view=nexora) · [API guide](https://abitena442-coder.github.io/?view=api-guide)

Nexora follows a studio visit from booking through checkout. Schedule a portrait session at Northlight Studio, mark it complete, then sell a print to the same customer. Their profile shows both transactions. The sales report includes the completed session and the print.

## Running locally

Use Node.js 22 and npm.

```sh
npm ci
npm run dev
```

Open [localhost on port 8080](http://127.0.0.1:8080/). The development server rebuilds the JavaScript when a source file changes. Refresh the page to pick up edits.

## Where to start

- [Portfolio](app/page.tsx) holds the bio, project notes and links. [Showcase](app/showcase.tsx) draws the dashboard previews using sample figures.
- [Nexora](app/nexora/page.tsx) connects the workspace navigation, forms and cart. Each screen has a separate component in the same directory.
- [Business rules](lib/nexora.ts) check availability and stock, save the price at checkout and calculate which transactions count as revenue. Amounts are integer US cents. Sessions start on the hour in Addis Ababa.
- [Storage](app/nexora/storage.ts) checks the saved revision before applying a change. Browsers with Web Locks serialize edits across tabs. A stale edit loads the latest records so the visitor can review them.

GitHub Pages runs entirely in the browser. The [API guide](app/api-guide/page.tsx) describes the separate server-backed edition. The public demo uses fictional records and never takes a payment or sends an email. To restore one business, select it and choose **Administration → Reset demo**.

## Publishing

Run `npm run build` before committing. TypeScript checks the source and esbuild writes the production bundle to `assets/site.js`. GitHub Pages serves the root of `main`, so commit that bundle with any source changes. Stylesheets, fonts and images load directly from the repository.

See [third-party notices](THIRD_PARTY.txt) and the font licenses for [Inter](public/inter-OFL.txt) and [DM Mono](public/dm-mono-OFL.txt).
