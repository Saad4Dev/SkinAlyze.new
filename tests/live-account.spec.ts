import { test, expect } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
const e = { ...loadEnv("development", process.cwd(), ""), ...process.env };
test.skip(
  e.RUN_LIVE_TESTS !== "true",
  "Opt-in hosted Supabase integration test; creates and deletes isolated test accounts.",
);
let admin: SupabaseClient;
let alice: SupabaseClient;
let bob: SupabaseClient;
let aliceId: string;
let bobId: string;
let email: string;
let password: string;
let token: string;
let bobToken: string;
test.beforeAll(async () => {
  admin = createClient(e.SUPABASE_URL!, e.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const id = randomUUID();
  email = `skinalyze-e2e-${id}@example.com`;
  password = randomUUID() + "Aa1!";
  const a = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: "Alice Test" },
  });
  if (a.error) throw a.error;
  aliceId = a.data.user.id;
  const b = await admin.auth.admin.createUser({
    email: `skinalyze-bob-${id}@example.com`,
    password,
    email_confirm: true,
    user_metadata: { name: "Bob Test" },
  });
  if (b.error) throw b.error;
  bobId = b.data.user.id;
  alice = createClient(e.SUPABASE_URL!, e.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  bob = createClient(e.SUPABASE_URL!, e.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const s = await alice.auth.signInWithPassword({ email, password });
  if (s.error) throw s.error;
  token = s.data.session!.access_token;
  const bs = await bob.auth.signInWithPassword({
    email: `skinalyze-bob-${id}@example.com`,
    password,
  });
  if (bs.error) throw bs.error;
  bobToken = bs.data.session!.access_token;
});
test.afterAll(async () => {
  if (!admin) return;
  for (const id of [aliceId, bobId].filter(Boolean)) {
    const { data } = await admin.storage.from("skin-images").list(id);
    if (data?.length)
      await admin.storage
        .from("skin-images")
        .remove(data.map((f) => `${id}/${f.name}`));
    await admin.auth.admin.deleteUser(id);
  }
});
test("hosted auth, isolated CRUD, private images and independent browser persistence", async ({
  page,
  browser,
  request,
  baseURL,
}) => {
  test.setTimeout(120000);
  const headers = { Authorization: `Bearer ${token}` };
  const bh = { Authorization: `Bearer ${bobToken}` };
  const get = () => request.get("/api/v1/workspace", { headers });
  const put = (path: string, body: unknown) =>
    request.put(`/api/v1/${path}`, { headers, data: body });
  let state = await (await get()).json();
  expect(state.products).toEqual([]);
  expect(state.goals).toEqual([]);
  expect(state.logs).toEqual([]);
  expect(
    (
      await put("profile", {
        name: "Alice Test",
        skinType: "Dry",
        concerns: ["Hydration"],
      })
    ).ok(),
  ).toBeTruthy();
  const product = {
    id: "live-product",
    name: "Live cleanser",
    brand: "My own",
    category: "Cleanser",
    ingredients: "",
    active: true,
  };
  expect((await put("products", product)).ok()).toBeTruthy();
  const date = new Date().toISOString().slice(0, 10);
  expect(
    (
      await put("logs", {
        date,
        condition: "Balanced",
        water: 6,
        sleep: 7.5,
        stress: "Low",
        diet: "Balanced",
        notes: "Integration check-in",
      })
    ).ok(),
  ).toBeTruthy();
  expect(
    (
      await put("goals", {
        id: "live-goal",
        name: "Evening care",
        current: 1,
        target: 7,
      })
    ).ok(),
  ).toBeTruthy();
  expect(
    (
      await put("routine", {
        productId: product.id,
        period: "Morning",
        date,
        completed: true,
      })
    ).ok(),
  ).toBeTruthy();
  expect(
    (await put("preferences", { key: "care-week", value: 2 })).ok(),
  ).toBeTruthy();
  state = await (await get()).json();
  expect(state.logs[0].notes).toBe("Integration check-in");
  expect(state.routine["Morninglive-product"]).toBe(true);
  const other = await (
    await request.get("/api/v1/workspace", { headers: bh })
  ).json();
  expect(other.products).toEqual([]);
  expect(other.logs).toEqual([]);
  const direct = await bob.from("products").select("*").eq("user_id", aliceId);
  expect(direct.data).toEqual([]);
  const attack = await bob.from("products").insert({
    user_id: aliceId,
    id: "intrusion",
    name: "No",
    category: "Other",
  });
  expect(attack.error).toBeTruthy();
  expect(
    (
      await request.delete("/api/v1/products/live-product", { headers: bh })
    ).ok(),
  ).toBeTruthy();
  expect((await (await get()).json()).products).toHaveLength(1);
  expect((await put("products", { ...product, user_id: bobId })).status()).toBe(
    400,
  );
  expect((await request.get("/api/v1/workspace")).status()).toBe(401);
  const rec = await (
    await request.get("/api/v1/recommendations", { headers })
  ).json();
  expect(rec.provider).toBe("rules-v1");
  expect(rec.items.some((r: { id: string }) => r.id === "comfort")).toBe(true);
  const photo = await sharp({
    create: { width: 64, height: 64, channels: 3, background: "#b5c6ac" },
  })
    .png()
    .toBuffer();
  const upload = await request.post("/api/v1/analyses", {
    headers,
    data: {
      notes: "Progress reference",
      consent: true,
      image: photo.toString("base64"),
      mime: "image/png",
    },
  });
  expect(upload.status(), await upload.text()).toBe(201);
  const record = await upload.json();
  expect(
    (
      await request.get(`/api/v1/analyses/${record.id}/image`, { headers: bh })
    ).status(),
  ).toBe(404);
  const signed = await (
    await request.get(`/api/v1/analyses/${record.id}/image`, { headers })
  ).json();
  expect((await request.get(signed.signedUrl)).ok()).toBeTruthy();
  const { data: objects } = await admin.storage
    .from("skin-images")
    .list(aliceId);
  expect(objects).toHaveLength(1);
  const publicURL = admin.storage
    .from("skin-images")
    .getPublicUrl(`${aliceId}/${record.id}.webp`).data.publicUrl;
  expect((await request.get(publicURL)).ok()).toBeFalsy();
  await page.goto("/login");
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Alice." }),
  ).toBeVisible();
  await expect(
    page.getByText("Sample skin score", { exact: true }),
  ).toHaveCount(0);
  await page.goto("/products");
  await expect(
    page.getByRole("heading", { name: "Live cleanser", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Add product", exact: true }).click();
  await page
    .getByLabel("Product name", { exact: true })
    .fill("Browser moisturiser");
  await page
    .getByRole("dialog")
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption("Moisturizer");
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Browser moisturiser", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Browser moisturiser", exact: true }),
  ).toBeVisible();
  // Simulate expired cached credentials and verify a real refresh before loading.
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find(
      (k) => k.startsWith("sb-") && k.endsWith("-auth-token"),
    );
    if (key) {
      const session = JSON.parse(localStorage.getItem(key)!);
      session.expires_at = Math.floor(Date.now() / 1000) - 60;
      localStorage.setItem(key, JSON.stringify(session));
    }
  });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Browser moisturiser", exact: true }),
  ).toBeVisible();
  await page.goto("/goals");
  await page.getByRole("button", { name: "Log progress", exact: true }).click();
  await expect
    .poll(async () => {
      const data = await (await get()).json();
      return data.goals[0].current;
    })
    .toBe(2);
  await page.getByText("Progress history", { exact: true }).click();
  await expect(page.getByText(/2 check-ins/)).toBeVisible();
  await page.goto("/analysis");
  await page
    .getByLabel("What have you noticed?")
    .fill("Browser progress check");
  await page.getByLabel("Optional private progress photo").setInputFiles({
    name: "progress.png",
    mimeType: "image/png",
    buffer: photo,
  });
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Save reflection & generate guidance" })
    .click();
  await expect(
    page.getByText("Your reflection and care guidance have been saved."),
  ).toBeVisible();
  const reflection = page
    .locator("article")
    .filter({ hasText: "Browser progress check" });
  await expect(reflection).toBeVisible();
  await reflection.getByRole("button", { name: "View private photo" }).click();
  await expect(
    page.getByRole("dialog").getByRole("img", {
      name: "Your private progress reference",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Earlier", exact: true }).click();
  await expect(
    page.getByRole("dialog").locator(".photo-caption"),
  ).toContainText("Progress reference");
  await page
    .getByRole("button", { name: "Refresh private link", exact: true })
    .click();
  await expect(
    page.getByRole("dialog").getByRole("img", {
      name: "Your private progress reference",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Newer", exact: true }).click();
  await expect(
    page.getByRole("dialog").locator(".photo-caption"),
  ).toContainText("Browser progress check");
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByRole("button", { name: "Notes only", exact: true }).click();
  await expect(
    page.getByText("There are no reflections in this view.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "With photos", exact: true }).click();
  await reflection
    .getByRole("button", { name: "Delete record & photo" })
    .click();
  await page
    .getByRole("button", { name: "Delete permanently", exact: true })
    .click();
  await expect(
    page.getByText("Browser progress check", { exact: true }),
  ).toHaveCount(0);
  await page.goto("/analytics");
  await expect(
    page.getByRole("heading", { name: "Insights & progress" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 2,
    ),
  ).toBe(true);
  const second = await browser.newContext();
  try {
    const p = await second.newPage();
    await p.goto(`${baseURL}/login`);
    await p.getByLabel("Email address", { exact: true }).fill(email);
    await p.getByLabel("Password", { exact: true }).fill(password);
    await p.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(
      p.getByRole("heading", { name: "Good to see you, Alice." }),
    ).toBeVisible();
    await p.goto(`${baseURL}/products`);
    await expect(
      p.getByRole("heading", { name: "Browser moisturiser", exact: true }),
    ).toBeVisible();
  } finally {
    await second.close();
  }
  await page.goto("/profile");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export my data" }).click();
  expect((await download).suggestedFilename()).toBe(
    "SkinAlyze-account-data.json",
  );
  const changedPassword = randomUUID() + "Bb2!";
  await page.getByLabel("New password", { exact: true }).fill(changedPassword);
  await page
    .getByLabel("Repeat new password", { exact: true })
    .fill(changedPassword);
  await page
    .getByRole("button", { name: "Change password", exact: true })
    .click();
  await expect(
    page.getByText("Your password has been updated.", { exact: true }),
  ).toBeVisible();
  password = changedPassword;
  const rotation = await alice.auth.signInWithPassword({ email, password });
  expect(rotation.error).toBeNull();
  headers.Authorization = `Bearer ${rotation.data.session!.access_token}`;
  await page.getByRole("button", { name: "Sign out of all sessions" }).click();
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Alice." }),
  ).toBeVisible();
  await page.goto("/daily-log");
  await page
    .getByRole("button", {
      name: `Choose journal date ${date}, saved entry`,
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", { name: "Delete this check-in" }),
  ).toBeVisible();
  expect((await request.get("/api/v1/workspace", { headers })).status()).toBe(
    401,
  );
  const refreshed = await alice.auth.signInWithPassword({ email, password });
  expect(refreshed.error).toBeNull();
  headers.Authorization = `Bearer ${refreshed.data.session!.access_token}`;
  expect(
    (await request.delete(`/api/v1/analyses/${record.id}`, { headers })).ok(),
  ).toBeTruthy();
  expect(
    (
      await request.get(`/api/v1/analyses/${record.id}/image`, { headers })
    ).status(),
  ).toBe(404);
  expect(
    (await admin.storage.from("skin-images").list(aliceId)).data,
  ).toHaveLength(0);
  expect(
    (await put("products", { ...product, active: false })).ok(),
  ).toBeTruthy();
  expect(
    (await request.delete("/api/v1/products/live-product", { headers })).ok(),
  ).toBeTruthy();
  expect(
    (await request.delete(`/api/v1/logs/${date}`, { headers })).ok(),
  ).toBeTruthy();
  expect(
    (await request.delete("/api/v1/goals/live-goal", { headers })).ok(),
  ).toBeTruthy();
  await page.goto("/profile");
  await page
    .getByRole("button", { name: "Permanently delete account" })
    .click();
  await page.getByLabel("Type DELETE to confirm").fill("DELETE");
  await page
    .getByRole("button", { name: "Delete account permanently" })
    .click();
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeVisible();
  expect((await admin.auth.admin.getUserById(aliceId)).error).toBeTruthy();
});
