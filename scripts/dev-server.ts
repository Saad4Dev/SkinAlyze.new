import { createServer as createHttpServer } from "node:http";
import { createServer as createViteServer, loadEnv } from "vite";
import handler from "../api/v1/[...path].js";
import type { VercelRequest, VercelResponse } from "../server/http.js";
Object.assign(process.env, loadEnv("development", process.cwd(), ""));
const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: "spa",
});
createHttpServer(async (req, res) => {
  if (!req.url?.startsWith("/api/")) return vite.middlewares(req, res);
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const part of req) {
    length += part.length;
    if (length > 3_000_000) {
      res.statusCode = 413;
      res.end('{"error":"Request too large"}');
      return;
    }
    chunks.push(part);
  }
  const request = req as VercelRequest;
  try {
    request.body = length
      ? JSON.parse(Buffer.concat(chunks).toString())
      : undefined;
  } catch {
    res.statusCode = 400;
    res.end('{"error":"Invalid JSON"}');
    return;
  }
  const response = res as VercelResponse;
  response.status = (code: number) => {
    res.statusCode = code;
    return response;
  };
  response.json = (data: unknown) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
    return response;
  };
  await handler(request, response);
}).listen(5173, "127.0.0.1", () =>
  console.log("SkinAlyze frontend + API: http://localhost:5173"),
);
