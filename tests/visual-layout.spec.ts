import { test, expect } from "@playwright/test";
test("unique subject-safe imagery and content-sized card rows at mobile tablet and desktop", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/login");
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Saad." }),
  ).toBeVisible();
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [
      "/",
      "/analysis",
      "/daily-log",
      "/products",
      "/analytics",
      "/goals",
      "/recommendations",
      "/profile",
    ]) {
      await page.goto(route);
      await page.locator("main h1").waitFor();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${route} at ${width}`,
      ).toBeTruthy();
      for (const img of await page.locator("main img:visible").all()) {
        await img.scrollIntoViewIfNeeded();
        await expect(img).toBeVisible();
        await expect
          .poll(() =>
            img.evaluate(
              (e) =>
                (e as HTMLImageElement).complete &&
                (e as HTMLImageElement).naturalWidth > 0,
            ),
          )
          .toBeTruthy();
      }
      if (route === "/daily-log") {
        const calendar = page.locator(".journal-calendar");
        expect((await calendar.boundingBox())!.width).toBeGreaterThan(240);
        expect(
          (await calendar.locator("h2").boundingBox())!.height,
        ).toBeLessThan(40);
      }
      if (route === "/recommendations") {
        const images = await page
          .locator(".care-product-image img,.advice-art img")
          .evaluateAll((es) => es.map((e) => (e as HTMLImageElement).src));
        expect(new Set(images).size).toBe(6);
        const styles = await page
          .locator(".care-product-image img,.advice-art img")
          .evaluateAll((es) =>
            es.map((e) => ({
              fit: getComputedStyle(e).objectFit,
              transform: getComputedStyle(e).transform,
            })),
          );
        expect(
          styles.every((s) => s.fit === "contain" && s.transform === "none"),
        ).toBeTruthy();
        for (const selector of [".care-product", ".advice-card"]) {
          const rects = await page.locator(selector).evaluateAll((es) =>
            es.map((e) => {
              const r = e.getBoundingClientRect();
              const b = e.querySelector("button")!.getBoundingClientRect();
              return { top: r.top, height: r.height, buttonBottom: b.bottom };
            }),
          );
          for (const r of rects) {
            // Cards follow their content rather than stretching to a neighbour.
            expect(r.height).toBeGreaterThan(100);
            expect(r.buttonBottom).toBeLessThanOrEqual(r.top + r.height);
          }
        }
      }
      if (route === "/" || route === "/analysis") {
        for (const face of await page.locator(".face-canvas").all()) {
          const r = await face.boundingBox();
          expect(r!.width / r!.height).toBeCloseTo(0.8, 1);
        }
      }
    }
  }
});
