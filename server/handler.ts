import { backendHealth } from "./health.js";
import type { VercelRequest, VercelResponse } from "./http.js";
import { z } from "zod";
import { authenticate } from "./auth.js";
import { checked, HttpError } from "./errors.js";
import { workspace } from "./workspace.js";
import { writeResource, removeResource, resourceTables } from "./resources.js";
import { schemas, id } from "./validation.js";
import { recommendations, advice } from "./recommendations.js";
import {
  createAnalysis,
  deleteAnalysis,
  signedImage,
  deleteAccount,
} from "./images.js";
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  try {
    if (!["GET", "PUT", "POST", "DELETE"].includes(req.method || "")) {
      res.setHeader("Allow", "GET, PUT, POST, DELETE");
      throw new HttpError(405, "Method not supported.");
    }
    const origin = req.headers.origin;
    if (
      origin &&
      origin !== (process.env.APP_URL || "https://skinalyzenew.vercel.app") &&
      !(
        process.env.NODE_ENV !== "production" &&
        /^http:\/\/localhost:\d+$/.test(origin)
      )
    )
      throw new HttpError(403, "Request origin is not allowed.");
    if (Number(req.headers["content-length"] || 0) > 3_000_000)
      throw new HttpError(413, "Request is too large.");
    const parsedUrl = new URL(req.url || "/", "http://localhost");
    const route =
      parsedUrl.searchParams.get("route") ||
      (typeof req.query?.route === "string" ? req.query.route : "") ||
      parsedUrl.pathname.replace(/^\/api\/v1\/?/, "");
    const path = route.split("/").filter(Boolean);
    const [resource, key, action] = path;
    if (resource === "health" && req.method === "GET" && path.length === 1) {
      const health = await backendHealth();
      if (health.status !== "ok") res.setHeader("Retry-After", "30");
      return res.status(health.status === "ok" ? 200 : 503).json(health);
    }
    const context = await authenticate(req);
    const method = req.method;
    if (resource === "workspace" && method === "GET" && path.length === 1)
      return res.status(200).json(
        await workspace(
          context,
          z
            .string()
            .regex(/^\d{4}-\d{2}-\d{2}$/)
            .parse(
              new URL(req.url!, "http://localhost").searchParams.get("date") ||
                new Date().toISOString().slice(0, 10),
            ),
        ),
      );
    if (resource === "export" && method === "GET" && path.length === 1) {
      const tables = [
        "profiles",
        "skin_concerns",
        "products",
        "daily_logs",
        "goals",
        "goal_progress",
        "routine_completions",
        "analyses",
        "saved_recommendations",
        "notifications",
        "recommendation_cache",
      ];
      const data = await Promise.all(
        tables.map((t) =>
          context.db
            .from(t)
            .select("*")
            .eq("user_id", context.user.id)
            .limit(5000),
        ),
      );
      return res.status(200).json({
        exportedAt: new Date().toISOString(),
        account: { id: context.user.id, email: context.user.email },
        tables: Object.fromEntries(tables.map((t, i) => [t, checked(data[i])])),
      });
    }
    if (resource === "account" && method === "DELETE" && path.length === 1) {
      z.object({ confirmation: z.literal("DELETE") })
        .strict()
        .parse(req.body);
      await deleteAccount(context);
      return res.status(200).json({ deleted: true });
    }
    if (resource === "recommendations" && path.length === 1 && method === "GET")
      return res
        .status(200)
        .json({ provider: "rules-v1", items: await recommendations(context) });
    if (resource === "advice" && method === "POST" && path.length === 1)
      return res.status(200).json({
        advice: advice(schemas.advice.parse(req.body).question),
        provider: "rules-v1",
      });
    if (resource === "analyses") {
      if (method === "POST" && path.length === 1)
        return res
          .status(201)
          .json(
            await createAnalysis(context, schemas.analyses.parse(req.body)),
          );
      if (key && method === "DELETE" && path.length === 2) {
        await deleteAnalysis(context, z.string().uuid().parse(key));
        return res.status(200).json({ deleted: true });
      }
      if (key && method === "GET" && action === "image" && path.length === 3)
        return res
          .status(200)
          .json(await signedImage(context, z.string().uuid().parse(key)));
    }
    if (
      resource === "goals" &&
      key &&
      action === "progress" &&
      method === "GET" &&
      path.length === 3
    )
      return res
        .status(200)
        .json(
          checked(
            await context.db
              .from("goal_progress")
              .select("progress,recorded_at")
              .eq("user_id", context.user.id)
              .eq("goal_id", id.parse(key))
              .order("recorded_at", { ascending: false })
              .limit(5000),
          ),
        );
    if (
      method === "GET" &&
      Object.prototype.hasOwnProperty.call(resourceTables, resource) &&
      path.length <= 2
    ) {
      let query = context.db
        .from(resourceTables[resource as keyof typeof resourceTables])
        .select("*")
        .eq("user_id", context.user.id)
        .limit(5000);
      if (key)
        query = query.eq(resource === "logs" ? "date" : "id", id.parse(key));
      return res.status(200).json(checked(await query));
    }
    if (method === "PUT" && path.length === 1) {
      const data = await writeResource(context, resource, req.body);
      return res.status(200).json({ saved: true, data });
    }
    if (method === "DELETE" && key && path.length === 2) {
      await removeResource(context, resource, key);
      return res.status(200).json({ deleted: true });
    }
    throw new HttpError(404, "Endpoint not found.");
  } catch (error) {
    if (error instanceof z.ZodError)
      return res.status(400).json({
        error: "Check the submitted fields.",
        fields: error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      });
    if (error instanceof HttpError)
      return res.status(error.status).json({ error: error.message });
    // Do not log bodies, tokens, photos or database error messages.
    return res
      .status(500)
      .json({ error: "Something went wrong. Please try again." });
  }
}
