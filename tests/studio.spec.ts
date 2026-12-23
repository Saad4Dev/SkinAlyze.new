import { seedUnusedGuestWorkspace } from "./fixtures/guest-workspace";
import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
const env = { ...loadEnv("development", process.cwd(), ""), ...process.env };
test.use({ trace: "off", actionTimeout: 15000 });

test("guest shelf schedule and saved reading list remain independent of accounts", async ({
  page,
}) => {
  await page.goto("/login");
  await seedUnusedGuestWorkspace(page);
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await page.goto("/products");
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  await page
    .getByLabel("Product name", { exact: true })
    .fill("Evening guest cleanser");
  await page
    .getByLabel("Routine schedule", { exact: true })
    .selectOption("Evening");
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await page.getByRole("button", { name: "Daily ritual", exact: true }).click();
  const ritual = page.locator(".studio-routine");
  await ritual.getByRole("button", { name: "Morning", exact: true }).click();
  await expect(
    ritual.getByText("Evening guest cleanser", { exact: true }),
  ).toHaveCount(0);
  await ritual.getByRole("button", { name: "Evening", exact: true }).click();
  await ritual
    .getByRole("button")
    .filter({ hasText: "Evening guest cleanser" })
    .click();
  await expect(
    ritual.getByRole("button").filter({ hasText: "Evening guest cleanser" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await page.getByRole("button", { name: "Daily ritual", exact: true }).click();
  await ritual.getByRole("button", { name: "Evening", exact: true }).click();
  await expect(
    ritual.getByRole("button").filter({ hasText: "Evening guest cleanser" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/recommendations");
  await page
    .getByRole("button", { name: "Save for later", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Saved notes", exact: true }).click();
  await expect(page.locator(".advice-card")).toHaveCount(1);
  await page
    .getByRole("button", { name: "Saved to your edit", exact: true })
    .click();
  await expect(
    page.getByText("A place for the notes you come back to.", { exact: true }),
  ).toBeVisible();
});

test("account studio uses real records, preserves failed forms and works at three screen sizes", async ({
  page,
  request,
}) => {
  test.skip(
    env.RUN_LIVE_TESTS !== "true",
    "Requires hosted disposable account access.",
  );
  test.setTimeout(180000);
  const admin = createClient(
    env.SUPABASE_URL!,
    env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const email = `skinalyze-studio-${randomUUID()}@example.com`,
    password = randomUUID() + "Aa1!";
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: "Studio Test" },
  });
  if (created.error) throw created.error;
  try {
    await page.goto("/login");
    await page.getByLabel("Email address", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Your first few steps", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Not logged", { exact: true })).toBeVisible();
    await page.goto("/onboarding");
    await page.getByRole("button", { name: "Dry", exact: true }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(
      page.getByRole("heading", {
        name: "Your skincare concerns",
        exact: true,
      }),
    ).toBeVisible();
    await page.reload();
    await page
      .getByRole("checkbox", { name: "Hydration", exact: true })
      .check();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page
      .getByRole("button", { name: "Save profile", exact: true })
      .click();
    await expect(
      page.getByRole("link", {
        name: "Continue to your workspace",
        exact: true,
      }),
    ).toBeVisible();
    await page.goto("/products");
    await page
      .getByRole("button", { name: "Add product", exact: true })
      .click();
    await page
      .getByLabel("Product name", { exact: true })
      .fill("Real evening cleanser");
    await page
      .getByLabel("Routine schedule", { exact: true })
      .selectOption("Evening");
    await page.route("**/api/v1/products", (route) =>
      route.request().method() === "PUT"
        ? route.fulfill({
            status: 503,
            json: { error: "Test service unavailable" },
          })
        : route.continue(),
    );
    await page
      .getByRole("button", { name: "Save product", exact: true })
      .click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      "Your entries are still here",
    );
    await expect(page.getByLabel("Product name", { exact: true })).toHaveValue(
      "Real evening cleanser",
    );
    await page.unroute("**/api/v1/products");
    await page
      .getByRole("button", { name: "Save product", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page
      .getByRole("button", { name: "Daily ritual", exact: true })
      .click();
    const ritual = page.locator(".studio-routine");
    await ritual.getByRole("button", { name: "Morning", exact: true }).click();
    await expect(
      ritual.getByText("Real evening cleanser", { exact: true }),
    ).toHaveCount(0);
    await ritual.getByRole("button", { name: "Evening", exact: true }).click();
    await ritual
      .getByRole("button")
      .filter({ hasText: "Real evening cleanser" })
      .click();
    await expect(
      ritual.getByRole("button").filter({ hasText: "Real evening cleanser" }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.goto("/daily-log");
    await page
      .getByRole("button", { name: "Previous journal month", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Next journal month", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Log one more glass", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Log one more glass", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Log one fewer glass", exact: true })
      .click();
    await page.getByRole("slider", { name: /Sleep/ }).fill("7.5");
    await page
      .getByRole("button", { name: "Calm: Low stress", exact: true })
      .click();
    await page
      .getByRole("button", { name: "What felt different?", exact: true })
      .click();
    await page
      .getByLabel("A note for yourself", { exact: true })
      .fill("An observation, not an analysis score.");
    await page
      .getByRole("button", { name: "Save daily check-in", exact: true })
      .click();
    await expect(
      page.getByText("Your check-in is saved to your private account.", {
        exact: true,
      }),
    ).toBeVisible();
    const login = await createClient(
      env.SUPABASE_URL!,
      env.SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    ).auth.signInWithPassword({ email, password });
    if (login.error) throw login.error;
    for (const [ago, water, sleep] of [
      [1, 3, 7],
      [35, 4, 6],
    ]) {
      const date = new Date();
      date.setDate(date.getDate() - ago);
      const result = await request.put("/api/v1/logs", {
        headers: {
          Authorization: `Bearer ${login.data.session!.access_token}`,
        },
        data: {
          date: date.toLocaleDateString("en-CA"),
          condition: "Balanced",
          water,
          sleep,
          stress: "Low",
          diet: "Balanced",
          notes: "Comparison fixture",
        },
      });
      expect(result.ok()).toBe(true);
    }
    await page.goto("/analytics");
    await expect(page.locator(".journal-svg")).toBeVisible();
    await page.getByRole("button", { name: "Sleep", exact: true }).click();
    await expect(
      page.getByRole("img", {
        name: /Sleep \(hours\), from 2 saved observations/,
      }),
    ).toBeVisible();
    await page
      .getByRole("slider", {
        name: "Explore journal observations",
        exact: true,
      })
      .fill("0");
    await expect(page.locator(".observation-inspector strong")).toContainText(
      "7",
    );
    const chart = page.locator(".journal-svg");
    if (test.info().project.name === "mobile")
      await chart.tap({ position: { x: 50, y: 80 } });
    else await chart.click({ position: { x: 50, y: 80 } });
    await expect(page.locator(".chart-tooltip")).toBeVisible();
    await page
      .getByRole("button", { name: "Choose dates", exact: true })
      .click();
    const today = new Date().toLocaleDateString("en-CA");
    await page.getByLabel("From date", { exact: true }).fill(today);
    await page.getByLabel("To date", { exact: true }).fill(today);
    await expect(page.locator(".insight-totals")).toContainText(
      "+0.5 hours vs previous 1 day",
    );
    await page
      .getByRole("link", { name: /not logged/ })
      .first()
      .click();
    await expect(
      page.getByLabel("Journal date", { exact: true }),
    ).not.toHaveValue(new Date().toISOString().slice(0, 10));
    await page.goto("/");
    await expect(page.locator(".habit-tile")).toHaveCount(3);
    await expect(page.locator(".hydration-tile strong")).toContainText("1");
    const chartRange = page.getByRole("group", {
      name: "Chart date range",
      exact: true,
    });
    await chartRange
      .getByRole("button", { name: "Daily", exact: true })
      .click();
    await expect(page.locator(".journal-svg")).toHaveAttribute(
      "aria-label",
      /from 1 saved observations/,
    );
    await chartRange
      .getByRole("button", { name: "Monthly", exact: true })
      .click();
    await expect(page.locator(".journal-svg")).toHaveAttribute(
      "aria-label",
      /from 2 saved observations/,
    );
    await chartRange
      .getByRole("button", { name: "Weekly", exact: true })
      .click();
    await expect(page.locator(".journal-svg")).toHaveAttribute(
      "aria-label",
      /from 2 saved observations/,
    );
    await page.goto("/goals");
    await page.getByRole("button", { name: "Set a goal", exact: true }).click();
    await page
      .getByLabel("What would you like to work on?", { exact: true })
      .fill("One thoughtful moment");
    await page.getByLabel("Target check-ins", { exact: true }).fill("1");
    await page.route("**/api/v1/goals", (route) =>
      route.request().method() === "PUT"
        ? route.fulfill({
            status: 503,
            json: { error: "Test service unavailable" },
          })
        : route.continue(),
    );
    await page
      .getByRole("button", { name: "Create goal", exact: true })
      .click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      "Your entries are still here",
    );
    await page.unroute("**/api/v1/goals");
    await page
      .getByRole("button", { name: "Create goal", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Log progress", exact: true })
      .click();
    await page.getByRole("button", { name: "Completed", exact: true }).click();
    await expect(page.locator(".goal-card")).toHaveCount(1);
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    await expect(page.locator(".goal-card")).toHaveCount(0);
    await page.goto("/recommendations");
    await expect(
      page.getByRole("heading", { name: "Your care guidance", exact: true }),
    ).toBeVisible();
    await expect(
      page.locator(".personal-guidance .rule-card").first(),
    ).toBeVisible();
    await page
      .getByText("Explore a four-week routine framework", { exact: true })
      .click();
    await expect(page.getByRole("button", { name: /Week 01/ })).toBeVisible();
    const violations: unknown[] = [];
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [390, 834, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const path of [
        "/",
        "/daily-log",
        "/analysis",
        "/products",
        "/analytics",
        "/goals",
        "/recommendations",
        "/profile",
        "/onboarding",
      ]) {
        await page.goto(path);
        await page.locator("main h1").waitFor();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 2,
          ),
          `${path} at ${width}`,
        ).toBe(true);
        await expect(page.locator("main h1")).toBeVisible();
        if (width === 1440) {
          const audit = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa"])
            .analyze();
          violations.push(...audit.violations.map((v) => ({ path, ...v })));
        }
      }
    }
    await page.goto("/");
    await expect(page.locator(".habit-insights")).toBeVisible();
    await page.screenshot({
      path: `/tmp/skinalyze-studio-account-${test.info().project.name}.png`,
      fullPage: true,
    });
    expect(violations).toEqual([]);
    expect((await request.get("/api/v1/health")).ok()).toBe(true);
  } finally {
    await admin.auth.admin.deleteUser(created.data.user.id);
  }
});
