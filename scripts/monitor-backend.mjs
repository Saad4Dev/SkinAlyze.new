import { pathToFileURL } from "node:url";
export async function checkProduction(
  base = "https://skinalyzenew.vercel.app",
  request = fetch,
) {
  const get = async (path) => {
    try {
      return await request(base + path, {
        signal: AbortSignal.timeout(12000),
        redirect: "error",
        headers: { "Cache-Control": "no-cache" },
      });
    } catch {
      throw new Error(`Unavailable endpoint: ${path}`);
    }
  };
  const site = await get("/");
  if (site.status !== 200 || !(await site.text()).includes('<div id="root">'))
    throw new Error("Frontend unavailable");
  const health = await get("/api/v1/health");
  const body = await health.json().catch(() => ({}));
  if (
    health.status !== 200 ||
    body.status !== "ok" ||
    !body.services?.database ||
    !body.services?.auth ||
    !body.imagesConfigured
  )
    throw new Error("Backend/database/auth health check failed");
  const guard = await get("/api/v1/workspace");
  if (guard.status !== 401)
    throw new Error("Protected API did not reject an unauthenticated request");
  return { frontend: true, database: true, auth: true, protectedApi: true };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  let passed = false;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(JSON.stringify(await checkProduction()));
      passed = true;
      break;
    } catch (error) {
      console.error(`Attempt ${attempt}: ${error.message}`);
      if (attempt < 3) await new Promise((r) => setTimeout(r, 15000));
    }
  }
  if (!passed) process.exitCode = 1;
}
