import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { schemas } from "../../server/validation.js";
import { rulesProvider, advice } from "../../server/recommendations.js";
import { validatedImage } from "../../server/images.js";
import handler from "../../api/v1/[...path].js";
import type { VercelRequest, VercelResponse } from "../../server/http.js";
test("strict validation rejects owner injection, impossible dates, invalid progress and absent image consent", () => {
  const p = {
    id: "p1",
    name: "Cleanser",
    brand: "",
    category: "Cleanser",
    ingredients: "",
    active: true,
  };
  assert.equal(schemas.products.safeParse(p).success, true);
  assert.equal(
    schemas.products.safeParse({ ...p, user_id: "another-user" }).success,
    false,
  );
  assert.equal(
    schemas.logs.safeParse({
      date: "2026-02-30",
      condition: "Clear",
      water: 5,
      sleep: 8,
      stress: "Low",
      diet: "Balanced",
      notes: "",
    }).success,
    false,
  );
  assert.equal(
    schemas.goals.safeParse({ id: "g1", name: "Habit", current: 9, target: 7 })
      .success,
    false,
  );
  assert.equal(
    schemas.analyses.safeParse({ notes: "hello", consent: false }).success,
    false,
  );
});
test("rule provider explains profile, lifestyle, product and goal inputs with no fabricated scores", () => {
  const result = rulesProvider.generate({
    skinType: "Dry",
    concerns: ["Sensitivity", "Breakouts"],
    logs: Array.from({ length: 3 }, () => ({
      sleep: 6,
      water: 5,
      stress: "High",
    })),
    products: [],
    goals: [{ name: "Evening care", current: 1, target: 7 }],
  });
  for (const id of [
    "gentle",
    "comfort",
    "breakouts",
    "sun",
    "sleep",
    "pause",
    "goal",
  ])
    assert.ok(result.find((r) => r.id === id));
  assert.doesNotMatch(JSON.stringify(result), /score|diagnosed/i);
  assert.match(
    advice("Does this mole indicate cancer?"),
    /qualified healthcare/,
  );
});
test("image content checks, decoder limits and metadata removal", async () => {
  await assert.rejects(
    validatedImage(
      Buffer.from("<svg>not a PNG</svg>").toString("base64"),
      "image/png",
    ),
  );
  const input = await sharp({
    create: { width: 40, height: 40, channels: 3, background: "#aacbaa" },
  })
    .jpeg()
    .withMetadata({ exif: { IFD0: { Artist: "Private name" } } })
    .toBuffer();
  await assert.rejects(validatedImage(input.toString("base64"), "image/png"));
  const image = await validatedImage(input.toString("base64"), "image/jpeg");
  const meta = await sharp(image).metadata();
  assert.equal(meta.format, "webp");
  assert.equal(meta.exif, undefined);
  assert.equal(meta.icc, undefined);
  await assert.rejects(
    validatedImage(
      Buffer.alloc(2 * 1024 * 1024 + 1).toString("base64"),
      "image/jpeg",
    ),
  );
});
test("API rejects guests, foreign origins and unsupported methods without leaking credentials", async () => {
  for (const [request, status] of [
    [{ url: "/api/v1/workspace", method: "GET", headers: {} }, 401],
    [
      {
        url: "/api/v1/products",
        method: "PUT",
        headers: { origin: "https://evil.example" },
      },
      403,
    ],
    [{ url: "/api/v1/profile", method: "TRACE", headers: {} }, 405],
  ] as const) {
    let code = 0;
    let body: unknown;
    const headers: Record<string, unknown> = {};
    const res = {
      setHeader: (k: string, v: unknown) => {
        headers[k] = v;
      },
      status: (n: number) => {
        code = n;
        return res;
      },
      json: (v: unknown) => {
        body = v;
        return res;
      },
    };
    await handler(
      request as unknown as VercelRequest,
      res as unknown as VercelResponse,
    );
    assert.equal(code, status);
    assert.equal(headers["Cache-Control"], "no-store");
    assert.ok(body);
    assert.doesNotMatch(JSON.stringify(body), /service_role|eyJ/);
  }
});
