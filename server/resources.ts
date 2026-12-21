import { z } from "zod";
import type { Context } from "./auth.js";
import { HttpError, checked } from "./errors.js";
import { schemas, id as validId } from "./validation.js";
export const resourceTables = {
  products: "products",
  logs: "daily_logs",
  goals: "goals",
  routine: "routine_completions",
  saved: "saved_recommendations",
  notifications: "notifications",
} as const;
export type Resource = keyof typeof resourceTables;
export async function writeResource(
  context: Context,
  resource: string,
  input: unknown,
) {
  const { db, user } = context;
  if (resource === "profile") {
    const data = schemas.profile.parse(input);
    checked(
      await db.rpc("update_profile", {
        profile_name: data.name,
        profile_skin_type: data.skinType,
        profile_concerns: data.concerns,
      }),
    );
    return data;
  }
  if (resource === "preferences") {
    const data = schemas.preferences.parse(input);
    checked(
      await db.rpc("set_preference", {
        preference_key: data.key,
        preference_value: data.value,
      }),
    );
    return data;
  }
  if (resource === "assessment") {
    const { draft } = schemas.assessment.parse(input);
    checked(
      await db
        .from("profiles")
        .update({ assessment_draft: draft })
        .eq("user_id", user.id),
    );
    return { draft };
  }
  if (!Object.prototype.hasOwnProperty.call(resourceTables, resource))
    throw new HttpError(404, "Endpoint not found.");
  const data = schemas[resource as Resource].parse(input);
  let row: Record<string, unknown> = { ...data, user_id: user.id };
  let key: string[] = ["user_id", "id"];
  if (resource === "products") {
    const p = schemas.products.parse(input);
    row = { ...p, user_id: user.id, started_date: p.startedDate || null };
    delete row.startedDate;
  } else if (resource === "logs") key = ["user_id", "date"];
  else if (resource === "routine") {
    const r = schemas.routine.parse(input);
    row = {
      user_id: user.id,
      product_id: r.productId,
      period: r.period,
      date: r.date,
      completed: r.completed,
    };
    key = ["user_id", "date", "period", "product_id"];
  } else if (resource === "saved") {
    const r = schemas.saved.parse(input);
    if (!r.saved) {
      checked(
        await db
          .from("saved_recommendations")
          .delete()
          .eq("user_id", user.id)
          .eq("id", r.id),
      );
      return r;
    }
    row = { id: r.id, user_id: user.id };
  } else if (resource === "notifications") {
    const n = schemas.notifications.parse(input);
    checked(
      await db
        .from("notifications")
        .update({ read: n.read })
        .eq("user_id", user.id)
        .eq("id", n.id),
    );
    return n;
  }
  const table = resourceTables[resource as Resource];
  let existing = db.from(table).select("*").eq("user_id", user.id);
  for (const field of key.filter((k) => k !== "user_id"))
    existing = existing.eq(field, row[field]);
  const found = checked(await existing.maybeSingle());
  if (found) {
    let update = db.from(table).update(row).eq("user_id", user.id);
    for (const field of key.filter((k) => k !== "user_id"))
      update = update.eq(field, row[field]);
    checked(await update);
  } else checked(await db.from(table).insert(row));
  return data;
}
export async function removeResource(
  context: Context,
  resource: string,
  key: string,
) {
  if (
    !["products", "logs", "goals", "saved", "notifications"].includes(resource)
  )
    throw new HttpError(405, "This record cannot be deleted here.");
  const id =
    resource === "logs"
      ? z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .parse(key)
      : validId.parse(key);
  checked(
    await context.db
      .from(resourceTables[resource as Resource])
      .delete()
      .eq("user_id", context.user.id)
      .eq(resource === "logs" ? "date" : "id", id),
  );
}
