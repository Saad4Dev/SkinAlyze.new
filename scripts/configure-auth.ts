import { loadEnv } from "vite";
import { spawnSync } from "node:child_process";
import {
  readFileSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
// CLI-only setup utility. Secrets travel in the environment, never command arguments.
const mode = process.argv[2];
const env = {
  ...loadEnv(mode || "development", process.cwd(), ""),
  ...process.env,
};
const required =
  mode === "smtp"
    ? ["BREVO_SMTP_USER", "BREVO_SMTP_PASSWORD", "BREVO_SENDER_EMAIL"]
    : mode === "google"
      ? ["GOOGLE_OAUTH_CLIENT_ID", "GOOGLE_OAUTH_CLIENT_SECRET"]
      : [];
if (!required.length) throw new Error("Use smtp or google.");
for (const key of required)
  if (!env[key])
    throw new Error(
      `Missing ${key}; configure it privately before running this utility.`,
    );
const parsed = ts.parseConfigFileTextToJson(
  "config.jsonc",
  readFileSync("supabase/config.jsonc", "utf8"),
);
if (parsed.error) throw new Error("Invalid Supabase config.");
const config = parsed.config;
if (mode === "smtp") {
  config.auth.email.smtp = {
    enabled: true,
    host: "smtp-relay.brevo.com",
    port: 587,
    user: "env(BREVO_SMTP_USER)",
    pass: "env(BREVO_SMTP_PASSWORD)",
    admin_email: "env(BREVO_SENDER_EMAIL)",
    sender_name: "SkinAlyze",
  };
  // A maximum of 240 auth emails/day leaves room within Brevo's 300/day Free tier.
  config.auth.email.template = {
    confirmation: {
      subject: "Confirm your SkinAlyze email address",
      content_path: "./supabase/templates/confirmation.html",
    },
    recovery: {
      subject: "Reset your SkinAlyze password",
      content_path: "./supabase/templates/recovery.html",
    },
  };
  config.auth.rate_limit = { ...config.auth.rate_limit, email_sent: 10 };
} else {
  config.auth.external = {
    ...config.auth.external,
    google: {
      enabled: true,
      client_id: "env(GOOGLE_OAUTH_CLIENT_ID)",
      secret: "env(GOOGLE_OAUTH_CLIENT_SECRET)",
      skip_nonce_check: false,
      email_optional: false,
    },
  };
}
const workdir = mkdtempSync(join(tmpdir(), "skinalyze-auth-"));
try {
  mkdirSync(join(workdir, "supabase"));
  mkdirSync(join(workdir, "supabase", "templates"));
  for (const name of ["confirmation", "recovery"])
    writeFileSync(
      join(workdir, "supabase", "templates", name + ".html"),
      readFileSync("supabase/templates/" + name + ".html"),
    );
  writeFileSync(
    join(workdir, "supabase", "config.jsonc"),
    JSON.stringify(config),
    { mode: 0o600 },
  );
  const result = spawnSync(
    "npx",
    [
      "--yes",
      "supabase",
      "config",
      "push",
      "--workdir",
      workdir,
      "--remote=ngtnegpnmbixnlnqqhzg",
      "--yes",
    ],
    { env, encoding: "utf8" },
  );
  let output = result.stdout + result.stderr;
  for (const key of required)
    if (env[key]) output = output.split(env[key]!).join("[REDACTED]");
  console.log(output);
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(workdir, { recursive: true, force: true });
}
