import { test } from "node:test";
import assert from "node:assert/strict";
import { backendHealth } from "../../server/health.js";
import { checkProduction } from "../../scripts/monitor-backend.mjs";

test("health proves anonymous database and Auth availability, rejects data exposure, bounds cached probes", async () => {
  const originalFetch = globalThis.fetch,
    originalNow = Date.now;
  const oldUrl = process.env.SUPABASE_URL,
    oldKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  let now = 100000,
    calls = 0,
    mode = "ok";
  Date.now = () => now;
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_PUBLISHABLE_KEY = "public-test-key";
  globalThis.fetch = async (input, init) => {
    calls++;
    assert.ok(init?.signal);
    assert.equal(
      (init?.headers as Record<string, string>).apikey,
      "public-test-key",
    );
    if (mode === "down") throw Error("private provider details");
    return new Response(
      JSON.stringify(
        String(input).includes("/rest/")
          ? mode === "leak"
            ? [{ user_id: "private" }]
            : []
          : { external: {} },
      ),
      { status: 200 },
    );
  };
  try {
    assert.equal((await backendHealth()).status, "ok");
    await backendHealth();
    assert.equal(calls, 2);
    now += 21000;
    mode = "down";
    const down = await backendHealth();
    assert.equal(down.status, "unavailable");
    assert.equal(down.services.database, false);
    assert.doesNotMatch(JSON.stringify(down), /private provider/);
    now += 21000;
    mode = "leak";
    assert.equal((await backendHealth()).services.database, false);
  } finally {
    globalThis.fetch = originalFetch;
    Date.now = originalNow;
    if (oldUrl) process.env.SUPABASE_URL = oldUrl;
    else delete process.env.SUPABASE_URL;
    if (oldKey) process.env.SUPABASE_PUBLISHABLE_KEY = oldKey;
    else delete process.env.SUPABASE_PUBLISHABLE_KEY;
  }
});
test("monitor fails closed for unavailable databases and exposed protected APIs", async () => {
  let unhealthy = false,
    guard = 401;
  const request = async (input: string) =>
    new Response(
      input.endsWith("/health")
        ? JSON.stringify({
            status: unhealthy ? "unavailable" : "ok",
            services: { database: !unhealthy, auth: true },
            imagesConfigured: true,
          })
        : input.endsWith("/workspace")
          ? "{}"
          : '<div id="root"></div>',
      { status: input.endsWith("/workspace") ? guard : 200 },
    );
  await checkProduction("https://example.test", request);
  unhealthy = true;
  await assert.rejects(
    checkProduction("https://example.test", request),
    /health check failed/,
  );
  unhealthy = false;
  guard = 200;
  await assert.rejects(
    checkProduction("https://example.test", request),
    /unauthenticated/,
  );
});
