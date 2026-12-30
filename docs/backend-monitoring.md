# Production monitoring

The existing Supabase project `ngtnegpnmbixnlnqqhzg` was confirmed `ACTIVE_HEALTHY` during setup. No restore, database migration or authentication/storage configuration change was needed.

`Monitor SkinAlyze backend` runs on the default branch at **00:17, 08:17 and 16:17 UTC** and can be dispatched manually. GitHub may delay scheduled execution. Each run checks the public frontend, `/api/v1/health`, and the authenticated workspace endpoint's rejection of anonymous requests. Three attempts with 15-second backoff distinguish temporary faults; an unhealthy result still fails the workflow.

The health endpoint performs an actual anonymous, RLS-protected PostgreSQL REST query against `profiles` and checks Supabase Auth settings. The query must return zero user rows. It returns only booleans/status, uses four-second upstream timeouts, a 20-second per-instance cache and `no-store` responses. It never uses the service-role key for a probe, reads private rows, writes dummy records or returns provider errors. Private image operations retain their existing separate integration tests; this probe does not create uploads or claim to validate every storage operation.

The first failed run opens an assigned GitHub incident and sends an SMTP alert through the existing Brevo Free account. Duplicate failures reuse the incident; recovery closes it and sends a recovery email. GitHub Actions failure notifications remain an additional channel, subject to the owner's GitHub notification preferences. SMTP acceptance confirms submission, not guaranteed inbox placement. Four repository Actions secrets hold the existing SMTP user/password, verified sender and owner alert email. No Supabase admin, management or database password is uploaded to GitHub. These secrets are used only on the scheduled/manual workflow, never pull requests.

The optional manual `test_notifications=true` input creates a clearly labelled test incident and recovery notification without disrupting production. Do not use it for routine scheduled checks.

Guest preview stores activity locally and makes no backend API requests. An unavailable account workspace offers retry and an explicit switch to the isolated guest preview; it does not substitute sample records for a real account. Unconfirmed writes remain failed, network requests have bounded timeouts, and backend Auth outages return 503 rather than invalidating sessions as 401.

## Free-tier limits

This uses existing GitHub-hosted public-repository Actions, Vercel Hobby, Supabase Free and Brevo Free. No plans, paid trials or new dependencies are activated. The normal schedule performs three runs/day, three HTTP checks/run (up to three attempts), and two small upstream health reads per uncached health request. Emails are sent on incident transitions only.

Supabase can still pause low-activity Free projects, restrict usage or experience outages. Real read probes provide modest activity but are not an uptime guarantee. Paused projects require restoration through the Supabase dashboard/authorized management access; the monitor deliberately holds no project-management credential. GitHub automatically disables scheduled workflows in public repositories after 60 days without repository activity. If that occurs, re-enable the workflow; no self-commits or artificial repository activity are used to circumvent this policy. Zero-cost monitoring cannot promise indefinite unattended availability.

Provider references checked during implementation:
- https://supabase.com/docs/guides/platform/free-project-pausing
- https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule
- https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs
