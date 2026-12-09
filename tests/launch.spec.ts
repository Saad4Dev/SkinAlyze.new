import { test, expect } from "@playwright/test";
test("public sharing metadata is available without JavaScript", async ({
  request,
}) => {
  const response = await request.get("/");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  for (const marker of [
    'property="og:image"',
    "https://skinalyzenew.vercel.app/social-share.jpg",
    'name="twitter:card"',
    'rel="canonical"',
    "application/ld+json",
  ])
    expect(html).toContain(marker);
  const image = await request.get("/social-share.jpg");
  expect(image.ok()).toBeTruthy();
  expect(image.headers()["content-type"]).toContain("image/jpeg");
  expect((await image.body()).length).toBeGreaterThan(10000);
  const map = await request.get("/sitemap.xml");
  expect(await map.text()).toContain("https://skinalyzenew.vercel.app/");
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
});
test("direct links return to the requested demo page and refresh works", async ({
  page,
}) => {
  await page.goto("/analysis");
  await expect(
    page.getByRole("button", { name: "Explore preview", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await expect(page).toHaveURL(/\/analysis$/);
  await expect(
    page.getByRole("heading", { name: "A closer look. A kinder routine." }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Use sample profile" }),
  ).toBeVisible();
  await expect(page.locator("meta[name=description]")).toHaveAttribute(
    "content",
    /photos stay on your device/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://skinalyzenew.vercel.app/analysis",
  );
});
test("keyboard navigation and dialogs remain usable on narrow screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/login");
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Saad." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toHaveAttribute("aria-expanded", "false");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeFocused();
  await page.goto("/products");
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect
    .poll(() =>
      page
        .getByRole("dialog")
        .evaluate((e) => e.contains(document.activeElement)),
    )
    .toBeTruthy();
  await page.getByRole("button", { name: "Save product", exact: true }).focus();
  await page.keyboard.press("Tab");
  // Native dialog tab order may include the dialog itself; focus must stay modal.
  await expect
    .poll(() =>
      page
        .getByRole("dialog")
        .evaluate((e) => e.contains(document.activeElement)),
    )
    .toBeTruthy();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(
    page.getByRole("button", { name: "Add product", exact: true }),
  ).toBeFocused();
});
test("damaged local storage recovers and blocked storage stays usable", async ({
  browser,
  baseURL,
}) => {
  for (const damaged of [
    "{invalid json",
    JSON.stringify({ state: { logs: null }, version: 1 }),
  ]) {
    const context = await browser.newContext();
    await context.addInitScript(
      (value) => localStorage.setItem("skinalyze-demo-v1", value),
      damaged,
    );
    const page = await context.newPage();
    await page.goto(baseURL + "/login");
    await page
      .getByRole("button", { name: "Explore preview", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Good to see you, Saad." }),
    ).toBeVisible();
    await context.close();
  }
  const context = await browser.newContext();
  await context.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException("Storage disabled", "SecurityError");
    };
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage disabled", "SecurityError");
    };
  });
  const page = await context.newPage();
  await page.goto(baseURL + "/login");
  await page
    .getByRole("button", { name: "Explore preview", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Saad." }),
  ).toBeVisible();
  await context.close();
});

test("legacy default profile migrates without losing saved preferences", async ({
  page,
}) => {
  await page.goto("/login");
  await page.evaluate(() => {
    localStorage.setItem(
      "skinalyze-demo-v1",
      JSON.stringify({
        version: 1,
        state: {
          name: "Alex",
          skinType: "Dry",
          preferences: { "analytics-period": 7 },
        },
      }),
    );
    localStorage.setItem(
      "auth-storage",
      JSON.stringify({
        version: 0,
        state: {
          user: { id: 1, name: "Alex", email: "" },
          token: "local-demo",
          isAuthenticated: true,
        },
      }),
    );
  });
  await page.goto("/profile");
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue(
    "Saad Shaikh",
  );
  await expect(page.locator(".passport-monogram")).toHaveText("SS");
  await expect(
    page.getByRole("combobox", { name: "Skin type", exact: true }),
  ).toHaveValue("Dry");
  await page.goto("/analytics");
  await expect(page.getByLabel("Analytics period")).toHaveValue("7");
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Good to see you, Saad." }),
  ).toBeVisible();

  await page
    .locator(".score-card")
    .getByRole("link", { name: "See your insights" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Your story, a little clearer." }),
  ).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.scrollingElement?.scrollTop))
    .toBe(0);
});

test("public feature preview explores metrics and opens the workspace", async ({
  page,
}) => {
  await page.goto("/login");
  const preview = page.getByRole("group", { name: "Sample skin metric" });
  await preview.getByRole("button", { name: "Pigmentation" }).click();
  await expect(
    preview.getByRole("button", { name: "Pigmentation" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByText("Pigmentation · 87/100 sample score"),
  ).toBeVisible();
  await page
    .getByText("Where are my photos and entries stored?", { exact: true })
    .click();
  await expect(
    page.getByText("Photos stay on your device and are cleared", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open preview workspace" }).click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Saad." }),
  ).toBeVisible();
});
