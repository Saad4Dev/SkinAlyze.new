import { test } from "node:test";
import assert from "node:assert/strict";
import { authenticate } from "../../server/auth.js";
import type { VercelRequest } from "../../server/http.js";
test("Auth provider outages return 503; rejected tokens remain 401", async () => {
  const original = globalThis.fetch,
    oldUrl = process.env.SUPABASE_URL,
    oldKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_PUBLISHABLE_KEY = "public-test";
  const request = {
    headers: { authorization: "Bearer invalid-test-token" },
    method: "GET",
  } as VercelRequest;
  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: "Unavailable" }), {
        status: 503,
        headers: { "Content-Type": "application/json" },
      });
    await assert.rejects(
      authenticate(request),
      (e: unknown) =>
        !!e && typeof e === "object" && "status" in e && e.status === 503,
    );
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({ message: "Invalid JWT", code: "bad_jwt" }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    await assert.rejects(
      authenticate(request),
      (e: unknown) =>
        !!e && typeof e === "object" && "status" in e && e.status === 401,
    );
  } finally {
    globalThis.fetch = original;
    if (oldUrl) process.env.SUPABASE_URL = oldUrl;
    else delete process.env.SUPABASE_URL;
    if (oldKey) process.env.SUPABASE_PUBLISHABLE_KEY = oldKey;
    else delete process.env.SUPABASE_PUBLISHABLE_KEY;
  }
});
