import { createClient } from "@supabase/supabase-js";
import type { VercelRequest } from "./http.js";
import { HttpError, checked } from "./errors.js";
export async function authenticate(req: VercelRequest) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ") || authorization.length > 8192)
    throw new HttpError(401, "Please sign in to continue.");
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key)
    throw new HttpError(
      503,
      "Account services are not configured yet. The guest demo is available.",
    );
  const db = createClient(url, key, {
    global: {
      headers: { Authorization: authorization },
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: init?.signal || AbortSignal.timeout(8000),
        }),
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await db.auth.getUser(authorization.slice(7));
  if (error && (!error.status || error.status >= 500))
    throw new HttpError(
      503,
      "Account services are temporarily unavailable. Please try again. The guest preview is available.",
    );
  if (error || !data.user)
    throw new HttpError(401, "Your session expired. Please sign in again.");
  checked(
    await db.rpc("consume_request", {
      request_bucket: req.method === "GET" ? "read" : "write",
    }),
  );
  return { db, user: data.user };
}
export type Context = Awaited<ReturnType<typeof authenticate>>;
