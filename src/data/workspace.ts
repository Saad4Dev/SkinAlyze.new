import { useDemo } from "../demo/store";
import { useAccount, mutate } from "./accountStore";
import { useAuthStore } from "../context/authStore";
export { today, logScore, seedScores, profileInitials } from "../demo/store";
export type { Product, Goal, Log, Analysis, DemoState } from "../demo/store";
export function useIsDemo() {
  return useAuthStore((s) => s.token === "local-demo");
}
export function useWorkspace<T = ReturnType<typeof useDemo.getState>>(
  selector?: (s: ReturnType<typeof useDemo.getState>) => T,
): T {
  const isDemo = useIsDemo();
  const demo = useDemo();
  const account = useAccount();
  const state = isDemo ? demo : account;
  return selector ? selector(state) : (state as T);
}
useWorkspace.getState = () =>
  useAuthStore.getState().token === "local-demo"
    ? useDemo.getState()
    : useAccount.getState();

// Keep forms open until an account write is confirmed; demo writes remain local.
export async function saveWorkspace(
  path: string,
  body: unknown,
  demoWrite: () => void,
  method = "PUT",
) {
  if (useAuthStore.getState().token === "local-demo") {
    demoWrite();
    return true;
  }
  return (await mutate(path, body, method)) === true;
}
