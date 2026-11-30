import type { IncomingMessage, RequestListener, ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import {
  calculateOperationalComparison,
  GREEN_AI_METHOD,
  GREEN_AI_METHOD_VERSION,
  type OperationalInputs,
} from "../lib/green-ai-metrics.ts";
import {
  calculateGreenGridScenario,
  GREEN_GRID_REVIEWED_COMMIT,
  GREEN_GRID_SOURCE,
} from "../lib/green-grid-assessment.ts";

const BODY_LIMIT_BYTES = 32 * 1024;
const DEFAULT_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join("; ");

export type AssessmentModule = {
  /** URL-safe module slug, e.g. 'water-intensity'. */
  slug: string;
  description: string;
  run: (input: unknown) => { status: number; body: unknown };
};
export type AppConfig = { staticDir: string; additionalModules?: AssessmentModule[] };

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function numericField(raw: unknown) {
  return typeof raw === "number" ? raw : Number.NaN;
}

export const operationalModule: AssessmentModule = {
  slug: "operational",
  description: "Energy and optional operational carbon per 1,000 successful AI tasks",
  run(raw) {
    if (!isRecord(raw)) return { status: 400, body: { error: "Expected a JSON object" } };
    const input: OperationalInputs = {
      baselineKwh: numericField(raw.baselineKwh),
      candidateKwh: numericField(raw.candidateKwh),
      workloadCount: numericField(raw.workloadCount),
      baselineSuccessPct: numericField(raw.baselineSuccessPct),
      candidateSuccessPct: numericField(raw.candidateSuccessPct),
      minimumSuccessPct: numericField(raw.minimumSuccessPct),
      gridIntensityGPerKwh: raw.gridIntensityGPerKwh === null || raw.gridIntensityGPerKwh === undefined ? null : numericField(raw.gridIntensityGPerKwh),
    };
    const outcome = calculateOperationalComparison(input);
    if (!outcome.ok) return { status: 422, body: { error: "Invalid assessment input", details: outcome.errors } };
    return {
      status: 200,
      body: {
        method: GREEN_AI_METHOD,
        version: GREEN_AI_METHOD_VERSION,
        verification: "unverified_user_inputs",
        functionalUnit: "1,000 successful tasks",
        inputs: input,
        metrics: outcome.metrics,
        caveat: "Operational scenario only; no SCI for AI certification, embodied emissions or independent measurement review.",
      },
    };
  },
};

async function readBody(req: IncomingMessage): Promise<unknown> {
  if (!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"] ?? ""))) {
    throw Object.assign(new Error("Content-Type must be application/json"), { status: 415 });
  }
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buffer.length;
    if (total > BODY_LIMIT_BYTES) throw Object.assign(new Error("Request body exceeds 32 KiB"), { status: 413 });
    chunks.push(buffer);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw Object.assign(new Error("Malformed JSON"), { status: 400 }); }
}

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};
async function serveStatic(res: ServerResponse, staticDir: string, pathname: string) {
  const root = resolve(staticDir);
  let decoded: string;
  try { decoded = decodeURIComponent(pathname); }
  catch { sendJson(res, 400, { error: "Malformed path" }); return; }
  if (decoded.includes("\0") || decoded.includes("\\") || decoded.split("/").includes("..")) {
    sendJson(res, 400, { error: "Invalid path" }); return;
  }
  const target = resolve(root, "." + (decoded === "/" ? "/index.html" : decoded));
  if (target !== root && !target.startsWith(root + sep)) {
    sendJson(res, 403, { error: "Forbidden" }); return;
  }
  let file: Buffer;
  try { file = await readFile(target); }
  catch {
    if (extname(target)) { sendJson(res, 404, { error: "Not found" }); return; }
    try { file = await readFile(resolve(root, "index.html")); }
    catch { sendJson(res, 503, { error: "Web interface unavailable" }); return; }
  }
  const extension = extname(target) || ".html";
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[extension] || "application/octet-stream",
    "Cache-Control": extension === ".html" ? "no-cache" : "public, max-age=3600",
  });
  res.end(file);
}

export function createAppHandler(config: AppConfig): RequestListener {
  const registry = new Map<string, AssessmentModule>([[operationalModule.slug, operationalModule]]);
  for (const module of config.additionalModules ?? []) {
    if (!/^[a-z][a-z0-9-]*$/.test(module.slug) || registry.has(module.slug)) {
      throw new Error("Duplicate or invalid assessment module slug");
    }
    registry.set(module.slug, module);
  }
  return (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Content-Security-Policy", DEFAULT_CSP);
    void (async () => {
      const path = new URL(req.url ?? "/", "http://localhost").pathname;
      if (path === "/healthz") {
        if (req.method !== "GET") return sendJson(res, 405, { error: "Method not allowed" });
        return sendJson(res, 200, { status: "ok" });
      }
      if (path === "/v1/methodology" && req.method === "GET") {
        return sendJson(res, 200, {
          version: GREEN_AI_METHOD_VERSION,
          standardCompliant: false,
          modules: [...registry.values()].map(({ slug, description }) => ({ slug, description })),
          boundary: "Operational estimates only; no independent validation",
        });
      }
      if (path === "/v1/examples/greengrid" && req.method === "GET") {
        return sendJson(res, 200, {
          source: GREEN_GRID_SOURCE,
          reviewedCommit: GREEN_GRID_REVIEWED_COMMIT,
          status: "modelled_scenario_not_verified",
          scenario: calculateGreenGridScenario(),
        });
      }
      if (path.startsWith("/v1/assessments/")) {
        if (req.method !== "POST") return sendJson(res, 405, { error: "POST required" });
        const slug = path.slice("/v1/assessments/".length);
        const module = registry.get(slug);
        if (!module) return sendJson(res, 404, { error: "Unknown assessment module" });
        const input = await readBody(req);
        const outcome = module.run(input);
        return sendJson(res, outcome.status, outcome.body);
      }
      if (path.startsWith("/v1/")) return sendJson(res, 404, { error: "Unknown API route" });
      if (req.method !== "GET" && req.method !== "HEAD") return sendJson(res, 405, { error: "Method not allowed" });
      return serveStatic(res, config.staticDir, path);
    })().catch((error: unknown) => {
      if (res.headersSent) { res.end(); return; }
      const status = isRecord(error) && typeof error.status === "number" && [400, 413, 415].includes(error.status) ? error.status : 500;
      sendJson(res, status, { error: status === 500 ? "Internal server error" : error instanceof Error ? error.message : "Invalid request" });
    });
  };
}
