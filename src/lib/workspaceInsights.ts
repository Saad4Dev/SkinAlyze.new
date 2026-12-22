import type { Log, Product } from "../demo/store";
import { today } from "../demo/store";

export function dateKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function recentLogs(logs: Log[], days: number) {
  return logs
    .filter((l) => l.date >= dateKey(1 - days) && l.date <= today())
    .sort((a, b) => a.date.localeCompare(b.date));
}
export function journalStreak(logs: Log[]) {
  const dates = new Set(logs.map((l) => l.date));
  let offset = dates.has(today()) ? 0 : -1;
  let days = 0;
  while (dates.has(dateKey(offset--))) days++;
  return days;
}
export type RoutineTime = "Morning" | "Evening" | "Both";
export function productTime(
  product: Product,
  preferences: Record<string, string | number>,
): RoutineTime {
  const time = preferences[`routine-time-${product.id}`];
  return time === "Morning" || time === "Evening" || time === "Both"
    ? time
    : product.category === "Sunscreen"
      ? "Morning"
      : "Both";
}
export function routineProducts(
  products: Product[],
  preferences: Record<string, string | number>,
  period: "Morning" | "Evening",
) {
  return products.filter(
    (p) => p.active && [period, "Both"].includes(productTime(p, preferences)),
  );
}
