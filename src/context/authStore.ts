import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { safeStorage, useDemo } from "../demo/store";

interface User {
  id: number;
  email: string;
  name?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      updateUser: (user) => set({ user }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => safeStorage),
      onRehydrateStorage: () => (state) => {
        if (
          state?.token === "local-demo" &&
          state.user &&
          state.user.name !== useDemo.getState().name
        ) {
          state.updateUser({ ...state.user, name: useDemo.getState().name });
        }
      },
    },
  ),
);
