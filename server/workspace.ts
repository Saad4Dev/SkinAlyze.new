import type { Context } from "./auth.js";
import { checked } from "./errors.js";
export async function workspace(
  { db, user }: Context,
  day = new Date().toISOString().slice(0, 10),
) {
  const tables = [
    "profiles",
    "skin_concerns",
    "products",
    "daily_logs",
    "goals",
    "routine_completions",
    "analyses",
    "saved_recommendations",
    "notifications",
  ] as const;
  const results = await Promise.all(
    tables.map((table) =>
      db.from(table).select("*").eq("user_id", user.id).limit(5000),
    ),
  );
  const rows = Object.fromEntries(
    tables.map((table, i) => [table, checked(results[i]) || []]),
  );
  const profile = rows.profiles[0];
  const routine: Record<string, boolean> = {};
  const routineHistory: Record<string, number> = {};
  const today = day;
  for (const completion of rows.routine_completions) {
    routineHistory[completion.date] =
      (routineHistory[completion.date] || 0) + Number(completion.completed);
    if (completion.date === today)
      routine[completion.period + completion.product_id] = completion.completed;
  }
  return {
    name: profile?.name || String(user.user_metadata?.name || "Your profile"),
    email: user.email || "",
    skinType: profile?.skin_type || "",
    concerns: rows.skin_concerns.map((c) => c.concern),
    preferences: profile?.preferences || {},
    assessmentDraft: profile?.assessment_draft || null,
    products: rows.products.map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      ingredients: p.ingredients,
      active: p.active,
      frequency: p.frequency || "",
      notes: p.notes || "",
      startedDate: p.started_date || "",
    })),
    logs: rows.daily_logs
      .map((l) => ({
        date: l.date,
        condition: l.condition,
        water: l.water,
        sleep: l.sleep,
        stress: l.stress,
        diet: l.diet,
        notes: l.notes,
      }))
      .sort((a, b) => b.date.localeCompare(a.date)),
    goals: rows.goals.map((g) => ({
      id: g.id,
      name: g.name,
      current: g.current,
      target: g.target,
    })),
    analyses: rows.analyses
      .map((a) => ({
        id: a.id,
        date: a.created_at,
        notes: a.notes,
        imagePath: a.image_path,
        summary: a.summary,
      }))
      .sort((a, b) => b.date.localeCompare(a.date)),
    routine,
    routineDate: today,
    routineHistory,
    saved: rows.saved_recommendations.map((s) => s.id),
    notifications: rows.notifications.map((n) => ({
      id: n.id,
      title: n.title,
      read: n.read,
      createdAt: n.created_at,
    })),
  };
}
