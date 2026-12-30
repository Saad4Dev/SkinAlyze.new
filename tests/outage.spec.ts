import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { randomUUID } from "node:crypto";

test("guest journal, products and charts work with all backend requests unavailable", async ({
  page,
}) => {
  await page.route("**/api/**", (route) => route.abort());
  await page.route("**/*.supabase.co/**", (route) => route.abort());
  await page.goto("/login");
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await expect(page.locator(".overview-workspace")).toBeVisible();
  await page.goto("/daily-log");
  await page
    .getByLabel("A note for yourself")
    .fill("Offline guest observation");
  await page
    .getByRole("button", { name: "Save daily check-in", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("saved");
  await page.reload();
  await expect(page.getByLabel("A note for yourself")).toHaveValue(
    "Offline guest observation",
  );
  for (const route of ["/products", "/analytics"]) {
    await page.goto(route);
    await expect(page.locator("main h1")).toBeVisible();
  }
});

test("account outage offers retry and isolated preview without deleting the session or server records", async ({
  page,
}) => {
  const env = { ...loadEnv("development", process.cwd(), ""), ...process.env };
  test.skip(env.RUN_LIVE_TESTS !== "true", "Uses a disposable hosted account");
  const admin = createClient(
    env.SUPABASE_URL!,
    env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const email = `skinalyze-outage-${randomUUID()}@example.com`,
    password = randomUUID() + "Aa1!";
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: "Outage Test" },
  });
  if (created.error) throw created.error;
  try {
    let down = true;
    await page.route("**/api/v1/workspace**", (route) =>
      down
        ? route.fulfill({
            status: 503,
            contentType: "application/json",
            body: JSON.stringify({
              error: "Account services are temporarily unavailable.",
            }),
          })
        : route.continue(),
    );
    await page.goto("/login");
    await page.getByLabel("Email address", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText(
      "temporarily unavailable",
    );
    down = false;
    await page.getByRole("button", { name: "Try again", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Good to see you, Outage." }),
    ).toBeVisible();
    down = true;
    await page.reload();
    await expect(page.getByRole("alert")).toBeVisible();
    await page
      .getByRole("button", { name: "Explore guest preview", exact: true })
      .click();
    await expect(page.locator(".overview-workspace")).toBeVisible();
    await expect(
      page.getByText("Guest preview · Sample data", { exact: false }),
    ).toBeVisible();
    const user = await admin.auth.admin.getUserById(created.data.user.id);
    expect(user.error).toBeNull();
  } finally {
    await admin.auth.admin.deleteUser(created.data.user.id);
  }
});
