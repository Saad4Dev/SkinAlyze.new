# SkinAlyze

A premium, responsive skincare workspace built from the newly attached React/TypeScript frontend. The default application is a complete, backend-independent demo.

## Run locally

Use Node.js 24+ and npm.

```sh
npm ci
npm run dev
```

The development server runs at http://localhost:3000. Choose **Explore demo**, or create a named local profile. No password, API key, or backend is required.

## Production & validation

```sh
npm run lint
npm run build
npx playwright install chromium
npm test
npm run preview
```

Playwright tests cover desktop and mobile navigation, local persistence, routine checklists, journal upserts, product CRUD and filtering, goal progress, profile changes, recommendations, image validation, simulated reports/downloads, reset, unknown routes, and automated WCAG A/AA checks. Tests automatically start the production preview when port 3000 is free. To test an existing deployment, set `PLAYWRIGHT_BASE_URL=https://your-production-domain` before `npm test`.

Launch regression checks also cover direct-link entry and refresh, sign-out/re-entry, dialog keyboard focus, damaged or blocked localStorage, crawler-visible sharing metadata, and image/card layout at 320, 375, 390, 430, 768, 1024, 1440 and 1920 pixels. These are Chromium desktop and mobile emulations, not physical-device certification.

GitHub Actions runs lint, the TypeScript/production build, and both browser test projects on pushes to `main` and pull requests.

## Workflows

- **Overview:** actual demo activity, illustrative skin-score baseline, trend chart, morning/evening product checklists, and quick actions. Checklists reset on a new local calendar day.
- **Skin analysis:** JPG/PNG/WebP selection and drag/drop, 8 MB limit, decoding validation, sample profile, simulated loading, fixed sample report, analysis history, and downloadable report.
- **Daily journal:** editable date-based entries with skin condition, water, sleep, stress, diet, and personal notes. Saving the same date updates the entry.
- **Product shelf:** add, edit, search, filter, pause/reactivate, and remove products; retain brands, ingredients, start dates, usage frequency, and notes.
- **Insights:** illustrative score chart augmented by journal values, actual tracked-day counts, lifestyle averages, and CSV export.
- **Goals:** custom goals, incremental progress, undo, completion state, and confirmed removal.
- **For you:** four-week morning/evening routine templates, skin-type variations, saved care notes, and scripted educational responses.
- **Profile:** name, skin type, concerns, JSON export, confirmed reset, and local session logout.

## Demo boundaries & privacy

All scores, reports, and recommendations are illustrative. No AI model evaluates photos. The sample analysis always uses the same scores; the journal chart maps self-reported conditions to example values. This product does not diagnose or assess medical conditions.

Photos stay in browser memory, are never uploaded, and disappear when the page is refreshed. Only report dates/sample scores are saved. Journal, profile, product, goal, and routine data are stored in this browser's localStorage. Anyone sharing the browser can access that data; this is not secure account authentication or encrypted medical storage. No real passwords, payments, external tracking, remote fonts, or external image services are used. When browser storage is restricted, the session remains usable in memory but changes cannot survive a reload.

Sample product names are examples for demonstrating the shelf, not endorsements or a medical prescription. Consult a qualified professional about persistent or concerning skin changes.

## Architecture & backend reconnection

- React 18, TypeScript, React Router, Zustand persistence, Vite, Tailwind, and Lucide icons.
- `src/demo/store.ts` is the standalone data model and local persistence layer.
- `src/demo/ui.tsx` contains shared page headings, accessible native dialogs, and file exports.
- Pages are lazy loaded; visuals are local SVG/CSS assets and the trend is a small accessible SVG.
- Page descriptions and titles follow navigation. Canonical, Open Graph, Twitter card and structured metadata are present in the initial HTML; `public/social-share.jpg` is the original 1200 × 630 sharing image. Only the public welcome URL appears in the sitemap.
- Existing typed API services under `src/services/` are preserved for future backend integration. Configure `VITE_API_BASE_URL` in a private environment file before wiring those services into the UI. They are deliberately not invoked by the demo. Secure server authentication, consent, authorization, validation, and image handling must be implemented before enabling a real backend; do not treat local demo sessions as server credentials.
- `vercel.json` declares Vite build/output, SPA deep-link rewrites, and basic browser security headers.

## Official destinations

- GitHub: https://github.com/Saad4Dev/SkinAlyze.new
- Existing Vercel project: https://vercel.com/saad4devs-projects/skinalyze.new

The attached source history and the destination's initial README history are retained. The former upstream is no longer the push remote. Obfuscated executable additions in the supplied `init`, Vite/Tailwind configuration, and oversized ignore file were removed; dev/build now invoke standard tooling directly.

## Editorial experience refinement

The second improvement pass preserves the standalone data model and adds:

- Original, locally hosted WebP skincare portrait and still-life imagery; see [asset provenance and prompts](docs/visual-assets.md).
- A mouse-responsive facial explorer with touch/keyboard-accessible hydration, texture, and balance markers. The full map explains each sample region.
- Four animated simulated scanning stages, progress, cancellation, and animated result scores. No image model or upload service is used.
- A resumable three-step skin questionnaire. Drafts persist locally and completion updates the existing skin profile and recommendations.
- A four-stop guided tour navigating the real dashboard, journal, product shelf, and analysis workflow.
- Interactive trend exploration by pointer or range slider, expandable analytics explanations, and morning/evening ritual completion feedback.
- Filterable illustrative product concepts with expandable information and an add-to-shelf action; expanded usage notes on existing products.
- A recent-date journal picker, goal inspirations, profile passport, and individually styled page sections.
- Transform-based visual motion and intersection-triggered entry transitions, with static equivalents for reduced-motion preferences.

Additional Playwright journeys cover the new controls, assessment recovery, cancellation, recommendation-to-shelf integration, tour navigation, reduced motion, and open-dialog accessibility.
