import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("all main pages pass automated WCAG A/AA checks", async ({ page }) => {
  const violations: unknown[] = [];
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/login");
  let result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  violations.push(...result.violations.map((v) => ({ path: "/login", ...v })));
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
    violations.push(...result.violations.map((v) => ({ path, ...v })));
  }
  expect(violations).toEqual([]);
});
