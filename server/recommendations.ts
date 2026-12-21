import type { Context } from "./auth.js";
import { workspace } from "./workspace.js";
import { checked } from "./errors.js";
export interface Recommendation {
  id: string;
  title: string;
  reason: string;
  action: string;
}
export interface RecommendationInput {
  skinType: string;
  concerns: string[];
  logs: { sleep: number; stress: string; water: number }[];
  products: { active: boolean; category: string }[];
  goals: { name: string; current: number; target: number }[];
}
// A replaceable provider interface. No external model receives health data or photos.
export interface RecommendationProvider {
  generate(input: RecommendationInput): Recommendation[];
}
export const rulesProvider: RecommendationProvider = {
  generate(s) {
    const rules: Recommendation[] = [
      {
        id: "basics",
        title: "Keep care manageable",
        reason: `Based on your ${s.skinType || "unselected"} skin profile.`,
        action:
          "Use a gentle cleanser, a comfortable moisturiser and daytime sun protection. Follow labels, patch test and stop products that irritate.",
      },
    ];
    if (s.concerns.includes("Sensitivity") || s.skinType === "Sensitive")
      rules.push({
        id: "gentle",
        title: "Change one thing at a time",
        reason: "You selected sensitivity.",
        action:
          "Keep a note of products that feel uncomfortable. Avoid adding several new products together.",
      });
    if (s.concerns.includes("Hydration") || s.skinType === "Dry")
      rules.push({
        id: "comfort",
        title: "Notice comfort after cleansing",
        reason: "Your profile includes dryness or hydration.",
        action:
          "Record whether cleansing leaves tightness. Consider a fragrance-free moisturiser with a texture you tolerate.",
      });
    if (s.concerns.includes("Breakouts"))
      rules.push({
        id: "breakouts",
        title: "Record changes without over-treating",
        reason: "You selected breakouts.",
        action:
          "Note timing and product changes. Avoid picking and seek professional advice for persistent or painful changes.",
      });
    if (!s.products.some((p) => p.active && p.category === "Sunscreen"))
      rules.push({
        id: "sun",
        title: "Review daytime protection",
        reason: "No active sunscreen is recorded on your shelf.",
        action:
          "Consider broad-spectrum SPF 30+ and follow its label. A recommendation is not confirmation of product suitability.",
      });
    const recent = s.logs.slice(0, 7);
    if (recent.length >= 3) {
      const avgSleep =
        recent.reduce((sum, l) => sum + l.sleep, 0) / recent.length;
      rules.push({
        id: "sleep",
        title: "Reflect on your sleep routine",
        reason: `You reported an average of ${avgSleep.toFixed(1)} hours across ${recent.length} recent entries.`,
        action:
          "Compare your own observations over time. These records do not establish the cause of skin changes.",
      });
      if (recent.filter((l) => l.stress === "High").length >= 2)
        rules.push({
          id: "pause",
          title: "Make room for a small pause",
          reason: "You recorded high stress on at least two recent days.",
          action:
            "Choose a manageable moment of self-care and keep your routine simple.",
        });
    }
    const goal = s.goals.find((g) => g.current < g.target);
    if (goal)
      rules.push({
        id: "goal",
        title: "Return to your intention",
        reason: `Your goal: ${goal.name}.`,
        action: `You recorded ${goal.current} of ${goal.target} check-ins. Choose a small next step you can maintain.`,
      });
    return rules;
  },
};
export function advice(question: string) {
  return /pain|bleed|mole|cancer|rash|diagnos|pregnan|medicat/i.test(question)
    ? "SkinAlyze cannot diagnose or advise on medication. Speak with a qualified healthcare professional about concerning changes or personal treatment questions."
    : /sun|spf/i.test(question)
      ? "For general daytime care, consider broad-spectrum SPF 30+ and follow its label. This is a rule-based educational tip, not an individual medical assessment."
      : "Keep your routine simple, follow product labels and introduce one change at a time. Track your own observations. Seek qualified advice for persistent or concerning changes. This is rule-based guidance, not AI or medical advice.";
}
export async function recommendations(context: Context) {
  const s = await workspace(context);
  const fingerprint = JSON.stringify({
    skinType: s.skinType,
    concerns: s.concerns,
    logs: s.logs.slice(0, 7),
    products: s.products,
    goals: s.goals,
  });
  const cached = checked(
    await context.db
      .from("recommendation_cache")
      .select("*")
      .eq("user_id", context.user.id)
      .maybeSingle(),
  );
  if (
    cached?.fingerprint === fingerprint &&
    new Date(cached.expires_at).getTime() > Date.now()
  )
    return cached.result as Recommendation[];
  const result = rulesProvider.generate(s);
  checked(
    await context.db
      .from("recommendation_cache")
      .upsert({
        user_id: context.user.id,
        fingerprint,
        result,
        expires_at: new Date(Date.now() + 86400000).toISOString(),
      }),
  );
  return result;
}
