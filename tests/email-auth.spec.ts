import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { randomUUID } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
const env = { ...loadEnv("development", process.cwd(), ""), ...process.env };
test.skip(
  env.RUN_EMAIL_AUTH_TESTS !== "true",
  "Opt-in real-inbox delivery test. Requires owner-controlled test mailbox and actual received links.",
);
test.use({ trace: "off" });
const inboxFile = ".env.auth-test.local";
async function receivedLink(key: string, after: number) {
  console.log(`EMAIL_AUTH_STEP=await_${key.toLowerCase()}`);
  let result = "";
  await expect
    .poll(
      () => {
        try {
          if (statSync(inboxFile).mtimeMs < after) return false;
          const line = readFileSync(inboxFile, "utf8")
            .split("\n")
            .find((l) => l.startsWith(key + "="));
          if (!line) return false;
          const value = line.slice(key.length + 1).trim();
          const url = new URL(value);
          if (url.protocol !== "https:") return false;
          result = value;
          return true;
        } catch {
          return false;
        }
      },
      {
        timeout: 10 * 60 * 1000,
        intervals: [1000],
        message: "Waiting for the owner-controlled mailbox verification link.",
      },
    )
    .toBe(true);
  return result;
}
test("real delivered signup and recovery links, verification enforcement and persistent records", async ({
  page,
  request,
}) => {
  test.setTimeout(25 * 60 * 1000);
  const email = env.EMAIL_TEST_ADDRESS;
  if (!email) throw new Error("Configure EMAIL_TEST_ADDRESS privately.");
  const admin = createClient(
    env.SUPABASE_URL!,
    env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const publicClient = createClient(
    env.SUPABASE_URL!,
    env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const existing = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (existing.error) throw existing.error;
  if (
    existing.data.users.some(
      (u) => u.email?.toLowerCase() === email.toLowerCase(),
    )
  )
    throw new Error(
      "Use a fresh disposable test address; an existing account must not be overwritten.",
    );
  let owner: string | undefined;
  const password = randomUUID() + "Aa1!";
  const nextPassword = randomUUID() + "Bb2!";
  const started = Date.now();
  try {
    await page.goto("/register");
    await page
      .getByLabel("Your name", { exact: true })
      .fill("Email Delivery Test");
    await page.getByLabel("Email address", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("checkbox").check();
    await page
      .getByRole("button", { name: "Create account", exact: true })
      .click();
    await expect(
      page.getByText("Check your email to verify your address, then sign in.", {
        exact: true,
      }),
    ).toBeVisible();
    const before = await publicClient.auth.signInWithPassword({
      email,
      password,
    });
    expect(before.error?.code).toBe("email_not_confirmed");
    const users = await admin.auth.admin.listUsers({ perPage: 1000 });
    owner = users.data.users.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase(),
    )?.id;
    expect(owner).toBeTruthy();
    const signupLink = await receivedLink("EMAIL_TEST_SIGNUP_URL", started);
    await page.goto(signupLink);
    await page
      .getByRole("button", { name: "Confirm email address", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "A profile as unique as you." }),
    ).toBeVisible({ timeout: 20000 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Good to see you, Email." }),
    ).toBeVisible();
    const login = await publicClient.auth.signInWithPassword({
      email,
      password,
    });
    expect(login.error).toBeNull();
    expect(login.data.user?.email_confirmed_at).toBeTruthy();
    const headers = {
      Authorization: `Bearer ${login.data.session!.access_token}`,
    };
    expect(
      (
        await request.put("/api/v1/products", {
          headers,
          data: {
            id: "email-flow-product",
            name: "Email flow cleanser",
            brand: "",
            category: "Cleanser",
            ingredients: "",
            active: true,
          },
        })
      ).ok(),
    ).toBe(true);
    await page.goto("/profile");
    await page
      .getByRole("button", { name: "Sign out of all sessions" })
      .click();
    await expect(
      page.getByRole("button", { name: "Sign in", exact: true }),
    ).toBeVisible();
    await page.getByLabel("Email address", { exact: true }).fill(email);
    const recoveryStarted = Date.now();
    await page
      .getByRole("button", { name: "Forgot password?", exact: true })
      .click();
    await expect(
      page.getByText(
        /If this address is registered, check your email for recovery instructions/,
      ),
    ).toBeVisible();
    const recoveryLink = await receivedLink(
      "EMAIL_TEST_RECOVERY_URL",
      recoveryStarted,
    );
    await page.goto(recoveryLink);
    await page
      .getByRole("button", { name: "Continue password recovery", exact: true })
      .click();
    await expect(page.getByLabel("New password", { exact: true })).toBeVisible({
      timeout: 20000,
    });
    await page.getByLabel("New password", { exact: true }).fill(nextPassword);
    await page
      .getByLabel("Repeat new password", { exact: true })
      .fill(nextPassword);
    await page
      .getByRole("button", { name: "Update password", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Good to see you, Email." }),
    ).toBeVisible();
    await publicClient.auth.signOut({ scope: "local" });
    expect(
      (await publicClient.auth.signInWithPassword({ email, password })).error,
    ).toBeTruthy();
    const recovered = await publicClient.auth.signInWithPassword({
      email,
      password: nextPassword,
    });
    expect(recovered.error).toBeNull();
    const records = await request.get("/api/v1/workspace", {
      headers: {
        Authorization: `Bearer ${recovered.data.session!.access_token}`,
      },
    });
    expect(
      (await records.json()).products.some(
        (p: { id: string }) => p.id === "email-flow-product",
      ),
    ).toBe(true);
    console.log("EMAIL_AUTH_STEP=signup_and_recovery_delivery_verified");
  } finally {
    if (!owner) {
      const users = await admin.auth.admin.listUsers({ perPage: 1000 });
      owner = users.data.users.find(
        (u) => u.email?.toLowerCase() === email.toLowerCase(),
      )?.id;
    }
    if (owner) await admin.auth.admin.deleteUser(owner);
  }
});
