import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { after, before, test } from "node:test";
import type { AddressInfo } from "node:net";
import { createAppHandler, type AssessmentModule } from "../src/server/app.ts";

const demoModule: AssessmentModule = {
  slug: "future-labour",
  description: "Test-only plug-in demonstrating the extension contract",
  run(value) { return { status: 200, body: { accepted: Boolean(value), status: "placeholder_not_a_real_assessment" } }; },
};
const server = createServer(createAppHandler({ staticDir: "/nonexistent", additionalModules: [demoModule] }));
let origin: string;
before(async () => {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(async () => { await new Promise<void>(resolve => server.close(() => resolve())); });

test("GET health and methodology have stable, honest status", async () => {
  const health = await fetch(origin + "/healthz");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });
  const method = await (await fetch(origin + "/v1/methodology")).json() as { standardCompliant: boolean; modules: { slug: string }[] };
  assert.equal(method.standardCompliant, false);
  assert.deepEqual(method.modules.map(m => m.slug), ["operational", "future-labour"]);
});
test("POST operational metric matches fixed example, with no external input or storage", async () => {
  const response = await fetch(origin + "/v1/assessments/operational", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ baselineKwh: 3, candidateKwh: 2.4, workloadCount: 10000, baselineSuccessPct: 98, candidateSuccessPct: 98, minimumSuccessPct: 95, gridIntensityGPerKwh: 280 }),
  });
  assert.equal(response.status, 200);
  const body = await response.json() as { metrics: { operationalChangePct: number; qualifiedReduction: boolean } };
  assert.ok(Math.abs(body.metrics.operationalChangePct + 20) < 1e-10);
  assert.equal(body.metrics.qualifiedReduction, true);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
});
test("Reject invalid schema, impossible values, malformed bodies and excessive input", async () => {
  const url = origin + "/v1/assessments/operational";
  const missing = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ baselineKwh: "3" }) });
  assert.equal(missing.status, 422);
  const badJson = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" });
  assert.equal(badJson.status, 400);
  const wrongType = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: "hello" });
  assert.equal(wrongType.status, 415);
  const huge = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ payload: "x".repeat(34_000) }) });
  assert.equal(huge.status, 413);
});
test("Plug-in module mounts without changing the core service", async () => {
  const response = await fetch(origin + "/v1/assessments/future-labour", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  assert.equal(response.status, 200);
  const result = await response.json() as { status: string };
  assert.equal(result.status, "placeholder_not_a_real_assessment");
  const unknown = await fetch(origin + "/v1/assessments/not-installed", { method: "POST" });
  assert.equal(unknown.status, 404);
});
test("GitHub example endpoint labels the hypothetical scenario", async () => {
  const response = await fetch(origin + "/v1/examples/greengrid");
  assert.equal(response.status, 200);
  const body = await response.json() as { status: string; scenario: { modelledReductionPct: number } };
  assert.equal(body.status, "modelled_scenario_not_verified");
  assert.equal(body.scenario.modelledReductionPct, 95);
});
