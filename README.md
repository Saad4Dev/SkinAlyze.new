# SkinAlyze

A React/TypeScript skincare journal with a Vercel Node.js API and Supabase PostgreSQL, Auth and private Storage. The optional guest preview remains browser-local and is never imported into real accounts.

Production: https://skinalyzenew.vercel.app/
Repository: https://github.com/Saad4Dev/SkinAlyze.new
Existing Vercel project: `saad4devs-projects/skinalyze.new`
Supabase project: `ngtnegpnmbixnlnqqhzg` (`ap-south-1`)

## Local development

Use Node.js 22+ and `npm ci`. Copy `.env.example` to `.env.local` and configure the keys privately. Never commit `.env.local`. Start `npm run dev:full` for the frontend and Node API at http://localhost:5173. `npm run dev` starts a frontend-only guest preview at http://localhost:3000.

```sh
npm run build
npm run lint
npm run test:server
npm test
# Opt-in hosted integration tests create and remove disposable confirmed test users:
RUN_LIVE_TESTS=true PLAYWRIGHT_BASE_URL=http://localhost:5173 npx playwright test tests/live-account.spec.ts --workers=1
```

Hosted tests require server credentials in `.env.local`. They do not prove delivery of verification/recovery emails: their test accounts are admin-confirmed. Browser traces can contain test credentials and must stay private; test output directories are excluded from Git. The second browser context tests separate session storage, not a physical second device.

## Architecture

- `src/data/workspace.ts` selects the independent demo or authenticated account store. Account records are held in memory and never cached in localStorage; Supabase persists session credentials only. Guest data uses its own storage key.
- `src/data/accountStore.ts` queues writes, applies validated results after server confirmation and discards in-flight results after account changes. All existing product, journal, goal, routine, assessment and preference screens use this interface.
- `api/index.ts` forwards explicitly rewritten `/api/v1/*` requests to `server/handler.ts`, which routes requests to `server/` modules for authentication, validation, relational data access, image handling and recommendations.
- `supabase/migrations/` defines profiles, concerns, products, daily logs, goals, goal history, routine completion history, progress reflections, saved guidance, cached recommendations, notifications and bounded request counters.
- Account dashboards and analytics derive real counts and lifestyle averages from saved history. Guest-only illustrative scores never appear in account dashboards.
- Recommendations use a replaceable `RecommendationProvider`. The default rules explain their inputs, cache results for up to 24 hours, and refresh after relevant changes. No external AI provider is enabled. Photos are personal references, not inputs to a diagnostic model.

## API

All routes except `GET /api/v1/health` require a Supabase bearer token validated with `auth.getUser()`. Request bodies are strictly validated; ownership always comes from the verified session. RLS remains effective for direct Data API access.

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/v1/workspace` | GET | Bounded account snapshot; optional `date=YYYY-MM-DD` for the local routine day |
| `/api/v1/profile` | PUT | Name, skin type and concerns, in one database transaction |
| `/api/v1/preferences` | PUT | Atomic preference update |
| `/api/v1/assessment` | PUT | Save or clear onboarding draft |
| `/api/v1/products`, `/logs`, `/goals` | GET, PUT | List or create/update owned records |
| `/api/v1/products/:id`, `/logs/:date`, `/goals/:id` | GET, DELETE | Read/delete owned records |
| `/api/v1/goals/:id/progress` | GET | Actual progress history recorded by database trigger |
| `/api/v1/routine` | GET, PUT | Daily morning/evening completion records |
| `/api/v1/saved` | GET, PUT | Saved recommendation identifiers |
| `/api/v1/notifications` | GET, PUT | List or mark read/unread |
| `/api/v1/notifications/:id` | DELETE | Dismiss notification |
| `/api/v1/recommendations` | GET | Cached personalised rule-based guidance |
| `/api/v1/advice` | POST | Bounded educational response, explicitly not AI |
| `/api/v1/analyses` | POST | Consented reflection, optional private image, saved rule guidance |
| `/api/v1/analyses/:id/image` | GET | Owner-checked image URL valid for 60 seconds |
| `/api/v1/analyses/:id` | DELETE | Remove photo and associated reflection/guidance |
| `/api/v1/export` | GET | Account JSON export, including history and consent metadata |
| `/api/v1/account` | DELETE | Permanent account/data/photo deletion; recent login and typed confirmation required |

## Security and free limits

RLS protects every application table. Composite owner/record foreign keys prevent cross-account references. Fixed-search-path functions, strict schema validation, database constraints, private buckets and no public storage policies protect data. The service secret is used only for validated image operations and account deletion; it never enters the browser build. No request bodies, tokens or personal records are logged by application code.

Photos require explicit per-upload consent, verified bytes, full decoding and metadata-stripping re-encoding. Inputs are limited to JPEG/PNG/WebP, 2 MB, 16 million pixels; stored WebP output is at most 1 MB. Accounts can store 20 photos and 100 reflections. Direct client mutation of image records and profile deletion are denied to prevent orphaned private objects. Removing an account removes stored objects before cascading relational deletion.

Per-user limits: 100 products, 730 journal dates, 50 goals, 5,000 goal-history rows, 5,000 routine rows, 100 saved recommendations and 100 notifications. API read/write limits are 120/60 per minute. Database mutations have an additional 180/minute limit; reflections are limited to 10/day. Quota checks serialize writes against the owner's profile. At a record cap, export/remove old records; automatic silent data deletion is not implemented. History limits bound long-lived records, so a heavily used account may need old goals/products removed before continuing.

Global vendor limits still apply. Supabase Free currently includes 500 MB database, 1 GB storage, 50,000 monthly active users and 5 GB egress, with inactivity pauses and no automatic backups/SLA. Vercel Hobby is for personal, non-commercial use and can stop serving features after usage exhaustion. Brevo Free allows 300 emails/day; email delivery requires a verified sender and provider approval. No paid services or trials are needed or enabled. See [Supabase pricing](https://supabase.com/pricing), [Vercel Hobby](https://vercel.com/docs/plans/hobby), and [Brevo transactional email](https://www.brevo.com/products/transactional-email/).

## Authentication setup and release gates

Email confirmation remains required. Production registration/recovery stay gated by `VITE_EMAIL_AUTH_ENABLED=false` until custom SMTP is configured and inbox delivery is tested with independent external addresses. Existing verified accounts can sign in. Google stays gated by `VITE_GOOGLE_AUTH_ENABLED=false` until its OAuth client and public consent screen are configured. These build-time flags require a new deployment after changing.

See [operations](docs/operations.md) for the remaining sender/OAuth setup and deployment procedure. All pages disclose that SkinAlyze is not a medical diagnostic service. The public privacy page explains consent, providers, retention, export and deletion. The guest preview remains fully usable without cloud configuration.
