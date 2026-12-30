// Incident deduplication: one issue/email on failure, one resolution on recovery.
import { spawnSync } from "node:child_process";
const repo = process.env.GITHUB_REPOSITORY;
const testing = process.env.MONITOR_TEST_ALERT === "true";
const failed = process.env.MONITOR_OUTCOME === "failure";
if (!repo || !["success", "failure"].includes(process.env.MONITOR_OUTCOME))
  throw new Error("Missing monitor result");
const api = async (path, method = "GET", body) => {
  const response = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.GH_TOKEN}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Incident API returned ${response.status}`);
  return response.json();
};
const title = testing
  ? "[Monitoring test] SkinAlyze alert delivery check"
  : "[Monitoring] SkinAlyze production backend unavailable";
const issues = await api(
  "/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100",
);
const incident = issues.find((i) => !i.pull_request && i.title === title);
const run = `https://github.com/${repo}/actions/runs/${process.env.GITHUB_RUN_ID}`;
let changed = false;
if (failed && !incident) {
  await api("/issues", "POST", {
    title,
    body: `${testing ? "This is an authorized notification test. Production is not being interrupted." : "Production health checks failed after bounded retries."}\n\n[Inspect this run](${run}). Check Supabase project status and restore it from the provider dashboard if paused. No automatic authentication changes or data writes are performed.`,
    assignees: ["Saad4Dev"],
  });
  changed = true;
} else if (!failed && incident) {
  await api(`/issues/${incident.number}/comments`, "POST", {
    body: `Production database, Auth and API checks recovered. [Successful run](${run}).`,
  });
  await api(`/issues/${incident.number}`, "PATCH", {
    state: "closed",
    state_reason: "completed",
  });
  changed = true;
}
if (changed) {
  const result = spawnSync(
    "python3",
    [
      "-c",
      `
import os,smtplib,ssl
from email.message import EmailMessage
m=EmailMessage()
m['From']=os.environ['MONITOR_SMTP_SENDER']
m['To']=os.environ['MONITOR_ALERT_EMAIL']
m['Subject']=('[TEST] ' if os.environ.get('MONITOR_TEST_ALERT')=='true' else '')+'SkinAlyze production: '+('health check failed' if os.environ['MONITOR_OUTCOME']=='failure' else 'recovered')
m.set_content('SkinAlyze production monitoring status changed. Inspect the run: '+os.environ['MONITOR_RUN_URL'])
try:
 with smtplib.SMTP('smtp-relay.brevo.com',587,timeout=20) as s:
  s.starttls(context=ssl.create_default_context())
  s.login(os.environ['MONITOR_SMTP_USER'],os.environ['MONITOR_SMTP_PASSWORD'])
  s.send_message(m)
except Exception:
 raise SystemExit('Monitoring email delivery failed; the GitHub incident remains available.')
`,
    ],
    { env: { ...process.env, MONITOR_RUN_URL: run }, encoding: "utf8" },
  );
  if (result.status !== 0)
    throw new Error(
      "SMTP alert failed; inspect the monitoring incident and GitHub Actions notification.",
    );
  console.log("Incident status and email notification sent.");
} else
  console.log(
    failed
      ? "Existing incident retained; duplicate email suppressed."
      : "Healthy; no open incident.",
  );
