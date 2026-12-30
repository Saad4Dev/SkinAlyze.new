import { create } from "zustand";
import type {
  Product,
  Goal,
  Log,
  AssessmentDraft,
  DemoState,
} from "../demo/store";
import { today } from "../demo/store";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../context/authStore";
export interface Rule {
  id: string;
  title: string;
  reason: string;
  action: string;
}
export interface PhotoRecord {
  id: string;
  date: string;
  notes: string;
  imagePath: string | null;
  summary: Rule[];
}
const blank = () => ({
  name: "Your profile",
  email: "",
  skinType: "",
  concerns: [] as string[],
  products: [],
  logs: [],
  goals: [],
  analyses: [],
  routine: {},
  routineDate: today(),
  routineHistory: {},
  saved: [],
  preferences: {},
  assessmentDraft: null,
});
type AccountState = DemoState & {
  owner: string | null;
  loaded: boolean;
  pending: number;
  error: string;
  photos: PhotoRecord[];
  notifications: {
    id: string;
    title: string;
    read: boolean;
    createdAt: string;
  }[];
};
let generation = 0;
export async function accountRequest<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!supabase) throw new Error("Account services are not configured yet.");
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session)
    throw new Error("Please sign in again to continue.");
  const response = await fetch(`/api/v1/${path}`, {
    signal: options.signal || AbortSignal.timeout(15000),
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${data.session.access_token}`,
      ...options.headers,
    },
  }).catch(() => {
    throw new Error(
      "Account services are temporarily unavailable. Your changes have not been confirmed saved. Please try again.",
    );
  });
  const result = await response.json().catch(() => ({
    error: "The service returned an unexpected response. Try again.",
  }));
  if (!response.ok) {
    if (response.status === 401) {
      await supabase.auth.signOut({ scope: "local" });
      useAuthStore.getState().logout();
      clearAccount();
    }
    throw new Error(
      result.error || "This change could not be saved. Try again.",
    );
  }
  return result;
}
export async function loadAccount(owner: string, initial = false) {
  const g = generation;
  if (initial)
    useAccount.setState({
      ...blank(),
      owner,
      loaded: false,
      error: "",
      photos: [],
      notifications: [],
    });
  try {
    const data = await accountRequest<
      Omit<AccountState, "photos"> & { analyses: PhotoRecord[] }
    >(`workspace?date=${today()}`);
    if (g !== generation || useAuthStore.getState().user?.id !== owner) return;
    useAccount.setState({
      ...data,
      analyses: [],
      photos: data.analyses,
      owner,
      loaded: true,
      error: "",
    });
  } catch (error) {
    if (g === generation) useAccount.setState({ error: message(error) });
  }
}
function message(error: unknown) {
  return error instanceof Error
    ? error.message
    : "The request failed. Try again.";
}
export function clearAccount() {
  generation++;
  useAccount.setState({
    ...blank(),
    owner: null,
    loaded: false,
    pending: 0,
    error: "",
    photos: [],
    notifications: [],
  });
}
// Serialize writes. Canonical data reloads only after the server confirms a commit.
let tail = Promise.resolve();
export function mutate(path: string, body?: unknown, method = "PUT") {
  const owner = useAccount.getState().owner;
  const g = generation;
  useAccount.setState((s) => ({ pending: s.pending + 1, error: "" }));
  const task = tail.then(async () => {
    if (
      g !== generation ||
      !owner ||
      useAuthStore.getState().user?.id !== owner
    )
      return false;
    try {
      const result = await accountRequest<{ data: unknown }>(path, {
        method,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      if (g !== generation) return;
      applyConfirmed(path, result.data, method);
      if (method === "DELETE" && path.startsWith("products/"))
        await loadAccount(owner);
      return true;
    } catch (error) {
      if (g === generation) useAccount.setState({ error: message(error) });
      return false;
    } finally {
      if (g === generation)
        useAccount.setState((s) => ({ pending: Math.max(0, s.pending - 1) }));
    }
  });
  tail = task.then(
    () => {},
    () => {},
  );
  return task;
}
export const useAccount = create<AccountState>(() => ({
  ...blank(),
  owner: null,
  loaded: false,
  pending: 0,
  error: "",
  photos: [],
  notifications: [],
  setProfile: (p) => {
    const s = useAccount.getState();
    void mutate("profile", {
      name: p.name ?? s.name,
      skinType: p.skinType ?? s.skinType,
      concerns: p.concerns ?? s.concerns,
    });
  },
  setPreference: (key, value) => {
    void mutate("preferences", { key, value });
  },
  setAssessmentDraft: (draft) => {
    void mutate("assessment", { draft });
  },
  saveProduct: (p) => {
    void mutate("products", p);
  },
  removeProduct: (id) => {
    void mutate(`products/${id}`, undefined, "DELETE");
  },
  saveLog: (log) => {
    void mutate("logs", log);
  },
  removeLog: (date) => {
    void mutate(`logs/${date}`, undefined, "DELETE");
  },
  saveGoal: (goal) => {
    void mutate("goals", goal);
  },
  removeGoal: (id) => {
    void mutate(`goals/${id}`, undefined, "DELETE");
  },
  toggleSaved: (id) => {
    void mutate("saved", {
      id,
      saved: !useAccount.getState().saved.includes(id),
    });
  },
  toggleRoutine: (key) => {
    const period = key.startsWith("Morning") ? "Morning" : "Evening";
    const productId = key.slice(period.length);
    const s = useAccount.getState();
    void mutate("routine", {
      productId,
      period,
      date: today(),
      completed: !(s.routineDate === today() && s.routine[key]),
    });
  },
  addAnalysis: () => {},
  reset: () => {},
}));

function applyConfirmed(path: string, data: unknown, method: string) {
  const [resource, id] = path.split("/");
  useAccount.setState((s) => {
    if (method === "DELETE") {
      switch (resource) {
        case "products":
          return { products: s.products.filter((p) => p.id !== id) };
        case "logs":
          return { logs: s.logs.filter((l) => l.date !== id) };
        case "goals":
          return { goals: s.goals.filter((g) => g.id !== id) };
        case "notifications":
          return { notifications: s.notifications.filter((n) => n.id !== id) };
        default:
          return {};
      }
    }
    switch (resource) {
      case "profile":
        return data as Pick<DemoState, "name" | "skinType" | "concerns">;
      case "preferences": {
        const p = data as { key: string; value: string | number };
        return { preferences: { ...s.preferences, [p.key]: p.value } };
      }
      case "assessment":
        return {
          assessmentDraft: (data as { draft: AssessmentDraft | null }).draft,
        };
      case "products": {
        const p = data as Product;
        return { products: [...s.products.filter((x) => x.id !== p.id), p] };
      }
      case "logs": {
        const l = data as Log;
        return {
          logs: [...s.logs.filter((x) => x.date !== l.date), l].sort((a, b) =>
            b.date.localeCompare(a.date),
          ),
        };
      }
      case "goals": {
        const g = data as Goal;
        return {
          goals: s.goals.some((x) => x.id === g.id)
            ? s.goals.map((x) => (x.id === g.id ? g : x))
            : [...s.goals, g],
        };
      }
      case "saved": {
        const r = data as { id: string; saved: boolean };
        return {
          saved: r.saved
            ? [...new Set([...s.saved, r.id])]
            : s.saved.filter((x) => x !== r.id),
        };
      }
      case "routine": {
        const r = data as {
          productId: string;
          period: string;
          date: string;
          completed: boolean;
        };
        const key = r.period + r.productId;
        const current = s.routineDate === r.date ? s.routine : {};
        const change = Number(r.completed) - Number(!!current[key]);
        return {
          routineDate: r.date,
          routine: { ...current, [key]: r.completed },
          routineHistory: {
            ...s.routineHistory,
            [r.date]: (s.routineHistory[r.date] || 0) + change,
          },
        };
      }
      case "notifications": {
        const n = data as { id: string; read: boolean };
        return {
          notifications: s.notifications.map((x) =>
            x.id === n.id ? { ...x, read: n.read } : x,
          ),
        };
      }
      default:
        return {};
    }
  });
}
