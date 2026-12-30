/** Anonymous RLS-protected read: proves database access without reading user data.
 * Cache only inside this function instance to bound public probe traffic.
 */
let cached: { until: number; value: Health } | undefined;
type Health = {
  configured: boolean;
  imagesConfigured: boolean;
  status: "ok" | "unavailable";
  services: { database: boolean; auth: boolean };
};
export async function backendHealth(): Promise<Health> {
  if (cached && cached.until > Date.now()) return cached.value;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const configured = !!(url && key);
  const probe = async (path: string) => {
    if (!configured) return false;
    try {
      const response = await fetch(`${url}${path}`, {
        headers: { apikey: key!, Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(4000),
        redirect: "error",
      });
      if (!response.ok) return false;
      const result: unknown = await response.json();
      return path.startsWith("/rest/")
        ? Array.isArray(result) && result.length === 0
        : typeof result === "object" && result !== null && "external" in result;
    } catch {
      return false;
    }
  };
  const [database, auth] = await Promise.all([
    probe("/rest/v1/profiles?select=user_id&limit=1"),
    probe("/auth/v1/settings"),
  ]);
  const value: Health = {
    configured,
    imagesConfigured: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    status: configured && database && auth ? "ok" : "unavailable",
    services: { database, auth },
  };
  cached = { until: Date.now() + 20_000, value };
  return value;
}
