import { createSampleWorkspace, conditionScore } from "./sampleWorkspace";
import { SAMPLE_SCORE } from "./skinInsights";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
export const today = () =>
  [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, "0"),
    String(new Date().getDate()).padStart(2, "0"),
  ].join("-");
export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  ingredients: string;
  frequency?: string;
  notes?: string;
  startedDate?: string;
  active: boolean;
}
export interface Log {
  date: string;
  condition: string;
  water: number;
  sleep: number;
  stress: string;
  diet: string;
  notes: string;
  mood?: string;
  habits?: string[];
  productIds?: string[];
}
export interface Goal {
  id: string;
  name: string;
  current: number;
  target: number;
}
export interface Analysis {
  source?: string;
  skinType?: string;
  concerns?: string[];
  id: string;
  date: string;
  score: number;
}
export interface AssessmentDraft {
  step: number;
  skinType: string;
  concerns: string[];
}
export interface DemoState {
  preferences: Record<string, string | number>;
  setPreference: (key: string, value: string | number) => void;
  assessmentDraft: AssessmentDraft | null;
  setAssessmentDraft: (draft: AssessmentDraft | null) => void;
  name: string;
  email: string;
  skinType: string;
  concerns: string[];
  products: Product[];
  logs: Log[];
  goals: Goal[];
  analyses: Analysis[];
  routine: Record<string, boolean>;
  routineDate: string;
  routineHistory: Record<string, number>;
  saved: string[];
  setProfile: (
    p: Partial<Pick<DemoState, "name" | "email" | "skinType" | "concerns">>,
  ) => void;
  saveProduct: (p: Product) => void;
  removeProduct: (id: string) => void;
  saveLog: (l: Log) => void;
  removeLog: (date: string) => void;
  saveGoal: (g: Goal) => void;
  removeGoal: (id: string) => void;
  addAnalysis: () => void;
  toggleRoutine: (id: string) => void;
  toggleSaved: (id: string) => void;
  reset: () => void;
}
export const DEFAULT_DEMO_NAME = "Saad Shaikh";

export function profileInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  return (
    parts.length > 1
      ? parts[0][0] + parts[parts.length - 1][0]
      : parts[0].slice(0, 1)
  ).toUpperCase();
}

const initial = createSampleWorkspace;
// Storage can be unavailable in private/restricted browsers. Keep the session usable.
export const safeStorage = {
  getItem: (key: string) => {
    try {
      const value = localStorage.getItem(key);
      if (value && (key === "skinalyze-demo-v1" || key === "auth-storage")) {
        const parsed = JSON.parse(value);
        const state = parsed?.state;
        if (!state || typeof state !== "object" || Array.isArray(state))
          return null;
        if (key === "skinalyze-demo-v1") {
          const baseline = initial();
          for (const field of Object.keys(
            baseline,
          ) as (keyof typeof baseline)[]) {
            if (state[field] === undefined) continue;
            if (
              Array.isArray(baseline[field])
                ? !Array.isArray(state[field])
                : field === "assessmentDraft"
                  ? state[field] !== null &&
                    (typeof state[field] !== "object" ||
                      ![0, 1, 2].includes(state[field].step) ||
                      typeof state[field].skinType !== "string" ||
                      !Array.isArray(state[field].concerns))
                  : typeof state[field] !== typeof baseline[field] ||
                    state[field] === null
            )
              return null;
          }
          for (const group of [
            "products",
            "logs",
            "goals",
            "analyses",
            "concerns",
            "saved",
          ]) {
            if (
              state[group]?.some((item: unknown) =>
                group === "concerns" || group === "saved"
                  ? typeof item !== "string"
                  : !item || typeof item !== "object",
              )
            )
              return null;
          }
        } else if (typeof state.isAuthenticated !== "boolean") return null;
      }
      return value;
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Session continues in memory. */
    }
  },
  removeItem: (key: string) => {
    try {
      localStorage.removeItem(key);
    } catch {
      /* Nothing to remove. */
    }
  },
};
export const useDemo = create<DemoState>()(
  persist(
    (set) => ({
      ...initial(),
      setPreference: (key, value) =>
        set((s) => ({ preferences: { ...s.preferences, [key]: value } })),
      setAssessmentDraft: (assessmentDraft) => set({ assessmentDraft }),
      setProfile: (p) => set(p),
      saveProduct: (p) =>
        set((s) => ({
          products: s.products.some((x) => x.id === p.id)
            ? s.products.map((x) => (x.id === p.id ? p : x))
            : [...s.products, p],
        })),
      removeProduct: (id) =>
        set((s) => ({ products: s.products.filter((x) => x.id !== id) })),
      saveLog: (l) =>
        set((s) => ({
          logs: [l, ...s.logs.filter((x) => x.date !== l.date)].sort((a, b) =>
            b.date.localeCompare(a.date),
          ),
        })),
      removeLog: (date) =>
        set((s) => ({ logs: s.logs.filter((l) => l.date !== date) })),
      saveGoal: (g) =>
        set((s) => ({
          goals: s.goals.some((x) => x.id === g.id)
            ? s.goals.map((x) => (x.id === g.id ? g : x))
            : [...s.goals, g],
        })),
      removeGoal: (id) =>
        set((s) => ({ goals: s.goals.filter((x) => x.id !== id) })),
      addAnalysis: () =>
        set((s) => ({
          analyses: [
            {
              id: crypto.randomUUID(),
              date: new Date().toISOString(),
              score: SAMPLE_SCORE,
            },
            ...s.analyses,
          ],
        })),
      toggleRoutine: (id) =>
        set((s) => {
          const date = today();
          const routine = s.routineDate === date ? s.routine : {};
          const nextRoutine = { ...routine, [id]: !routine[id] };
          const completed = Object.values(nextRoutine).filter(Boolean).length;
          return {
            routineDate: date,
            routine: nextRoutine,
            routineHistory: { ...s.routineHistory, [date]: completed },
          };
        }),
      toggleSaved: (id) =>
        set((s) => ({
          saved: s.saved.includes(id)
            ? s.saved.filter((x) => x !== id)
            : [...s.saved, id],
        })),
      reset: () => set(initial()),
    }),
    {
      name: "skinalyze-demo-v1",
      storage: createJSONStorage(() => safeStorage),
      version: 2,
      migrate: (persisted, version) => {
        const profile = persisted as Partial<DemoState>;
        return version < 2 && profile.name === "Alex"
          ? { ...profile, name: DEFAULT_DEMO_NAME }
          : profile;
      },
    },
  ),
);
export const logScore = conditionScore;
