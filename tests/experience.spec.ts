import { seedUnusedGuestWorkspace } from "./fixtures/guest-workspace";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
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
test("face map, staged scan cancellation, and result animation", async ({
  page,
}) => {
  await page.goto("/analysis");
  const map = page.locator(".face-map-section");
  const zones = map.getByRole("group", { name: "Face map zones" });
  await zones.getByRole("button", { name: /Balance/ }).click();
  await expect(
    map.getByRole("button", { name: "Explore balance marker" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    map.getByText(/Compare how your forehead, nose and cheeks/),
  ).toBeVisible();
  await map.getByRole("button", { name: "Explore texture marker" }).click();
  await expect(
    map.getByRole("heading", { name: "Embrace your natural texture" }),
  ).toBeVisible();
  await expect(
    map.getByRole("button", { name: "Explore texture marker" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(zones.getByRole("button", { name: /Texture/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await map.getByRole("button", { name: "Explore balance marker" }).focus();
  await page.keyboard.press("Enter");
  await expect(
    map.getByRole("heading", { name: "Keep your ritual gentle" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Use sample profile" }).click();
  await page.getByRole("button", { name: "Run simulated analysis" }).click();
  await expect(
    page.getByRole("progressbar", { name: "Simulated scan progress" }),
  ).toBeVisible();
  await expect
    .poll(async () =>
      Number(
        await page
          .getByRole("progressbar", { name: "Simulated scan progress" })
          .getAttribute("value"),
      ),
    )
    .toBeGreaterThan(3);
  await page.getByRole("button", { name: "Cancel simulated scan" }).click();
  await expect(
    page.getByRole("button", { name: "Run simulated analysis" }),
  ).toBeEnabled();
  await expect(
    page.getByRole("heading", { name: "Your analysis history" }),
  ).not.toBeVisible();
  await page.getByRole("button", { name: "Run simulated analysis" }).click();
  await expect(
    page.getByRole("heading", { name: "Finishing your report" }),
  ).toBeVisible();
  await expect(
    page.getByText("SIMULATED RESULTS", { exact: true }),
  ).toBeVisible({ timeout: 10000 });
  await expect(
    page.getByRole("heading", { name: "Your analysis history" }),
  ).toBeVisible();
});
test("assessment resumes its draft and saves a profile without registration", async ({
  page,
}) => {
  await page.goto("/profile");
  await page.getByRole("button", { name: "Take skin assessment" }).click();
  await page
    .getByRole("button", { name: "Dry Often tight or in need of comfort" })
    .click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Sensitivity", exact: true }).click();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Continue assessment" }).click();
  await expect(
    page.getByRole("heading", { name: "What would you like to focus on?" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sensitivity", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(
    page.getByRole("heading", {
      name: "Dry skin. A routine that feels like you.",
    }),
  ).toBeVisible();
  await expect(page.locator(".assessment-stage, .tour-stage")).toHaveCSS(
    "opacity",
    "1",
  );
  const a = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(a.violations).toEqual([]);
  await page.getByRole("button", { name: "See my care edit" }).click();
  await expect(
    page.getByText("An illustrative routine inspired by your dry profile."),
  ).toBeVisible();
  await page.goto("/profile");
  await expect(
    page.getByRole("combobox", { name: "Skin type", exact: true }),
  ).toHaveValue("Dry");
  await expect(
    page.getByRole("checkbox", { name: "Sensitivity", exact: true }),
  ).toBeChecked();
});
test("chart exploration, expandable insights, and recommendation shelf", async ({
  page,
}) => {
  // Chart exploration needs two known observations, not implicit demo history.
  await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("skinalyze-demo-v1")!);
    stored.state.logs = [
      {
        date: "2026-01-02",
        condition: "Clear",
        water: 7,
        sleep: 8,
        stress: "Low",
        diet: "Balanced",
        notes: "",
      },
      {
        date: "2026-01-01",
        condition: "Balanced",
        water: 6,
        sleep: 7,
        stress: "Low",
        diet: "Balanced",
        notes: "",
      },
    ];
    localStorage.setItem("skinalyze-demo-v1", JSON.stringify(stored));
  });
  await page.reload();
  await page.goto("/analytics");
  await expect(page.locator(".topbar .demo-pill")).toHaveCount(0);
  const previousMarker = await page
    .locator(".trend-cursor")
    .getAttribute("style");
  await page
    .getByRole("slider", { name: "Explore chart data points" })
    .fill("0");
  await expect(page.locator(".chart-inspector")).toContainText("2026-01-01");
  await expect(page.locator(".chart-inspector")).toContainText("80/100");
  expect(await page.locator(".trend-cursor").getAttribute("style")).not.toBe(
    previousMarker,
  );
  await expect(page.locator(".trend-area")).toHaveCSS(
    "animation-name",
    "trendAreaReveal",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".trend-area")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".trend-cursor")).toHaveCSS(
    "transition-duration",
    "0s",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page
    .getByText("What does my skin score mean?", { exact: false })
    .click();
  await expect(
    page.getByText("The chart uses illustrative values", { exact: false }),
  ).toBeVisible();
  await page.goto("/recommendations");
  await page
    .getByRole("group", { name: "Filter care essentials" })
    .getByRole("button", { name: "Hydration", exact: true })
    .click();
  await expect(page.locator(".care-product")).toHaveCount(1);
  await page.getByText("Why this essential?", { exact: false }).click();
  await expect(
    page.getByText("A fragrance-free cream concept", { exact: false }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Add to my shelf", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "On your shelf" }),
  ).toBeDisabled();
  await page.goto("/products");
  await expect(
    page.getByRole("heading", { name: "Barrier comfort cream" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Edit Barrier comfort cream" })
    .click();
  await page
    .getByLabel("Your notes", { exact: true })
    .fill("Test texture preference");
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  const product = page
    .locator(".product-card")
    .filter({ hasText: "Barrier comfort cream" });
  await product.getByText("Details & usage", { exact: false }).click();
  await expect(product).toContainText("Test texture preference");
});
test("guided tour navigates real workflows and closes cleanly", async ({
  page,
  isMobile,
}) => {
  if (isMobile)
    await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("button", { name: /Guided tour/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "A calmer home for your skincare" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next stop" }).click();
  await expect(page).toHaveURL(/daily-log$/);
  await expect(
    page.getByRole("heading", { name: "Make room for a one-minute check-in" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next stop" }).click();
  await expect(page).toHaveURL(/products$/);
  await page.getByRole("button", { name: "Next stop" }).click();
  await expect(page).toHaveURL(/analysis$/);
  await expect(page.locator(".assessment-stage, .tour-stage")).toHaveCSS(
    "opacity",
    "1",
  );
  const a = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(a.violations).toEqual([]);
  await page.getByRole("button", { name: "Try the skin explorer" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Use sample profile" }),
  ).toBeVisible();
});
test("ritual completion and reduced-motion visuals remain usable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page
    .locator(".routine-panel")
    .getByRole("button", { name: "Morning", exact: true })
    .click();
  const steps = page.locator(".routine-panel .routine-step");
  await expect(steps).toHaveCount(4);
  for (const step of await steps.all()) await step.click();
  await expect(page.getByRole("status")).toContainText("Ritual complete");
  await expect(
    page.getByRole("progressbar", { name: "Morning routine completion" }),
  ).toHaveAttribute("value", "4");
  await page.reload();
  await page
    .locator(".routine-panel")
    .getByRole("button", { name: "Morning", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("complete");
  expect(
    await page
      .locator(".beauty-scan")
      .evaluate((e) => getComputedStyle(e).animationName),
  ).toBe("none");
  await page
    .locator(".routine-panel")
    .getByRole("button", { name: "Evening", exact: true })
    .click();
  await expect(
    page.getByRole("progressbar", { name: "Evening routine completion" }),
  ).toHaveAttribute("value", "0");
});

test("existing saved activity is preserved and new preferences survive refresh", async ({
  page,
}) => {
  await page.locator(".routine-panel .routine-step").first().click();
  await page.evaluate(() => {
    const raw = localStorage.getItem("skinalyze-demo-v1")!;
    const saved = JSON.parse(raw);
    delete saved.state.preferences;
    delete saved.state.assessmentDraft;
    saved.state.name = "Taylor";
    saved.version = 1;
    localStorage.setItem("skinalyze-demo-v1", JSON.stringify(saved));
  });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Taylor." }),
  ).toBeVisible();
  await page.goto("/recommendations");
  await page.getByRole("button", { name: /Week 02/ }).click();
  await page
    .getByRole("group", { name: "Routine time of day" })
    .getByRole("button", { name: "Evening", exact: true })
    .click();
  await page
    .getByRole("group", { name: "Filter care essentials" })
    .getByRole("button", { name: "Hydration", exact: true })
    .click();
  await page.reload();
  await expect(page.getByRole("button", { name: /Week 02/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(
    page
      .getByRole("group", { name: "Routine time of day" })
      .getByRole("button", { name: "Evening", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".care-product")).toHaveCount(1);
  await page.goto("/profile");
  await page.getByRole("button", { name: "Reset Preview" }).click();
  await page
    .getByRole("button", { name: "Restore sample preview", exact: true })
    .click();
  await page.goto("/recommendations");
  await expect(page.getByRole("button", { name: /Week 03/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(
    page
      .getByRole("group", { name: "Filter care essentials" })
      .getByRole("button", { name: "All", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});
