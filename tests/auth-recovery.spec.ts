import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { randomUUID } from "node:crypto";
const env = { ...loadEnv("development", process.cwd(), ""), ...process.env };
test.skip(
  env.RUN_LIVE_TESTS !== "true",
  "Opt-in hosted recovery-callback test; generated link checks callback behavior, not email delivery.",
);
test.use({ trace: "off" });
test("generated recovery link updates password and rejects mismatched confirmation", async ({
  page,
  baseURL,
}) => {
  const admin = createClient(
    env.SUPABASE_URL!,
    env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const client = createClient(
    env.SUPABASE_URL!,
    env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const email = `skinalyze-recovery-${randomUUID()}@example.com`;
  const oldPassword = randomUUID() + "Aa1!";
  const nextPassword = randomUUID() + "Bb2!";
  const user = await admin.auth.admin.createUser({
    email,
    password: oldPassword,
    email_confirm: true,
    user_metadata: { name: "Recovery Test" },
  });
  if (user.error) throw user.error;
  try {
    const link = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo: baseURL + "/auth/callback" },
    });
    if (link.error) throw link.error;
    const callback = new URL("/auth/callback", baseURL);
    callback.hash = new URLSearchParams({
      token_hash: link.data.properties.hashed_token,
      type: "recovery",
    }).toString();
    await page.goto(callback.toString());
    await page
      .getByRole("button", { name: "Continue password recovery" })
      .click();
    await expect(
      page.getByLabel("New password", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByLabel("New password", { exact: true }),
    ).toBeVisible();
    await page.getByLabel("New password", { exact: true }).fill(nextPassword);
    await page
      .getByLabel("Repeat new password", { exact: true })
      .fill("does-not-match");
    await page
      .getByRole("button", { name: "Update password", exact: true })
      .click();
    await expect(
      page.getByText("The passwords do not match.", { exact: true }),
    ).toBeVisible();
    await page
      .getByLabel("Repeat new password", { exact: true })
      .fill(nextPassword);
    await page
      .getByRole("button", { name: "Update password", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Good to see you, Recovery." }),
    ).toBeVisible();
    expect(
      (await client.auth.signInWithPassword({ email, password: oldPassword }))
        .error,
    ).toBeTruthy();
    expect(
      (await client.auth.signInWithPassword({ email, password: nextPassword }))
        .error,
    ).toBeNull();
  } finally {
    await admin.auth.admin.deleteUser(user.data.user.id);
  }
});

test("generated confirmation token verifies a fresh account once and refuses reuse", async ({
  page,
  baseURL,
  browser,
}) => {
  const admin = createClient(
    env.SUPABASE_URL!,
    env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const client = createClient(
    env.SUPABASE_URL!,
    env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const email = `skinalyze-confirm-${randomUUID()}@example.com`;
  const password = randomUUID() + "Aa1!";
  const link = await admin.auth.admin.generateLink({
    type: "signup",
    email,
    password,
    options: {
      data: { name: "Confirmation Test" },
      redirectTo: baseURL + "/auth/callback",
    },
  });
  if (link.error) throw link.error;
  const owner = link.data.user.id;
  try {
    expect(
      (await client.auth.signInWithPassword({ email, password })).error?.code,
    ).toBe("email_not_confirmed");
    const callback = new URL("/auth/callback", baseURL);
    callback.hash = new URLSearchParams({
      token_hash: link.data.properties.hashed_token,
      type: "email",
    }).toString();
    await page.goto(callback.toString());
    await page
      .getByRole("button", { name: "Confirm email address", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "A profile as unique as you." }),
    ).toBeVisible();
    const signedIn = await client.auth.signInWithPassword({ email, password });
    expect(signedIn.error).toBeNull();
    expect(signedIn.data.user?.email_confirmed_at).toBeTruthy();
    const second = await browser.newContext();
    try {
      const replay = await second.newPage();
      await replay.goto(callback.toString());
      await replay
        .getByRole("button", { name: "Confirm email address", exact: true })
        .click();
      await expect(replay.getByRole("alert")).toBeVisible();
    } finally {
      await second.close();
    }
  } finally {
    await admin.auth.admin.deleteUser(owner);
  }
});
