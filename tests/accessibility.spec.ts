import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("all main pages pass automated WCAG A/AA checks", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/login");
  let result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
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
    await page.locator("main h1").waitFor();
    result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(result.violations, `Accessibility violations at ${path}`).toEqual(
      [],
    );
  }
});
