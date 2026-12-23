import { seedUnusedGuestWorkspace } from "./fixtures/guest-workspace";
import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await seedUnusedGuestWorkspace(page);
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Saad." }),
  ).toBeVisible();
});
test("all pages load, persist the session, and fit the screen without API calls", async ({
  page,
}) => {
  const errors: string[] = [];
  const api: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (r.url().includes("/api/")) api.push(r.url());
  });
  for (const path of [
    "/",
    "/analysis",
    "/daily-log",
    "/products",
    "/analytics",
    "/goals",
    "/recommendations",
    "/profile",
  ]) {
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Profile & settings" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
  expect(api).toEqual([]);
});
test("routine, journal, and goals persist", async ({ page }) => {
  await page
    .locator(".routine-panel")
    .getByRole("button", { name: "Morning", exact: true })
    .click();
  await page.locator(".routine-panel .routine-step").first().click();
  await expect(
    page.locator(".routine-panel .routine-step").first(),
  ).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await page
    .locator(".routine-panel")
    .getByRole("button", { name: "Morning", exact: true })
    .click();
  await expect(
    page.locator(".routine-panel .routine-step").first(),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/daily-log");
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await page.getByLabel("A note for yourself").fill("A gentle routine today");
  await page.getByRole("button", { name: "Save daily check-in" }).click();
  await expect(page.getByRole("status")).toContainText("saved");
  await page.reload();
  await expect(page.getByLabel("A note for yourself")).toHaveValue(
    "A gentle routine today",
  );
  await page.goto("/analytics");
  await expect(
    page.locator(".analytics-stats .large-number [aria-hidden=true]").first(),
  ).toHaveText("92");
  const activity = page.getByRole("group", { name: "Activity period" });
  await expect(
    page.getByRole("progressbar", { name: "Days with routine activity" }),
  ).toHaveAttribute("aria-valuenow", "1");
  await activity.getByRole("button", { name: "30 days" }).click();
  await page.reload();
  await expect(
    activity.getByRole("button", { name: "30 days" }),
  ).toHaveAttribute("aria-pressed", "true");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export journal" }).click();
  expect((await download).suggestedFilename()).toBe("SkinAlyze-journal.csv");
  await page.goto("/goals");
  await page.getByRole("button", { name: "Set a goal" }).click();
  await page
    .getByLabel("What would you like to work on?")
    .fill("Test sunscreen habit");
  await page.getByLabel("Target check-ins").fill("1");
  await page.getByRole("button", { name: "Create goal" }).click();
  const goal = page
    .locator(".goal-card")
    .filter({ hasText: "Test sunscreen habit" });
  await goal.getByRole("button", { name: "Log progress" }).click();
  await expect(goal).toContainText("Completed");
  await goal.getByRole("button", { name: "Undo" }).click();
  await expect(goal).toContainText("In progress");
});
test("product create, edit, filter, pause, delete and modal keyboard behavior", async ({
  page,
}) => {
  await page.goto("/products");
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  await page
    .getByLabel("Product name", { exact: true })
    .fill("Gentle test cleanser");
  await page.getByLabel("Brand", { exact: true }).fill("Test Brand");
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await page
    .getByRole("button", { name: "Edit Gentle test cleanser", exact: true })
    .click();
  await page
    .getByLabel("Product name", { exact: true })
    .fill("Updated test cleanser");
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Search products" })
    .fill("Updated test");
  const card = page
    .locator(".product-card")
    .filter({ hasText: "Updated test cleanser" });
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Pause product" }).click();
  await expect(card).toContainText("On the shelf");
  await card
    .getByRole("button", { name: "Delete Updated test cleanser" })
    .click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await card
    .getByRole("button", { name: "Delete Updated test cleanser" })
    .click();
  await page
    .getByRole("button", { name: "Remove product", exact: true })
    .click();
  await expect(page.getByText("Try another search or category.")).toBeVisible();
});
test("upload validation, simulated analysis, report and history", async ({
  page,
}) => {
  await page.goto("/analysis");
  // The guest explorer now starts with an explicitly labelled sample selected.
  await expect(
    page.getByRole("heading", { name: "Sample profile selected", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Run simulated analysis" }),
  ).toBeEnabled();
  await page.getByLabel("Upload skin photo").setInputFiles({
    name: "bad.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("bad"),
  });
  await expect(page.getByRole("alert")).toContainText("JPG");
  const photo = {
    name: "photo.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aM1sAAAAASUVORK5CYII=",
      "base64",
    ),
  };
  const upload = page.getByLabel("Upload skin photo");
  await upload.setInputFiles(photo);
  await expect(page.locator(".photo-preview")).toBeVisible();
  const preview = page.locator(".photo-preview");
  const firstPhoto = await preview.getAttribute("src");
  await upload.setInputFiles({ ...photo, name: "replacement.png" });
  await expect(preview).not.toHaveAttribute("src", firstPhoto!);
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(preview).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Run simulated analysis" }),
  ).toBeDisabled();
  await upload.setInputFiles(photo);
  await expect(preview).toBeVisible();
  await page.getByRole("button", { name: "Run simulated analysis" }).click();
  await expect(
    page.getByText("SIMULATED RESULTS", { exact: true }),
  ).toBeVisible({ timeout: 10000 });
  await expect(
    page.getByText("Your photo is not evaluated.", { exact: false }),
  ).toBeVisible();
  const redness = page
    .locator(".analysis-result .skin-metric")
    .filter({ hasText: "Redness" });
  await redness.locator("summary").click();
  await expect(
    redness.getByText(/appear differently across skin tones/),
  ).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download sample report" }).click();
  expect((await download).suggestedFilename()).toBe(
    "SkinAlyze-demo-report.txt",
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Your analysis history" }),
  ).toBeVisible();
  await expect(page.locator(".photo-preview")).not.toBeVisible();
});
test("profile, recommendations and mobile navigation", async ({
  page,
  isMobile,
}) => {
  if (isMobile) {
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page.getByRole("link", { name: "Settings & profile" }).click();
  } else await page.goto("/profile");
  await page.getByLabel("Your name", { exact: true }).fill("Jordan");
  await page
    .getByRole("combobox", { name: "Skin type", exact: true })
    .selectOption("Dry");
  await page.getByRole("button", { name: "Save profile" }).click();
  await page.goto("/recommendations");
  await expect(
    page.getByText("An illustrative routine inspired by your dry profile."),
  ).toBeVisible();
  await page.getByRole("button", { name: /Week 02/ }).click();
  await expect(
    page.getByRole("heading", { name: "Find your rhythm" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save for later" }).first().click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Saved to your edit" }),
  ).toBeVisible();
  await page.goto("/profile");
  await page.getByRole("button", { name: "Leave workspace" }).click();
  await expect(
    page.getByRole("button", { name: "Explore preview", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Jordan." }),
  ).toBeVisible();
});

test("empty states, reset, duplicate dates, invalid photos, and scripted guide", async ({
  page,
}) => {
  await page.goto("/analysis");
  await page.getByLabel("Upload skin photo").setInputFiles({
    name: "large.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(9 * 1024 * 1024),
  });
  await expect(page.getByRole("alert")).toContainText("too large");
  await page.getByLabel("Upload skin photo").setInputFiles({
    name: "invalid.png",
    mimeType: "image/png",
    buffer: Buffer.from("not an image"),
  });
  await expect(page.getByRole("alert")).toContainText("could not be opened");
  await page.getByRole("button", { name: "Use sample profile" }).click();
  await page.getByRole("button", { name: "Run simulated analysis" }).click();
  await expect(
    page.getByText("SIMULATED RESULTS", { exact: true }),
  ).toBeVisible({ timeout: 10000 });
  await page.goto("/recommendations");
  await page.getByLabel("Your skincare question").fill("What about SPF?");
  await page.getByRole("button", { name: "Get a skincare tip" }).click();
  await expect(page.getByRole("status")).toContainText("broad spectrum");
  await page.goto("/daily-log");
  await page.getByRole("button", { name: "Save daily check-in" }).click();
  await page.getByRole("button", { name: "Save daily check-in" }).click();
  expect(await page.locator(".recent-checkin-row").count()).toBe(1);
  await page.goto("/profile");
  await page.getByRole("button", { name: "Reset Preview" }).click();
  await page.getByRole("button", { name: "Keep my data" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByRole("button", { name: "Reset Preview" }).click();
  await page
    .getByRole("button", { name: "Restore sample preview", exact: true })
    .click();
  await page.goto("/daily-log");
  await expect(
    page
      .getByRole("region", { name: "Recent check-ins", exact: true })
      .getByRole("button"),
  ).toHaveCount(7);
  await page.goto("/does-not-exist");
  await expect(
    page.getByRole("heading", { name: "A little off the path." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to overview" }).click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Saad." }),
  ).toBeVisible();
});
