import { create } from "zustand";
import { safeStorage, useDemo } from "../demo/store";
import { supabase } from "../lib/supabase";
interface User {
  id: string | number;
  email: string;
  name?: string;
}
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  ready: boolean;
  recovering: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}
function initialDemo() {
  try {
    const s = JSON.parse(safeStorage.getItem("auth-storage") || "{}").state;
    return s?.token === "local-demo" && s?.isAuthenticated
      ? { id: 1, email: "", name: useDemo.getState().name }
      : null;
  } catch {
    return null;
  }
}
const demo = initialDemo();
export const useAuthStore = create<AuthState>((set) => ({
  user: demo,
  token: demo ? "local-demo" : null,
  isAuthenticated: !!demo,
  ready: !supabase,
  recovering: false,
  login: (user, token) => {
    set({ user, token, isAuthenticated: true, ready: true });
    if (token === "local-demo")
      safeStorage.setItem(
        "auth-storage",
        JSON.stringify({ state: { user, token, isAuthenticated: true } }),
      );
    else safeStorage.removeItem("auth-storage");
  },
  logout: () => {
    set({ user: null, token: null, isAuthenticated: false, recovering: false });
    safeStorage.removeItem("auth-storage");
  },
  updateUser: (user) => set({ user }),
}));
