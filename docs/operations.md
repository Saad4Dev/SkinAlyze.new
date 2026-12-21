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
5. Test registration, verification-link callback and password recovery with at least two independent real inboxes. Ensure the email links return to `https://skinalyzenew.vercel.app/auth/callback`. Test recovery from the same browser that requested it because PKCE verifier storage is browser-specific. A recovery update requires a new password.
6. Only after successful delivery and callback tests, set `VITE_EMAIL_AUTH_ENABLED=true` in Vercel production and redeploy. Keep email confirmations, double-confirm email changes and secure password changes enabled.

Default Supabase SMTP refuses addresses outside the project team. Admin-confirmed test users are useful for CRUD/isolation tests but do not validate public registration or delivery. Do not claim email flows are complete based on them.

## Google sign-in: mandatory account setup

Create a Google Cloud project without enabling billing. Configure an external OAuth consent screen using only `openid`, `email` and `profile` scopes. Publish to Production for external users instead of leaving it limited to test users. Create a Web OAuth client, add `https://skinalyzenew.vercel.app` as an authorized JavaScript origin and `https://ngtnegpnmbixnlnqqhzg.supabase.co/auth/v1/callback` as the authorized redirect URI. Configure that client ID/secret in Supabase Auth → Google. Keep client secrets out of frontend variables and Git. Google may require ownership/brand verification; complete its required checks rather than assuming test-user access proves public access.

Test with an independent Google account before setting `VITE_GOOGLE_AUTH_ENABLED=true` and redeploying. The application requires privacy acknowledgement before initiating Google OAuth. OAuth and SMTP account setup are external dependencies and are not completed by deploying the code.

## Build and release

Run `npm run lint`, `npm run build`, `npm run test:server` and relevant Playwright tests. The full API development server runs at port 5173. `tests/live-account.spec.ts` opts in with `RUN_LIVE_TESTS=true`, exercises actual Supabase accounts, direct RLS isolation, CRUD, signed photos, export, sign-out, separate-browser persistence and account deletion, then removes its test users. Never publish its private traces.

Verify the Vercel project and Git remote again before release. Push commits to the existing `main` branch. `npx vercel --prod --yes --scope saad4devs-projects` deploys through the existing `.vercel/project.json`. Never run link/create with a new project name. The deployment must use the committed source, and production should be checked at the existing domain, not just at a preview alias.

Do not enable a paid plan to clear a limit. If usage is exhausted, show a service-unavailable state and wait for reset. Export data regularly because automatic database backups are not included on Free. Monitor global storage/egress and Vercel function usage; per-user quotas cannot guarantee an unlimited number of users fit a shared free project.
