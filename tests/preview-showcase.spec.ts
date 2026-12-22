import { test, expect } from "@playwright/test";

async function enter(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Saad." }),
  ).toBeVisible();
}
async function stored(page: import("@playwright/test").Page) {
  return page.evaluate(
    () => JSON.parse(localStorage.getItem("skinalyze-demo-v1")!).state,
  );
}

test("first visitor gets an interconnected, editable sample workspace on every page", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await enter(page);
  await expect(
    page.getByText("Guest preview · Sample data", { exact: false }),
  ).toBeVisible();
  await expect(page.locator(".habit-sparkline circle")).toHaveCount(14);
  // Persist a preference, then inspect the same records the UI renders.
  await page.getByRole("button", { name: /Notifications,/ }).click();
  await page
    .getByRole("button", { name: "Mark all as read", exact: true })
    .click();
  await page.getByRole("button", { name: "Close dialog" }).click();
  const sample = await stored(page);
  expect(sample.logs).toHaveLength(60);
  expect(sample.products).toHaveLength(7);
  expect(new Set(sample.logs.map((l: { date: string }) => l.date)).size).toBe(
    60,
  );
  expect(
    new Set(sample.logs.map((l: { mood: string }) => l.mood)).size,
  ).toBeGreaterThan(1);
  expect(sample.logs[0].date).toBe(
    await page.evaluate(() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }),
  );
  const expectedSleep = (
    sample.logs
      .slice(0, 7)
      .reduce((n: number, l: { sleep: number }) => n + l.sleep, 0) / 7
  ).toFixed(1);
  await expect(page.locator(".rest-tile")).toContainText(expectedSleep);
  expect(
    sample.goals.some(
      (g: { current: number; target: number }) => g.current >= g.target,
    ),
  ).toBe(true);
  expect(
    sample.goals.some(
      (g: { current: number; target: number }) =>
        g.current > 0 && g.current < g.target,
    ),
  ).toBe(true);

  await page.goto("/daily-log");
  await page.getByLabel("Mood", { exact: true }).selectOption("Energetic");
  await page.getByRole("button", { name: "Log one more glass" }).click();
  await page.getByRole("button", { name: "Save daily check-in" }).click();
  await expect(page.getByRole("status")).toContainText("saved on this device");
  await page.reload();
  await expect(page.getByLabel("Mood", { exact: true })).toHaveValue(
    "Energetic",
  );
  expect((await stored(page)).logs).toHaveLength(60);
  expect((await stored(page)).logs[0].water).toBe(sample.logs[0].water + 1);

  await page.goto("/products");
  await expect(page.locator(".product-card")).toHaveCount(7);
  await page.locator(".product-card").first().locator("summary").click();
  await expect(page.locator(".product-card").first()).toContainText(
    "Sample usage history:",
  );
  await expect(
    page.locator(".product-card").first().locator("img"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Daily ritual", exact: true }).click();
  await page
    .locator(".studio-routine")
    .getByRole("button", { name: "Morning", exact: true })
    .click();
  await expect(page.locator(".routine-step[aria-pressed=true]")).toHaveCount(2);
  const task = page.locator(".routine-step[aria-pressed=false]").first();
  await task.click();
  await expect(page.locator(".routine-step[aria-pressed=true]")).toHaveCount(3);

  await page.goto("/analytics");
  await expect(page.locator(".analytics-stats")).toContainText("60");
  await expect(page.locator(".trend-data-point")).toHaveCount(14);
  await page.getByLabel("Explore chart data points").fill("0");
  await expect(page.locator(".chart-point-label")).toContainText("Journal");
  await expect(page.locator(".chart-point-label")).not.toContainText(
    "baseline",
  );
  await page.goto("/goals");
  await expect(page.locator(".goals-summary")).toContainText("completed");
  await page.goto("/analysis");
  await expect(
    page.getByText("Interactive Preview · Skin analysis is simulated."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Run simulated analysis" }),
  ).toBeEnabled();
  await expect(
    page.getByText("Self-reported sample check-in").first(),
  ).toBeVisible();
  await page.goto("/recommendations");
  await expect(
    page.getByRole("heading", { name: "A little direction for Saad" }),
  ).toBeVisible();
  await expect(page.locator(".personal-guidance")).toContainText("7 of 7 days");
  await page.goto("/profile");
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue(
    "Saad Shaikh",
  );
  await page.screenshot({
    path: `/tmp/skinalyze-profile-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page.goto("/");
  await page.screenshot({
    path: `/tmp/skinalyze-overview-${test.info().project.name}.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
});

test("reset restores fresh sample data, while refresh and old visitor data are never overwritten", async ({
  page,
}) => {
  await enter(page);
  await page.goto("/profile");
  await page.getByLabel("Your name", { exact: true }).fill("Visitor Changes");
  await page.getByRole("button", { name: "Save profile", exact: true }).click();
  await page.reload();
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue(
    "Visitor Changes",
  );
  // A previously persisted workspace, including intentionally empty lists, is authoritative.
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem("skinalyze-demo-v1")!);
    saved.state.logs = [];
    saved.state.products = [];
    localStorage.setItem("skinalyze-demo-v1", JSON.stringify(saved));
  });
  await page.reload();
  expect((await stored(page)).logs).toHaveLength(0);
  expect((await stored(page)).products).toHaveLength(0);
  await page
    .getByRole("button", { name: "Reset Preview", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Restore sample preview", exact: true })
    .click();
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue(
    "Saad Shaikh",
  );
  expect((await stored(page)).logs).toHaveLength(60);
  expect((await stored(page)).products).toHaveLength(7);
  await page.reload();
  expect((await stored(page)).logs).toHaveLength(60);
});

test("journal, product and goal CRUD update the preview and survive reload", async ({
  page,
}) => {
  await enter(page);
  await page.goto("/daily-log");
  const initial = await page
    .getByLabel("Journal date", { exact: true })
    .inputValue();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete this check-in" }).click();
  await expect(
    page.getByRole("button", { name: "Delete this check-in" }),
  ).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Delete this check-in" }),
  ).toHaveCount(0);
  await page.getByLabel("A note for yourself").fill("A new preview entry");
  await page.getByRole("button", { name: "Save daily check-in" }).click();
  await expect(page.getByRole("status")).toContainText("saved");
  expect(
    (await stored(page)).logs.find((l: { date: string }) => l.date === initial)
      .notes,
  ).toBe("A new preview entry");

  await page.goto("/products");
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  await page
    .getByLabel("Product name", { exact: true })
    .fill("Visitor test cream");
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await expect(page.locator(".product-card")).toHaveCount(8);
  await page
    .getByRole("button", { name: "Edit Visitor test cream", exact: true })
    .click();
  await page
    .getByLabel("Product name", { exact: true })
    .fill("Visitor edited cream");
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Visitor edited cream" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Delete Visitor edited cream", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Remove|Delete/ })
    .click();
  await expect(page.locator(".product-card")).toHaveCount(7);

  await page.goto("/goals");
  await page.getByRole("button", { name: "Set a goal", exact: true }).click();
  await page
    .getByLabel("What would you like to work on?", { exact: true })
    .fill("Visitor custom goal");
  await page.getByRole("button", { name: "Create goal", exact: true }).click();
  const goal = page
    .locator(".goal-card")
    .filter({ hasText: "Visitor custom goal" });
  await goal.getByRole("button", { name: "Log progress", exact: true }).click();
  await page.reload();
  await expect(goal.locator("progress")).toHaveAttribute("value", "1");
  await goal.getByRole("button", { name: "Edit goal", exact: true }).click();
  await page
    .getByLabel("What would you like to work on?", { exact: true })
    .fill("Visitor edited goal");
  await page.getByRole("button", { name: "Save goal", exact: true }).click();
  await page
    .getByRole("button", { name: "Delete Visitor edited goal", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Delete|Remove/ })
    .click();
  await expect(page.locator(".goal-card")).toHaveCount(4);
});
