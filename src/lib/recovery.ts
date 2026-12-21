const key = "skinalyze-recovery";
export function rememberRecovery(owner: string) {
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({ owner, until: Date.now() + 30 * 60 * 1000 }),
    );
  } catch {
    /* Recovery remains usable until this page reloads. */
  }
}
export function isRecoverySession(owner: string) {
  try {
    const value = JSON.parse(sessionStorage.getItem(key) || "null");
    return value?.owner === owner && value.until > Date.now();
  } catch {
    return false;
  }
}
export function clearRecovery() {
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* No stored marker to clear. */
  }
}
