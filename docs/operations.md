# SkinAlyze operations

## Destinations and credentials

Use GitHub account `Saad4Dev`. Verify `gh api user --jq .login` and the `origin` URL before pushing. Commit author is repository-local; global Git settings must remain untouched.

Vercel: `saad4devs-projects/skinalyze.new`, project `prj_6DbSjUP7zgxFQF0E3UjJb6j8kGbK`, team `team_LuF8mPwdpYiqxPc16LinzmA1`. Production domain stays `skinalyzenew.vercel.app`. The single Vercel function region is `bom1` (Mumbai), colocated with Supabase `ap-south-1` to reduce latency and execution time; this uses the single-region Hobby allowance.

Supabase: `ngtnegpnmbixnlnqqhzg` in the SkinAlyze organization `qvxlnfjswqpllaclghwd`. The new organization/project were created without enabling a paid plan, paid instance size or trial, and without adding a payment method.

Production environment variables are listed in `.env.example`. `SUPABASE_SERVICE_ROLE_KEY` accepts a current `sb_secret_…` server key as well as a legacy service-role JWT; despite the historical variable name it must never be prefixed with `VITE_`. The public key uses a current `sb_publishable_…` key. Local credentials are in an ignored, mode-0600 `.env.local`; never share or commit it.

## Database and storage

```sh
npx supabase link ngtnegpnmbixnlnqqhzg
npx supabase db push --remote=ngtnegpnmbixnlnqqhzg --yes
npx supabase config diff --remote=ngtnegpnmbixnlnqqhzg
npx supabase config push --remote=ngtnegpnmbixnlnqqhzg --yes
npx supabase db lint --remote=ngtnegpnmbixnlnqqhzg --schema public --fail-on error
npx supabase db advisors --remote=ngtnegpnmbixnlnqqhzg --type security
```

The migration creates the private `skin-images` bucket. Never make it public or grant general object INSERT/SELECT policies. API functions validate/strip photos and return short-lived signed links only after checking an owned analysis row. A signed link can remain usable until its 60-second expiry, including cached copies; deletion cannot retrieve copies already downloaded.

The security advisor intentionally warns about `consume_request` being SECURITY DEFINER and callable by authenticated users. Its only input is an allowlisted bucket, its identity is always `auth.uid()`, it has an empty search path, and counter-table access is denied. A caller can consume only their own quota. Supabase's leaked-password checking warning is a Free-plan limitation (Pro required); do not upgrade to enable it. Application password minimum is 10 characters and access tokens expire in 600 seconds. Session refresh tokens rotate. Global sign-out revokes refresh sessions; APIs validate users online rather than trusting a locally decoded token.

The provider's `extensions` schema may report a missing `grant_pg_net_api_access` helper from the default `apply_pg_net_grants` function. Application schema lint passes; do not modify Supabase-owned extension functions to silence a provider issue.

## Free email delivery: mandatory owner steps

1. Create a **Free** account at https://app.brevo.com/account/register (no card, paid trial or upgrade). The owner must accept service terms, set a password and finish email/identity verification. Do not invent business or identity information.
2. Add and verify the sender mailbox under Settings → Senders, Domains & IPs. If you own a domain, authenticate it using Brevo's DNS instructions. Free-mail sender addresses can trigger delivery warnings/restrictions; use only a sender Brevo approves. If domain ownership or provider approval prevents reliable free delivery, keep signup gated and document the blocker rather than turning off confirmation.
3. Enable transactional SMTP, if provider approval is required. Create an SMTP credential in SMTP & API. Store `BREVO_SMTP_USER`, `BREVO_SMTP_PASSWORD` and `BREVO_SENDER_EMAIL` privately in `.env.local`, or enter them directly in Supabase's custom SMTP settings. Do not paste SMTP credentials into chat or Git.
4. Configure Supabase Auth SMTP using the exact relay host, port and username shown in Brevo. Use the SMTP key, not a REST API key. Sender name: SkinAlyze. Configure free provider limits conservatively (e.g. <=10 auth emails/hour initially), and monitor delivery logs.
5. Test registration, verification-link callback and password recovery with an owner-controlled real inbox. A second independent inbox is recommended for broader deliverability coverage. Ensure the email links return to `https://skinalyzenew.vercel.app/auth/callback`. Use the current one-use-token templates to support verification and recovery across browsers. OAuth itself uses PKCE and must return to the initiating browser. A recovery update requires a new password.
6. Only after successful delivery and callback tests, set `VITE_EMAIL_AUTH_ENABLED=true` in Vercel production and redeploy. Keep email confirmations, double-confirm email changes and secure password changes enabled.

Default Supabase SMTP refuses addresses outside the project team. Admin-confirmed test users are useful for CRUD/isolation tests but do not validate public registration or delivery. Do not claim email flows are complete based on them.

## Google sign-in: mandatory account setup

Create a Google Cloud project without enabling billing. Configure an external OAuth consent screen using only `openid`, `email` and `profile` scopes. Publish to Production for external users instead of leaving it limited to test users. Create a Web OAuth client, add `https://skinalyzenew.vercel.app` as an authorized JavaScript origin and `https://ngtnegpnmbixnlnqqhzg.supabase.co/auth/v1/callback` as the authorized redirect URI. Configure that client ID/secret in Supabase Auth → Google. Keep client secrets out of frontend variables and Git. Google may require ownership/brand verification; complete its required checks rather than assuming test-user access proves public access.

Test with an independent Google account before setting `VITE_GOOGLE_AUTH_ENABLED=true` and redeploying. The application requires privacy acknowledgement before initiating Google OAuth. OAuth and SMTP account setup are external dependencies and are not completed by deploying the code.

## Build and release

Run `npm run lint`, `npm run build`, `npm run test:server` and relevant Playwright tests. The full API development server runs at port 5173. `tests/live-account.spec.ts` opts in with `RUN_LIVE_TESTS=true`, exercises actual Supabase accounts, direct RLS isolation, CRUD, signed photos, export, sign-out, separate-browser persistence and account deletion, then removes its test users. Never publish its private traces.

Verify the Vercel project and Git remote again before release. Push commits to the existing `main` branch. `npx vercel --prod --yes --scope saad4devs-projects` deploys through the existing `.vercel/project.json`. Never run link/create with a new project name. The deployment must use the committed source, and production should be checked at the existing domain, not just at a preview alias.

Do not enable a paid plan to clear a limit. If usage is exhausted, show a service-unavailable state and wait for reset. Export data regularly because automatic database backups are not included on Free. Monitor global storage/egress and Vercel function usage; per-user quotas cannot guarantee an unlimited number of users fit a shared free project.

## Authentication setup progress (22 December 2026)

Brevo Free sender verification and custom SMTP are configured. A dedicated standard SMTP key is stored only in ignored `.env.smtp.local` and Supabase; it is not a Vercel/browser environment variable. The relay is `smtp-relay.brevo.com:587`, with a 10-email/hour Supabase limit. A real Gmail signup and password-recovery journey completed using actual received links against the hosted providers and local frontend. Production callback tests distinguish generated tokens from inbox-delivery proof. A Gmail free-mail sender is rewritten to a Brevo-managed sending address; monitor delivery and sender reputation.

Google project `skinalyze-518418` and the SkinAlyze Web client are configured for the exact production origin and Supabase callback. The initial unused client secret was exposed in a tool result, then disabled and deleted before configuration. Only a privately saved replacement is configured in Supabase. Google external-app publication was verified as In production. A real end-to-end Google login remains unverified, so VITE_GOOGLE_AUTH_ENABLED stays false in production.

Run `npx tsx scripts/configure-auth.ts smtp` or `npx tsx scripts/configure-auth.ts google` to apply only the selected provider settings, using `.env.smtp.local` / `.env.google.local`. The utility copies the checked-in public config and email templates into a temporary directory, resolves private env values, redacts provider credentials from its output and removes temporary files. Secrets are never embedded in the checked-in config.

The confirmation and recovery templates use Supabase's documented one-use token-hash verification through `verifyOtp`. The templates place the one-use token in the URL fragment, which is not sent to Vercel in HTTP requests. The app first asks the user to confirm the requested action, so email-link prefetching alone does not consume a token. OAuth continues using PKCE. Email links work across browsers; password recovery keeps a short-lived, owner-specific session marker through a page reload, and clears it on completion/sign-out. The marker contains no token or password.

`tests/auth-recovery.spec.ts` verifies the recovery callback using an admin-generated one-use test token; this proves callback behavior, not email delivery. `tests/email-auth.spec.ts` requires real received signup/recovery links, disables traces and never prints those links. Supply a fresh disposable `EMAIL_TEST_ADDRESS` privately and store received links in ignored `.env.auth-test.local`; it creates and deletes only the fresh test account. Do not point it at an existing user.

## Final email-auth release

Production uses `VITE_EMAIL_AUTH_ENABLED=true` and `VITE_GOOGLE_AUTH_ENABLED=false`. These are frontend build flags: saving an environment variable requires a fresh deployment. Keep Google disabled until its full browser callback has been verified. Do not disable email confirmation as a workaround.

Targeted release checks use the existing production domain:

```sh
PLAYWRIGHT_BASE_URL=https://skinalyzenew.vercel.app RUN_LIVE_TESTS=true npx playwright test tests/auth-recovery.spec.ts tests/live-account.spec.ts --project=desktop --workers=1
```

For a one-off public-registration/SMTP-request check, also set `RUN_AUTH_EMAIL_REQUESTS=true` and privately supply an owner-controlled `EMAIL_TEST_ADDRESS`. This sends two emails to a fresh inbox alias, verifies confirmation enforcement and exercises production confirmation/recovery callbacks using generated single-use tokens. It does not assert inbox delivery. Run it only when necessary to conserve the free email allowance. Traces are disabled and disposable users are deleted.

No paid services or trials are required. Brevo sender reputation and free-plan quotas remain operational constraints. Physical-device checks and a second independent inbox remain additional acceptance coverage rather than proof supplied by automated browser contexts.

## Workspace design and interaction refinement

The workspace uses the existing local image library and a shared `studio.css` theme; no external font, image API or UI dependency was added. Authenticated journal charts plot only saved water/sleep observations, with an accessible data table and date links back to the journal. Guest simulations remain labelled and isolated.

Per-product routine schedules use the existing owner-scoped preferences (`routine-time-<product ID>`: Morning, Evening or Both). Existing products keep their prior schedule by default: sunscreen in the morning and other categories in both periods. Pausing a product removes it from checklists. Schedules are organisational preferences, not product-use instructions.

Forms retain their inputs until the API confirms a save. The onboarding view keeps account administration on the full profile page. Optional routine-framework reading is separate from personalised, rule-based guidance. The existing database, authentication configuration, private image policies and deployment destinations are unchanged.

`tests/studio.spec.ts` covers guest schedules/saved notes and opt-in hosted-account onboarding, failed-save recovery, schedules, journal/date links, goals and layouts at mobile, tablet and desktop sizes. It creates and removes isolated test users; it sends no authentication emails. Existing delivery verification remains valid because email configuration and callbacks are unchanged.

## Premium wellness design system

The UI uses warm ivory `#F7F5EF`, soft sage `#E1E7D9`, deep forest `#2B4438`, terracotta `#C7947D` and charcoal `#242B27`. Cormorant Garamond headings and Manrope interface fonts are self-hosted in `public/fonts`, with their OFL licenses included. Sources: https://github.com/google/fonts/tree/main/ofl/cormorantgaramond and https://github.com/google/fonts/tree/main/ofl/manrope. Fonts total about 62 KB; there is no runtime font-service request or subscription.

`/onboarding` is a dedicated three-step experience. It uses the existing profile and assessment-draft endpoints; continuing saves the selected skin profile/draft, and the final confirmation clears the draft. Settings and account administration remain at `/profile`. No schema or authentication changes are needed.

The dashboard's weekly arc counts real journal days, never skin health. Product/routine photographs illustrate categories rather than a user's exact products. The journal month calendar, hydration controls, stress choices and reviewed-field indicator operate on the existing log model; the indicator is not a wellbeing score. Analytics supports custom dates, keyboard/touch exploration of observed points and comparisons with the immediately preceding equal-length calendar period. Averages use only logged days; insufficient history is explicitly identified.

## Interactive consumer workspace

The account dashboard shows water intake, sleep and journal coverage with lightweight SVG sparklines/rings. These use only saved observations; empty history is explicit. There are no image-derived skin measurements. Dashboard Daily/Weekly/Monthly filters select the last 1/7/30 calendar days, and detailed analytics retain custom date ranges.

Chart curves are bounded cubic connectors between recorded points, not predictions or invented intermediate measurements. A visible callout follows the nearest saved observation on mouse movement/tap; an accessible slider and data table provide keyboard/nonvisual alternatives. Transitions respect reduced motion. Content remains visible without waiting for a scroll observer.

Private photo browsing fetches one owned signed link on demand. Newer/earlier navigation and refresh use the same ownership-checked endpoint and 60-second expiry. History can be filtered to photographs or written notes. No automatic mass thumbnail fetch or external image provider was added. Skeleton loading states are decorative and announce a text status without showing pretend values.

## Compact product layout

The application interface uses Manrope headings, concise page labels and content-sized panels. The dashboard is a shared guest/account presentation over the existing isolated workspace stores: metrics and the chart lead, with a portrait/action sidebar and routines/history below. Promotional hero panels were removed. Guest simulated reports remain on the clearly labelled skin explorer page rather than being presented as dashboard measurements.

The old privacy/account controls, profile editor, migrations, authentication configuration and server APIs are unchanged. Visual refinements remove filler panels in products, journal, goals and profile without hiding account management. Dataset, chart and form regression tests remain in place; test headings and navigation selectors were updated to the new public labels.


## Guest portfolio showcase (23 December 2026)

First-time guest previews receive a locally generated Saad Shaikh workspace with 60 date-relative journal entries (mood, habits, sleep, water and stress), seven scheduled products, four goals, six illustrative self-reported check-ins, routine history, and saved reading. Existing persisted guest workspaces remain authoritative, even when visitors intentionally delete all records. Use Settings & profile → Reset Preview → Restore sample preview to replace local edits with a fresh dataset.

Guest notifications and personalised weekly prompts are derived from the same workspace records. Notification read/dismiss preferences persist locally. Charts use saved journal records rather than a separate fixed baseline. Skin illustrations and scores remain explicitly simulated. Registered accounts continue to load their own server-backed records through the existing account store; no seed data is copied into an account or sent to the API.

Run `npx playwright test tests/preview-showcase.spec.ts tests/launch.spec.ts tests/accessibility.spec.ts --workers=2` for first-visitor, cross-page data, CRUD, persistence, reset, migration and accessibility coverage. The opt-in hosted-account test verifies that new real accounts start empty and enforces isolation. Resetting the guest preview does not clear registered-account records.
