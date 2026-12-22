import { test, expect } from "@playwright/test";

test("recent check-ins have inset rows, a selected state and responsive placement", async ({
  page,
}) => {
  await page.goto("/login");
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await expect(page.locator(".overview-workspace")).toBeVisible();
  const dates = await page.evaluate(() => {
    const dates = Array.from({ length: 7 }, (_, n) => {
      const d = new Date();
      d.setDate(d.getDate() - n);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    });
    const saved = JSON.parse(
      localStorage.getItem("skinalyze-demo-v1") || '{"state":{},"version":2}',
    );
    saved.state.logs = dates.map((date, n) => ({
      date,
      condition: n % 2 ? "Sensitive" : "Balanced",
      water: 6,
      sleep: 7,
      stress: "Low",
      diet: "Balanced",
      notes: `Entry ${n}`,
    }));
    localStorage.setItem("skinalyze-demo-v1", JSON.stringify(saved));
    return dates;
  });
  for (const width of [1220, 834, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/daily-log");
    const panel = page.getByRole("region", {
      name: "Recent check-ins",
      exact: true,
    });
    await expect(panel).toBeVisible();
    await expect(panel.locator("button")).toHaveCount(7);
    const rect = await panel.boundingBox();
    for (const row of await panel.locator("button").all()) {
      const r = (await row.boundingBox())!;
      expect(r.x - rect!.x).toBeGreaterThanOrEqual(15);
      expect(rect!.x + rect!.width - r.x - r.width).toBeGreaterThanOrEqual(15);
      expect(Math.round(r.height)).toBeGreaterThanOrEqual(44);
    }
    const selected = panel.getByRole("button", {
      name: `${dates[2]} Balanced`,
      exact: true,
    });
    await selected.click();
    await expect(selected).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByLabel("Journal date", { exact: true })).toHaveValue(
      dates[2],
    );
    await expect(page.getByLabel("A note for yourself")).toHaveValue("Entry 2");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    await panel.screenshot({
      path: `/tmp/skinalyze-recent-checkins-${width}.png`,
    });
  }
});
