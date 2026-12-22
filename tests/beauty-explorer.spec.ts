import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("bright facial explorer stays aligned, is keyboard/touch operable, and preserves onboarding", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.goto("/login");
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await page.goto("/onboarding");
  const explorer = page.locator(".journey-portrait .beauty-explorer");
  await expect(
    explorer.getByText(
      "Visual demonstration only. No skin measurements or diagnosis.",
      { exact: true },
    ),
  ).toBeVisible();
  await explorer
    .getByRole("button", { name: "Explore under-eye care", exact: true })
    .click();
  await expect(
    explorer.getByRole("heading", {
      name: "A gentle moment of care.",
      exact: true,
    }),
  ).toBeVisible();
  await explorer.getByRole("button", { name: "Texture", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(
    explorer.getByRole("heading", {
      name: "Texture is part of real skin.",
      exact: true,
    }),
  ).toBeVisible();
  await explorer
    .getByRole("button", {
      name: "Pause illustrative facial animation",
      exact: true,
    })
    .click();
  await expect(explorer).toHaveClass(/paused/);
  await expect(explorer.locator(".beauty-scan")).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  await explorer
    .getByRole("button", {
      name: "Play illustrative facial animation",
      exact: true,
    })
    .click();
  await expect(explorer).not.toHaveClass(/paused/);
  for (const width of [320, 390, 834, 1440]) {
    await page.setViewportSize({ width, height: 1050 });
    await explorer
      .locator("img")
      .evaluate((img) => (img as HTMLImageElement).decode());
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 2,
      ),
    ).toBe(true);
    const image = await explorer.locator("img").boundingBox(),
      overlay = await explorer.locator("svg.beauty-contours").boundingBox();
    expect(image!.width).toBeCloseTo(overlay!.width, 1);
    expect(image!.height).toBeCloseTo(overlay!.height, 1);
    expect(image!.x).toBeCloseTo(overlay!.x, 1);
    expect(image!.y).toBeCloseTo(overlay!.y, 1);
    expect(image!.width / image!.height).toBeCloseTo(0.8, 2);
    expect(
      await page
        .locator(".journey-portrait")
        .evaluate((el) => getComputedStyle(el, "::after").display),
    ).toBe("none");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(explorer.locator(".beauty-scan")).toHaveCSS("display", "none");
  await expect(explorer.locator(".beauty-brackets")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.getByRole("button", { name: "Dry", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(explorer).toHaveAttribute("data-stage", "1");
  await page.getByRole("checkbox", { name: "Hydration", exact: true }).check();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(explorer).toHaveAttribute("data-stage", "2");
  await page.getByRole("button", { name: "Save profile", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Continue to your workspace", exact: true }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const accessibility = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
  await page.screenshot({
    path: `/tmp/skinalyze-bright-onboarding-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page.goto("/profile");
  await page
    .getByRole("button", { name: /Take skin assessment|Continue assessment/ })
    .click();
  await page
    .getByText("Explore the illustrative face guide", { exact: true })
    .click();
  await expect(
    page.getByRole("dialog").locator(".beauty-explorer"),
  ).toBeVisible();
  await page
    .getByRole("dialog")
    .locator(".beauty-explorer")
    .getByRole("button", { name: "Comfort", exact: true })
    .click();
  await expect(
    page
      .getByRole("dialog")
      .getByRole("heading", { name: "How does your skin feel?", exact: true }),
  ).toBeVisible();
});
