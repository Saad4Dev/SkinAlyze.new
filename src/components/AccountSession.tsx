import {
  rememberRecovery,
  isRecoverySession,
  clearRecovery,
} from "../lib/recovery";
import { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../context/authStore";
import { clearAccount, loadAccount } from "../data/accountStore";
export function useAccountSession() {
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      const previous = useAuthStore.getState();
      if (session) {
        const owner = session.user.id;
        const changed =
          previous.user?.id !== owner || previous.token === "local-demo";
        if (changed) clearAccount();
        if (event === "PASSWORD_RECOVERY") rememberRecovery(owner);
        if (event === "PASSWORD_RECOVERY" || isRecoverySession(owner))
          useAuthStore.setState({ recovering: true });
        previous.login(
          {
            id: owner,
            email: session.user.email || "",
            name: session.user.user_metadata?.name,
          },
          session.access_token,
        );
        if (event === "PASSWORD_RECOVERY")
          useAuthStore.setState({ recovering: true });
        if (changed || event === "INITIAL_SESSION")
          queueMicrotask(() => {
            if (active) void loadAccount(owner, true);
          });
        if (event === "USER_UPDATED")
          queueMicrotask(() => {
            if (active) void loadAccount(owner);
          });
      } else if (event === "SIGNED_OUT" || previous.token !== "local-demo") {
        clearRecovery();
        clearAccount();
        previous.logout();
      }
      useAuthStore.setState({ ready: true });
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
}
